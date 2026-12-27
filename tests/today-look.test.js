// The look of the tabs, the Today screen and the controls (specs/changes/today-look.md): the rules
// of index.html's style, each found by the class or attribute the views write. The page is read as
// text, so these tests say what the style declares, not how a phone draws it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { pageView } from "../app/views.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];

// What the style declares for one selector, as a Map from property to value; a later rule wins.
function declared(selector) {
  const found = new Map();
  for (const [, selectors, body] of style.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (!selectors.split(",").some((s) => s.trim() === selector)) continue;
    for (const line of body.split(";")) {
      const at = line.indexOf(":");
      if (at !== -1) found.set(line.slice(0, at).trim(), line.slice(at + 1).trim());
    }
  }
  return found;
}

// The Today page with one group to open and one new word to start.
const word = { dutch: "huis", english: "house", example: "", category: "Noun", topic: "Wonen" };
const data = {
  words: [{ ...word, grammar: "", notes: "" }],
  groups: [{ name: "Wonen", words: ["huis"] }],
  links: [],
};
const settings = { newPerDay: 8, front: "Dutch" };
const progress = { version: 1, pairs: {}, words: {}, settings };
const state = { screen: "today", topic: "", message: "", progress };
const view = pageView(state, data, "2027-01-10");

test("S-today-look.1: the open tab and the chosen card front are filled, the others are not", () => {
  assert.match(view, /<button class="tab"[^>]*aria-current="page">Today</);
  assert.match(view, /<button class="front"[^>]*aria-pressed="true">Dutch</);
  const plain = declared("button").get("background");
  for (const chosen of ['.tab[aria-current="page"]', '.front[aria-pressed="true"]']) {
    const fill = declared(chosen).get("background");
    assert.ok(fill, `${chosen} has no fill`);
    assert.notEqual(fill, plain, `${chosen} is filled as every button`);
  }
});

test("S-today-look.2: Start repeating is filled and as wide as the page, Open its map is not filled", () => {
  assert.match(view, /<button class="start"[^>]*>Start repeating</);
  assert.match(view, /<button class="group"[^>]*>Open its map</);
  assert.ok(declared(".start").get("background"), ".start has no fill");
  assert.equal(declared(".start").get("width"), "100%", ".start is not as wide as the page");
  assert.equal(declared(".group").get("background"), undefined, ".group has a fill");
});

test("S-today-look.3: the five boxes are one row of five columns without bullets", () => {
  assert.equal(view.match(/<ul class="boxes">(.*?)<\/ul>/)[1].match(/<li>/g).length, 5);
  const boxes = declared(".boxes");
  assert.equal(boxes.get("display"), "grid", ".boxes is not a grid");
  assert.match(boxes.get("grid-template-columns") ?? "", /^repeat\(5,/, "not five columns");
  assert.equal(boxes.get("list-style"), "none", ".boxes has bullets");
});

test("S-today-look.4: every control is 2.75rem high, buttons keep a gap, the tabs share the row, and the page has a widest width", () => {
  for (const control of ["button", "select", "input"]) {
    assert.equal(declared(control).get("min-height"), "2.75rem", `${control} is not 2.75rem high`);
  }
  assert.equal(declared("button").get("margin"), "0 0.25rem 0.5rem 0", "buttons touch");
  assert.equal(declared(".tabs").get("display"), "flex", ".tabs is not a row");
  assert.equal(declared(".tab").get("flex"), "1", ".tab does not share the row");
  assert.match(declared("body").get("max-width") ?? "", /^\d+rem$/, "body has no widest width");
});
