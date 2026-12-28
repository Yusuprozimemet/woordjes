// The service worker the page registers (the spec's C07.2 to C07.6, and C08.14, which replaced
// C07.1). The sw.js tested is the one scripts/site.js writes into a new temporary folder, never the
// repository's. It runs in Node's vm with fakes for the caches, the network and the worker's events:
// no browser and no network.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { afterEach, test } from "node:test";
import { readBackup } from "../app/progress.js";

const script = fileURLToPath(new URL("../scripts/site.js", import.meta.url));
const repo = fileURLToPath(new URL("../", import.meta.url));
const BASE = "https://yusuprozimemet.github.io/woordjes/";
const USAGE = "usage: node scripts/site.js <folder>";

// Every folder a test makes, removed after each test.
const made = [];

function scratch() {
  const dir = mkdtempSync(join(tmpdir(), "woordjes-sw-"));
  made.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

// Runs scripts/site.js with the folder first, as the workflow does. folder null runs it with no
// folder at all.
function site(args, folder = scratch()) {
  assert.ok(existsSync(script), "scripts/site.js is not there");
  const argv = folder === null ? args : [folder, ...args];
  const { status, stderr } = spawnSync(process.execPath, [script, ...argv], {
    cwd: scratch(),
    encoding: "utf8",
  });
  return { status, stderr, folder };
}

// A cache store: a Map from cache name to a Map from key to the answer. Answers are cloned on
// match so a test can read each one's text.
function fakeCaches(store = new Map()) {
  return {
    store,
    async open(name) {
      if (!store.has(name)) store.set(name, new Map());
      const entries = store.get(name);
      return {
        put: async (key, answer) => void entries.set(key, answer),
        match: async (key) => entries.get(key)?.clone(),
      };
    },
    keys: async () => [...store.keys()],
    delete: async (name) => store.delete(name),
  };
}

// Runs the folder's sw.js in a vm with the fakes. fetch answers by default with the URL as text;
// every call is recorded in fetched, whichever answer it gets.
function load(
  folder,
  { fetch: answer = (url) => new Response(url, { status: 200 }), caches = fakeCaches() } = {},
) {
  assert.ok(existsSync(join(folder, "sw.js")), "site.js wrote no sw.js");
  const text = readFileSync(join(folder, "sw.js"), "utf8");
  const handlers = {};
  const calls = { skipWaiting: 0, claim: 0 };
  const fetched = [];
  const self = {
    location: new URL(BASE + "sw.js"),
    addEventListener: (type, handler) => void (handlers[type] = handler),
    skipWaiting: () => void (calls.skipWaiting += 1),
    clients: { claim: () => void (calls.claim += 1) },
  };
  const context = {
    self,
    caches,
    fetch(url, options) {
      fetched.push({ url: String(url), options: { ...options } });
      return answer(url, options);
    },
    Request,
    Response,
    URL,
  };
  vm.runInNewContext(text, context);
  return { handlers, calls, caches, fetched };
}

// Runs an install or activate listener with an event that keeps its waitUntil promise.
function run(handler) {
  assert.equal(typeof handler, "function", "the worker added no such listener");
  let waited;
  handler({
    waitUntil(promise) {
      waited = promise;
    },
  });
  assert.ok(waited, "the listener did not call waitUntil");
  return waited;
}

// Runs the fetch listener with a request. Resolves to undefined when it did not respond.
async function ask(handler, request) {
  assert.equal(typeof handler, "function", "the worker added no fetch listener");
  let answered;
  handler({
    request,
    respondWith(promise) {
      answered = promise;
    },
  });
  return answered === undefined ? undefined : await answered;
}

// The URLs a worker fetched, with the site's address cut off, sorted.
function listed(fetched) {
  return fetched.map(({ url }) => url.replace(BASE, "")).sort();
}

// Every file under a folder, as /-joined paths relative to it, sorted.
function filesIn(folder, prefix = "") {
  return readdirSync(join(folder, prefix), { withFileTypes: true })
    .flatMap((entry) => {
      const name = prefix + entry.name;
      return entry.isDirectory() ? filesIn(folder, name + "/") : [name];
    })
    .sort();
}

test("C08.14: progress/ holds progress.json alone, and site.js publishes it outside sw.js's list", async () => {
  const kept = join(repo, "progress");
  assert.ok(existsSync(kept), "there is no progress/ in the repository");
  assert.deepEqual(readdirSync(kept), ["progress.json"], "progress/ holds another file");
  const text = readFileSync(join(kept, "progress.json"), "utf8");
  assert.equal(readBackup(text).problem, undefined, "readBackup refuses progress/progress.json");

  const folder = scratch();
  writeFileSync(join(folder, "before.txt"), "kept");
  const first = site(["--version", "abc"], folder);
  assert.equal(first.status, 0, "site.js refused --version");
  const copied = join(folder, "progress/progress.json");
  assert.ok(existsSync(copied), "site.js did not copy progress/progress.json");
  assert.equal(readFileSync(copied, "utf8"), text, "the copy of progress/progress.json differs");
  const { handlers, caches, fetched } = load(folder);
  await run(handlers.install);
  assert.deepEqual([...caches.store.keys()], ["woordjes-abc"], "the cache is not woordjes-abc");
  const left = ["sw.js", "before.txt", "progress/progress.json"];
  const names = filesIn(folder).filter((name) => !left.includes(name));
  assert.deepEqual(
    listed(fetched),
    names,
    "the list is not the folder's files but the three left out",
  );
  for (const name of ["index.html", "app/main.js", "words/words.csv"]) {
    assert.ok(names.includes(name), "the list lacks a file of the page");
  }
  const written = readFileSync(join(folder, "sw.js"), "utf8");
  assert.ok(!written.includes("\\"), "a listed path holds a backslash");
  const asked = await ask(handlers.fetch, new Request(BASE + "progress/progress.json"));
  assert.equal(asked, undefined, "the worker answered progress/progress.json");

  const bare = site([]);
  assert.equal(bare.status, 0, "site.js refused a run without --version");
  const defaults = load(bare.folder);
  await run(defaults.handlers.install);
  assert.deepEqual([...defaults.caches.store.keys()], ["woordjes-dev"], "the default is not dev");

  const missing = site(["--version"]);
  assert.equal(missing.status, 1, "site.js accepted --version with no value");
  assert.equal(missing.stderr.trim(), USAGE, "no usage line for --version with no value");
  assert.ok(!existsSync(join(missing.folder, "sw.js")), "a refused run wrote sw.js");

  const nofolder = site(["--version", "abc"], null);
  assert.equal(nofolder.status, 1, "site.js accepted a run with no folder");
  assert.equal(nofolder.stderr.trim(), USAGE, "no usage line without a folder");

  const workflow = readFileSync(join(repo, ".github/workflows/dashboard.yml"), "utf8");
  assert.ok(
    workflow.includes('node scripts/site.js site --version "$GITHUB_SHA"'),
    "dashboard.yml does not pass the commit's SHA",
  );
});

test("C07.2: install caches every file of the list once and skips waiting", async () => {
  const folder = scratch();
  site(["--version", "abc"], folder);
  const { handlers, calls, caches, fetched } = load(folder);
  await run(handlers.install);
  const names = filesIn(folder)
    .filter((name) => name !== "sw.js" && name !== "progress/progress.json")
    .map((name) => BASE + name);
  const cache = caches.store.get("woordjes-abc");
  assert.ok(cache, "the woordjes-abc cache is missing");
  assert.deepEqual([...cache.keys()].sort(), names, "the cache does not hold the list");
  for (const key of cache.keys()) {
    assert.equal(await cache.get(key).text(), key, "a cached answer is not its URL");
  }
  assert.deepEqual(listed(fetched), names.map((url) => url.replace(BASE, "")).sort());
  for (const { options } of fetched) {
    assert.deepEqual({ ...options }, { cache: "reload" }, "a file was not fetched with reload");
  }
  assert.equal(calls.skipWaiting, 1, "install did not skip waiting");
});

test("C07.3: a failed install keeps the old cache and does not skip waiting", async () => {
  const folder = scratch();
  site(["--version", "abc"], folder);
  const answers = [
    async () => {
      throw new TypeError("offline");
    },
    () => new Response("", { status: 404 }),
  ];
  for (const failing of answers) {
    const old = new Response("old");
    const initial = new Map([["woordjes-old", new Map([[BASE + "index.html", old]])]]);
    const fetchFile = (url) =>
      url === BASE + "words/words.csv" ? failing() : new Response(url, { status: 200 });
    const { handlers, calls, caches } = load(folder, {
      fetch: fetchFile,
      caches: fakeCaches(initial),
    });
    await assert.rejects(run(handlers.install), undefined, "the install did not fail");
    const kept = caches.store.get("woordjes-old");
    assert.deepEqual([...kept.keys()], [BASE + "index.html"], "the old cache changed");
    assert.ok(kept.get(BASE + "index.html") === old, "the old answer was replaced");
    assert.equal(calls.skipWaiting, 0, "a failed install skipped waiting");
    assert.ok(!caches.store.has("woordjes-abc"), "a failed install left a half-filled cache");
  }
});

test("C07.4: activate deletes the site's old caches and claims the pages", async () => {
  const folder = scratch();
  site(["--version", "abc"], folder);
  const initial = new Map([
    ["woordjes-old", new Map([[BASE + "index.html", new Response("old")]])],
    ["woordjes-abc", new Map([[BASE + "index.html", new Response("new")]])],
    ["other-1", new Map([[BASE + "index.html", new Response("other")]])],
  ]);
  const { handlers, calls, caches } = load(folder, { caches: fakeCaches(initial) });
  await run(handlers.activate);
  assert.deepEqual(
    [...caches.store.keys()].sort(),
    ["other-1", "woordjes-abc"],
    "activate did not delete the old caches only",
  );
  assert.equal(calls.claim, 1, "activate did not claim the pages");
});

test("C07.5: offline, the worker answers from the cache and leaves other requests alone", async () => {
  const folder = scratch();
  site(["--version", "abc"], folder);
  let network = (url) => new Response(url, { status: 200 });
  const { handlers } = load(folder, { fetch: (url, options) => network(url, options) });
  await run(handlers.install);
  network = () => Promise.reject(new TypeError("offline"));

  const pages = [
    [BASE, BASE + "index.html"],
    [BASE + "index.html", BASE + "index.html"],
    [BASE + "words/words.csv", BASE + "words/words.csv"],
  ];
  for (const [url, text] of pages) {
    const answer = await ask(handlers.fetch, new Request(url));
    assert.ok(answer, `offline, ${url.replace(BASE, "") || "the site"} was not answered`);
    assert.equal(
      await answer.text(),
      text,
      `offline, ${url.replace(BASE, "") || "the site"} is not its cached file`,
    );
  }

  const others = [
    new Request(BASE + "dashboard/"),
    new Request(BASE + "dashboard/index.html"),
    new Request("https://example.com/app/main.js"),
    new Request(BASE + "index.html", { method: "POST" }),
  ];
  for (const request of others) {
    assert.equal(
      await ask(handlers.fetch, request),
      undefined,
      `the worker answered ${request.method} ${request.url.replace(BASE, "")}`,
    );
  }
});

test("C07.6: main.js registers sw.js behind a check", () => {
  const source = readFileSync(join(repo, "app/main.js"), "utf8");
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  assert.match(
    code,
    /if\s*\(\s*["']serviceWorker["']\s+in\s+navigator\s*\)\s*\{?\s*navigator\.serviceWorker\.register\(\s*["'](?:\.\/)?sw\.js["']/,
    "main.js does not register sw.js behind a check",
  );
  assert.ok(!code.includes('register("/'), "main.js registers an absolute path");
});
