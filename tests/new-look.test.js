// The look of yusup.dev (the spec's Day 11, specs/day-11-the-new-look.md). The style is read as
// text, so these tests say what it declares, not how a phone draws it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { afterEach, test } from "node:test";
import { pageView } from "../app/views.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const script = fileURLToPath(new URL("../scripts/site.js", import.meta.url));
const BASE = "https://woordjes.yusup.dev/";

const clean = (text) => text.trim().replace(/\s+/g, " ");

// Every rule of the style: its selectors and its declarations, in source order.
function rules() {
  return [...style.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, selectors, body]) => ({
    selectors: selectors.split(",").map(clean),
    decls: body.split(";").flatMap((line) => {
      const at = line.indexOf(":");
      return at === -1 ? [] : [[line.slice(0, at).trim(), clean(line.slice(at + 1))]];
    }),
  }));
}

// The value of the last declaration of any of the properties, among the rules that name the
// selector exactly; undefined when none does.
function last(selector, properties) {
  let found;
  for (const rule of rules()) {
    if (!rule.selectors.includes(selector)) continue;
    for (const [property, value] of rule.decls) {
      if (properties.includes(property)) found = value;
    }
  }
  return found;
}

// What the style declares for the selector, as a Map from property to value, merged over every rule
// that names it exactly; a later declaration wins.
function declared(selector) {
  const found = new Map();
  for (const rule of rules()) {
    if (!rule.selectors.includes(selector)) continue;
    for (const [property, value] of rule.decls) found.set(property, value);
  }
  return found;
}

// The left and right padding the rules give the selector, in source order: a shorthand is read
// by its box order, an inline padding as start and end. undefined where no rule sets a side.
function sidePadding(selector) {
  const sides = { left: undefined, right: undefined };
  for (const rule of rules()) {
    if (!rule.selectors.includes(selector)) continue;
    for (const [property, value] of rule.decls) {
      const parts = value.split(" ");
      if (property === "padding") {
        // top, right, bottom, left: a missing side repeats the opposite one
        const four =
          parts.length === 1
            ? [parts[0], parts[0], parts[0], parts[0]]
            : parts.length === 2
              ? [parts[0], parts[1], parts[0], parts[1]]
              : parts.length === 3
                ? [parts[0], parts[1], parts[2], parts[1]]
                : parts;
        sides.left = four[3];
        sides.right = four[1];
      } else if (property === "padding-left") {
        sides.left = value;
      } else if (property === "padding-right") {
        sides.right = value;
      } else if (property === "padding-inline") {
        sides.left = parts[0];
        sides.right = parts.length === 1 ? parts[0] : parts[1];
      } else if (property === "padding-inline-start") {
        sides.left = value;
      } else if (property === "padding-inline-end") {
        sides.right = value;
      }
    }
  }
  return sides;
}

// Every folder a test makes, removed after each test.
const made = [];

function scratch() {
  const dir = mkdtempSync(join(tmpdir(), "woordjes-look-"));
  made.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

// Runs scripts/site.js into the folder, with a version, and returns its status.
function site(folder) {
  const { status } = spawnSync(process.execPath, [script, folder, "--version", "abc"], {
    cwd: scratch(),
    encoding: "utf8",
  });
  return status;
}

// A cache store, as tests/sw.test.js has it: answers are cloned on match.
function fakeCaches() {
  const store = new Map();
  return {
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

// Runs the folder's sw.js in a vm with the fakes, as tests/sw.test.js does.
function load(folder, fetch) {
  const text = readFileSync(join(folder, "sw.js"), "utf8");
  const handlers = {};
  const self = {
    location: new URL(BASE + "sw.js"),
    addEventListener: (type, handler) => void (handlers[type] = handler),
    skipWaiting: () => {},
    clients: { claim: () => {} },
  };
  const context = { self, caches: fakeCaches(), fetch, Request, Response, URL };
  vm.runInNewContext(text, context);
  return handlers;
}

// Runs an install listener with an event that keeps its waitUntil promise.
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

// A hex colour, #rgb or #rrggbb, as [r, g, b] channels from 0 to 255.
function hex(value, what) {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  assert.ok(match, `${what} is not a hex colour`);
  const digits = match[1].length === 3 ? [...match[1]].map((c) => c + c).join("") : match[1];
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16));
}

function colourOf(selector) {
  const colour = last(selector, ["color"]);
  return colour === undefined || colour === "inherit" ? last("body", ["color"]) : colour;
}

function groundOf(selectors) {
  for (const selector of selectors) {
    const colour = last(selector, ["background", "background-color"]);
    if (colour !== undefined && colour !== "none") return { selector, colour };
  }
  assert.fail(`${selectors[0]} has no ground`);
}

function luminance(colour) {
  const [r, g, b] = colour.map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

test("C11.3: the copy holds the font and its licence, its sw.js lists both, and offline the worker answers the font", async () => {
  const folder = scratch();
  assert.equal(site(folder), 0, "site.js failed");
  assert.ok(existsSync(join(folder, "fonts")), "the copy has no fonts/");
  const copied = (name) => join(folder, "fonts", name);
  const original = (name) => readFileSync(new URL(`../fonts/${name}`, import.meta.url));
  assert.ok(
    existsSync(copied("bricolage.woff2")) &&
      readFileSync(copied("bricolage.woff2")).equals(original("bricolage.woff2")),
    "the copy's fonts/bricolage.woff2 differs",
  );
  assert.ok(
    existsSync(copied("OFL.txt")) && readFileSync(copied("OFL.txt")).equals(original("OFL.txt")),
    "the copy's fonts/OFL.txt differs",
  );

  const worker = readFileSync(join(folder, "sw.js"), "utf8");
  const list = worker.match(/^const FILES = (\[.*\]);$/m);
  assert.ok(list, "sw.js has no const FILES = [...]; line");
  const listed = JSON.parse(list[1]);
  assert.ok(listed.includes("fonts/bricolage.woff2"), "sw.js does not list fonts/bricolage.woff2");
  assert.ok(listed.includes("fonts/OFL.txt"), "sw.js does not list fonts/OFL.txt");

  let network = (url) => new Response(url, { status: 200 });
  const handlers = load(folder, (url) => network(url));
  await run(handlers.install);
  network = () => Promise.reject(new TypeError("offline"));
  const answer = await ask(handlers.fetch, new Request(BASE + "fonts/bricolage.woff2"));
  assert.ok(answer, "offline, the font was not answered");
  assert.equal(
    await answer.text(),
    BASE + "fonts/bricolage.woff2",
    "offline, the font is not its cached file",
  );
});

test("C12.25: body names Bricolage Grotesque, once, every control inherits it, and the box's fields are the page's", () => {
  const box = declared("textarea");
  assert.equal(box.get("background"), "#000000", "textarea's ground is not #000000");
  assert.equal(box.get("color"), "#ffffff", "textarea's text is not #ffffff");
  assert.equal(box.get("border"), "1px solid #6b6b6b", "textarea's border is not #6b6b6b");
  assert.equal(box.get("font"), "inherit", "textarea does not inherit the page's font");
  assert.equal(box.get("width"), "100%", "textarea is not the box's whole width");
  assert.equal(last(".my-note", ["white-space"]), "pre-wrap", ".my-note does not keep its lines");
  assert.equal(
    last("body", ["font-family"]),
    '"Bricolage Grotesque", system-ui, sans-serif',
    "body's font-family is not the page's",
  );
  const families = rules().filter(
    (rule) =>
      !rule.selectors.includes("@font-face") && rule.decls.some(([p]) => p === "font-family"),
  );
  assert.deepEqual(
    families.flatMap((rule) => rule.selectors).sort(),
    ["body"],
    "a rule other than body has a font-family",
  );
  const shorthands = rules().filter((rule) => rule.decls.some(([p]) => p === "font"));
  for (const rule of shorthands) {
    for (const [property, value] of rule.decls) {
      if (property === "font") assert.equal(value, "inherit", "a font: is not inherit");
    }
  }
  assert.deepEqual(
    shorthands.flatMap((rule) => rule.selectors).sort(),
    ["button", "input", "select", "textarea"],
    "font: inherit is not on button, select, input and textarea alone",
  );
});

test("C11.5: each text stands at least 4.5 to 1 on its ground, by WCAG 2", () => {
  const failures = [];
  const plain = [
    "body",
    ".problem",
    ".counts",
    ".count",
    ".not-started",
    ".word-row .english",
    ".word-row .due",
    ".place",
    ".word-row .box",
  ];
  const tests = [
    ...plain.map((text) => ({ text, grounds: ["body"] })),
    ...[
      "button",
      ".tab",
      ".start",
      ".turn",
      "button.next",
      ".knew",
      ".save-backup",
      '.front[aria-pressed="true"]',
      '.tab[aria-current="page"]',
    ].map((text) => ({ text, grounds: [text, "button", "body"] })),
    ...["select", "input", ".boxes li", ".panel"].map((text) => ({
      text,
      grounds: [text, "body"],
    })),
    ...[".sign", ".sign h3"].map((text) => ({ text, grounds: [".sign", "body"] })),
    ...[".linked li", ".linked .kind"].map((text) => ({
      text,
      grounds: [".linked li", ".sign", "body"],
    })),
  ];
  for (const { text, grounds } of tests) {
    const ground = groundOf(grounds);
    const value = ratio(
      hex(colourOf(text), `${text}'s colour`),
      hex(ground.colour, `${ground.selector}'s ground`),
    );
    if (value < 4.5) failures.push(`${text} on ${ground.selector} is ${value.toFixed(2)} to 1`);
  }
  const bodyColour = hex(last("body", ["color"]), "body's colour");
  for (const category of [".verb", ".noun", ".adj", ".adv", ".expr", ".link", ".sent"]) {
    const fill = last(category, ["background", "background-color"]);
    const value = ratio(bodyColour, hex(fill, `${category}'s fill`));
    if (value < 4.5) failures.push(`body on ${category} is ${value.toFixed(2)} to 1`);
  }
  assert.ok(failures.length === 0, failures.join("; "));
});

test("C11.8: every colour of the style is one of the two tables', in six hex digits", () => {
  const allowed = [
    "#000000",
    "#ffffff",
    "#a3a3a3",
    "#2b2b2b",
    "#6b6b6b",
    "#7db4ff",
    "#1a1a1a",
    "#ff9d9d",
    "#0c1a33",
    "#6ea3ff",
    "#0a2214",
    "#4fcf80",
    "#2b1507",
    "#ff9a57",
    "#210f33",
    "#c792ff",
    "#171b21",
    "#94a3b8",
    "#2d0f1f",
    "#ff7ab8",
    "#261e05",
    "#e6c04a",
  ];
  const failures = [];
  for (const [colour] of style.matchAll(/#[0-9a-fA-F]+\b/g)) {
    if (colour.length !== 7) failures.push(`${colour} is not six hex digits`);
    if (!allowed.includes(colour.toLowerCase())) failures.push(`${colour} is in no table`);
  }
  assert.ok(failures.length === 0, failures.join("; "));
  assert.doesNotMatch(
    style,
    /var\(|rgba?\(|hsla?\(|gradient\(/i,
    "the style has a var(, rgb(, hsl( or gradient",
  );
  const named = [];
  for (const rule of rules()) {
    for (const [property, value] of rule.decls) {
      if (property === "font-family") continue;
      const names =
        /\b(white|black|red|blue|green|orange|yellow|purple|pink|brown|navy|silver|grey|gray|cyan|magenta|transparent|currentcolor)\b/i;
      if (names.test(value)) {
        for (const selector of rule.selectors) named.push(`${selector} names a colour: ${value}`);
      }
    }
  }
  assert.ok(named.length === 0, named.join("; "));
});

test("C11.9: the phone's bar and the opening screen are black", () => {
  const metas = html.match(/<meta\s+name="theme-color"[^>]*>/g) ?? [];
  assert.equal(metas.length, 1, "index.html has not one theme-color meta");
  assert.match(metas[0], /content="#000000"/, "the theme-color meta is not #000000");
  const manifest = JSON.parse(
    readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8"),
  );
  assert.equal(manifest.theme_color, "#000000", "the manifest's theme_color is not #000000");
  assert.equal(
    manifest.background_color,
    "#000000",
    "the manifest's background_color is not #000000",
  );
});

test("C11.10: the large words have their sizes and letter-spacing, the block follows the words to repeat, and nothing moves", () => {
  const sizes = [
    [".sign .due", "3.75rem"],
    [".place + .sign > :only-child", "3rem"],
    [".sign h2", "3rem"],
    [".word.box > h2", "2.5rem"],
  ];
  for (const [selector, size] of sizes) {
    const found = last(selector, ["font-size"]);
    assert.equal(found, size, `${selector} is ${found}, not ${size}`);
  }
  for (const [selector] of sizes) {
    const found = last(selector, ["letter-spacing"]);
    assert.equal(found, "-0.045em", `${selector} has letter-spacing ${found}, not -0.045em`);
  }
  const { left, right } = sidePadding(".sign");
  for (const side of [left, right]) {
    assert.ok(side === undefined || parseFloat(side) === 0, ".sign has padding at its sides");
  }
  const block = [
    ["content", '""'],
    ["display", "inline-block"],
    ["width", "0.42em"],
    ["height", "0.72em"],
    ["background", "#7db4ff"],
  ];
  for (const [property, value] of block) {
    assert.equal(
      declared(".sign .due::after").get(property),
      value,
      `.sign .due::after has not ${property}: ${value}`,
    );
  }
  assert.doesNotMatch(
    style,
    /(^|[{;\s])(-[a-z]+-)?(animation|transition)(-[a-z-]+)?\s*:/,
    "the style has an animation or a transition",
  );
  assert.doesNotMatch(style, /@(-[a-z]+-)?keyframes/, "the style has @keyframes");
});

// The texts of the list items of Today's boxes, for one word not started.
function todayBoxes() {
  const word = { dutch: "huis", english: "house", example: "", category: "Noun", topic: "Wonen" };
  const data = {
    words: [{ ...word, grammar: "", notes: "" }],
    groups: [{ name: "Wonen", words: ["huis"] }],
    links: [],
  };
  const settings = { newPerDay: 8, front: "Dutch" };
  const progress = { version: 1, pairs: {}, words: {}, settings };
  const state = { screen: "today", topic: "", message: "", progress };
  const list = pageView(state, data, "2027-01-10").match(/<ul class="boxes">(.*?)<\/ul>/);
  assert.ok(list, "Today has no ul.boxes");
  return [...list[1].matchAll(/<li>(.*?)<\/li>/g)].map(([, text]) => text);
}

test("C11.11: the five boxes are dots on a light-blue line, under the tabs, and Today still says Box 1 to Box 5", () => {
  const item = declared(".boxes li");
  for (const property of item.keys()) {
    assert.ok(
      !property.startsWith("border") || property === "border-radius",
      ".boxes li has a border",
    );
  }
  for (const property of ["background", "background-color"]) {
    assert.ok(!item.has(property) || item.get(property) === "none", ".boxes li has a fill");
  }
  const lines = [
    [".boxes", { position: "relative" }],
    [".boxes li", { position: "relative" }],
    [
      ".boxes::before",
      {
        content: '""',
        position: "absolute",
        background: "#7db4ff",
        height: "2px",
        left: "10%",
        right: "10%",
      },
    ],
    [
      ".boxes li::before",
      {
        content: '""',
        position: "absolute",
        background: "#7db4ff",
        width: "14px",
        height: "14px",
        "border-radius": "50%",
      },
    ],
  ];
  for (const [selector, wanted] of lines) {
    for (const [property, value] of Object.entries(wanted)) {
      assert.equal(
        declared(selector).get(property),
        value,
        `${selector} has not ${property}: ${value}`,
      );
    }
  }
  assert.equal(last(".tabs", ["z-index"]), "1", ".tabs has not z-index: 1");
  const items = todayBoxes();
  assert.equal(items.length, 5, "Today's ul.boxes does not hold five li");
  assert.deepEqual(
    items,
    ["Box 1: 0", "Box 2: 0", "Box 3: 0", "Box 4: 0", "Box 5: 0"],
    "Today does not say Box 1: 0 to Box 5: 0",
  );
});
