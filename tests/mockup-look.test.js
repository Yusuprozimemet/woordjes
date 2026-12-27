// The look of the maintainer's mockups (specs/changes/mockup-look.md): the blue sign, the orange
// main action and the bar of tabs at the foot. The page is read as text, so these tests say what
// the style declares and which class the views write, not how a phone draws them.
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

const word = { dutch: "huis", english: "house", example: "", category: "Noun", topic: "Wonen" };
const data = {
  words: [{ ...word, grammar: "", notes: "" }],
  groups: [{ name: "Wonen", words: ["huis"] }],
  links: [],
};

// The page on a screen, with the card front the setting names.
function page(screen, front = "English", more = {}) {
  const progress = { version: 1, pairs: {}, words: {}, settings: { newPerDay: 8, front } };
  const state = { screen, topic: "", message: "", progress, cards: ["huis"], at: 0, ...more };
  return pageView(state, data, "2027-01-10");
}

// The text of the page's sign, or "" when the page has none.
const signOf = (view) => view.match(/<section class="sign">(.*?)<\/section>/)?.[1] ?? "";

test("S-mockup-look.1: the words to repeat and a card's word stand on a blue sign", () => {
  assert.match(signOf(page("today")), /words to repeat.*>Start repeating</, "Today has no sign");
  assert.match(signOf(page("card", "English", { side: "front" })), /house/, "no sign: English");
  assert.match(signOf(page("card", "Dutch", { side: "front" })), /huis/, "no sign: Dutch");
  assert.match(signOf(page("card", "English", { side: "back" })), /huis.*house/, "no sign: back");
  for (const sign of [".sign", ".sentence"]) {
    assert.equal(declared(sign).get("background"), "#0a4191", `${sign} is not blue`);
    assert.equal(declared(sign).get("color"), "#fff", `${sign} has no white text`);
    assert.match(declared(sign).get("box-shadow") ?? "", /#fff$/, `${sign} has no white line`);
  }
});

test("S-mockup-look.2: the one main action of a screen is orange, the others are not", () => {
  for (const main of [".start", ".turn", "button.next", ".replace"]) {
    assert.equal(declared(main).get("background"), "#f59a1b", `${main} is not orange`);
  }
  const orange = [...style.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter(([, , body]) => /background(-color)?:\s*#f59a1b/i.test(body))
    .flatMap(([, selectors]) => selectors.split(",").map((s) => s.trim()));
  assert.deepEqual(orange.sort(), [".replace", ".start", ".turn", "button.next"], "more is orange");
});

test("S-mockup-look.3: the tabs are a bar at the foot, and the page leaves room for it", () => {
  assert.equal(declared(".tabs").get("position"), "fixed", ".tabs is not fixed");
  assert.equal(declared(".tabs").get("bottom"), "0", ".tabs is not at the foot");
  const bar = parseFloat(declared(".tab").get("min-height"));
  const room = parseFloat(declared("body").get("padding-bottom"));
  assert.ok(room > bar, `the page leaves ${room}rem for a bar of ${bar}rem`);
});

test("S-mockup-look.6: the next group, the ready pairs and a picked backup are on white panels", () => {
  const today = page("today");
  assert.match(today, /<section class="panel"><p class="next">/, "the next group has no panel");
  assert.match(today, /<section class="panel"><p class="ready">/, "the pairs have no panel");
  const picked = { progress: { words: {} }, saved: "2027-01-09" };
  const backup = page("backup", "English", { picked });
  assert.match(backup, /<section class="panel"><p class="in-file">/, "the backup has no panel");
  assert.equal(declared(".panel").get("background"), "#fff", ".panel is not white");
});

test("S-mockup-look.4: the page asks no other site for a font or a style", () => {
  assert.doesNotMatch(html, /https?:|@import|@font-face|url\(/, "the page asks another site");
});
