// What scripts/site.js copies into a folder (the spec's C01.15 and C10.19): the folder must hold every
// file the page names, imports and fetches, and none of those paths may be absolute or name a host.
// The page's requests are built in the copy's app/sync.js and app/supabase.js, which must name the
// project's address and no other.
// The script runs from an empty folder of its own, so one that reads the current directory fails.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";

const script = fileURLToPath(new URL("../scripts/site.js", import.meta.url));

function runIn(cwd, args) {
  assert.ok(existsSync(script), "scripts/site.js is not there");
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

const importForms = [
  /(?:import|export)\s[^;]*?from\s*(["'])(.+?)\1/gs,
  /import\s*(["'])(.+?)\1/gs,
  /import\(\s*(["'])(.+?)\1\s*\)/gs,
];

// The specifiers a file names, in the three forms an import can take.
function specifiersOf(text) {
  const found = [];
  for (const form of importForms) {
    for (const match of text.matchAll(form)) found.push(match[2]);
  }
  return found;
}

// Every value of src="…" and href="…" in index.html.
function attributesOf(text) {
  return [...text.matchAll(/(?:src|href)="([^"]*)"/g)].map((match) => match[1]);
}

// A path the page names: relative, no host, and the file is in the copy.
function badPath(copy, value) {
  if (value.startsWith("/") || value.includes("://") || value.startsWith("//")) return true;
  return !existsSync(join(copy, value));
}

test("C10.19: the copy holds every file the page names, imports and fetches, none absolute, but one fetch(request.url", async () => {
  const copy = mkdtempSync(join(tmpdir(), "woordjes-site-"));
  const elsewhere = mkdtempSync(join(tmpdir(), "woordjes-cwd-"));
  try {
    const { status } = runIn(elsewhere, [copy]);
    assert.equal(status, 0, "site.js failed");

    const html = readFileSync(join(copy, "index.html"), "utf8");
    const named = attributesOf(html);
    assert.ok(named.length > 0, "index.html names no file");
    const badNamed = named.filter((value) => badPath(copy, value));
    assert.deepEqual(badNamed, []);

    // Every module the page loads, and every module those import, inside the copy.
    const reached = new Set();
    const queue = named.filter((value) => value.endsWith(".js"));
    const badImports = [];
    while (queue.length > 0) {
      const file = queue.shift();
      if (reached.has(file)) continue;
      reached.add(file);
      const text = readFileSync(join(copy, file), "utf8");
      for (const specifier of specifiersOf(text)) {
        if (!specifier.startsWith("./") && !specifier.startsWith("../")) {
          badImports.push(`${file}: ${specifier}`);
          continue;
        }
        const target = posix.normalize(posix.join(dirname(file), specifier));
        if (!existsSync(join(copy, target))) badImports.push(`${file}: ${specifier}`);
        else queue.push(target);
      }
    }
    assert.deepEqual(badImports, []);
    for (const file of ["app/main.js", "app/views.js", "app/words.js", "app/links.js"]) {
      assert.ok(reached.has(file), `${file} is not reached from the page`);
    }

    // Every fetch of main.js names a file of the copy, by a literal relative path, except the one
    // that sends a request to Supabase, which is fetch(request.url) and is checked below.
    const main = readFileSync(join(copy, "app/main.js"), "utf8");
    const fetches = [...main.matchAll(/fetch\(\s*(["'])(.*?)\1/g)].map((match) => match[2]);
    const calls = main.split("fetch(").length - 1;
    assert.ok(calls > 0, "main.js fetches nothing");
    assert.equal(main.split("fetch(request.url").length - 1, 1, "main.js has no fetch(request.url");
    assert.equal(fetches.length, calls - 1, "a fetch of main.js is not a literal path");
    const badFetches = fetches.filter((value) => badPath(copy, value));
    assert.deepEqual(badFetches, []);

    // The requests the page sends build addresses under the project's, and no other.
    const sync = await import(pathToFileURL(join(copy, "app/sync.js")).href);
    const supabase = await import(pathToFileURL(join(copy, "app/supabase.js")).href);
    const sample = { email: "me@example.com", password: "secret", access: "a", refresh: "r" };
    const built = [
      sync.signInRequest(sample.email, sample.password),
      sync.refreshRequest(sample.refresh),
      sync.signOutRequest(sample.access),
      sync.fetchRequest(sample.access),
      sync.firstWriteRequest(sample.access, { version: 2, words: {} }),
      sync.nextWriteRequest(sample.access, 1, { version: 2, words: {} }),
    ];
    assert.equal(built.length, 6);
    for (const request of built) {
      assert.ok(
        request.url.startsWith(supabase.ADDRESS + "/"),
        `${request.url} is not the project's`,
      );
    }
  } finally {
    rmSync(copy, { recursive: true, force: true });
    rmSync(elsewhere, { recursive: true, force: true });
  }
});

test("C01.15: with no folder named, site.js prints its usage and exits 1", () => {
  const elsewhere = mkdtempSync(join(tmpdir(), "woordjes-cwd-"));
  try {
    const { status, stderr } = runIn(elsewhere, []);
    assert.equal(status, 1);
    assert.ok(stderr.trim() === "usage: node scripts/site.js <folder>", "no usage line");
    assert.equal(readdirSync(elsewhere).length, 0);
  } finally {
    rmSync(elsewhere, { recursive: true, force: true });
  }
});
