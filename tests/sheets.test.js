// The tests of Day 12's C12.1 and C12.2: the two functions that read a sheet moved into app/sheets.js,
// and the page naming the sheet a problem comes from. The file is read as text, and the page runs on
// the faked page of tests/fake-page.js.
import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { SHEETS, drawn, fakePage } from "./fake-page.js";

test("C12.1: app/sheets.js exports textOf and readAs, and app/main.js imports both and declares neither", async () => {
  const sheets = new URL("../app/sheets.js", import.meta.url);
  if (!existsSync(sheets)) assert.fail("there is no app/sheets.js");
  const module = await import(sheets.href);
  assert.equal(typeof module.textOf, "function", "app/sheets.js exports textOf");
  assert.equal(typeof module.readAs, "function", "app/sheets.js exports readAs");

  const main = readFileSync(new URL("../app/main.js", import.meta.url), "utf8");
  const match = main.match(/^import \{([^}]*)\} from "\.\/sheets\.js";$/m);
  assert.ok(match, "app/main.js imports from ./sheets.js");
  const names = match[1].split(",").map((name) => name.trim());
  assert.deepEqual(names.sort(), ["readAs", "textOf"]);

  const declared = [];
  for (const found of main.matchAll(
    /\b(?:async\s+)?function\s+(textOf|readAs)\b|\b(?:const|let|var)\s+(textOf|readAs)\b/g,
  )) {
    declared.push(found[1] ?? found[2]);
  }
  assert.deepEqual(declared, [], "app/main.js declares neither");
});

test("C12.2: the page names the sheet it cannot read, and the sheet of a row's problem", async (t) => {
  const { app } = fakePage(t);
  const words = SHEETS["words/words.csv"].replace("boom,tree", ",tree");
  assert.notEqual(words, SHEETS["words/words.csv"], "the test changes a row of words.csv");
  globalThis.fetch = async (url) => {
    const path = String(url);
    if (path === "words/groups.csv") return { ok: false };
    if (path === "words/words.csv") return { ok: true, text: async () => words };
    if (path in SHEETS) return { ok: true, text: async () => SHEETS[path] };
    return { ok: false };
  };
  await import("../app/main.js?sheets");
  await drawn(app, "groups.csv: cannot be read", "the sheet it cannot read");
  assert.ok(
    app.innerHTML.includes("words.csv: row 3: Dutch is empty"),
    "the page names the sheet of the row's problem",
  );
});
