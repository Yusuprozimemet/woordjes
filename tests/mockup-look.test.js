// The look of the maintainer's mockups (specs/changes/mockup-look.md): the sign, the main action
// in light blue and the bar of tabs at the foot. The page is read as text, so these tests say what
// the style declares and which class the views write, not how a phone draws them. C11.6 holds the
// next group, the offer, the sign and the colours (the spec's Day 11).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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

test("C11.6: the page is dark, each colour of the first table is where it says, and the sign and the panels have no fill", () => {
  const entry = { box: 1, due: "2027-01-11", misses: 0, started: "2027-01-02" };
  const offer = {
    saved: "2027-01-02",
    progress: {
      version: 1,
      pairs: {},
      words: { huis: entry },
      settings: { newPerDay: 8, front: "English" },
    },
  };
  const today = pageView(
    {
      screen: "today",
      topic: "",
      message: "",
      progress: { version: 1, pairs: {}, words: {}, settings: { newPerDay: 8, front: "English" } },
    },
    { ...data, offer },
    "2027-01-10",
  );
  assert.match(
    today,
    /<section class="panel"><p class="offer">The owner of this site/,
    "the offer has no panel",
  );
  assert.match(today, /<section class="panel"><p class="next">/, "the next group has no panel");
  assert.match(signOf(page("today")), /words to repeat.*>Start repeating</, "Today has no sign");
  assert.match(signOf(page("card", "English", { side: "front" })), /house/, "no sign: English");
  assert.match(signOf(page("card", "Dutch", { side: "front" })), /huis/, "no sign: Dutch");
  assert.match(signOf(page("card", "English", { side: "back" })), /huis.*house/, "no sign: back");
  const fills = [
    ["body", "#000000"],
    [".tabs", "#000000"],
    ["select", "#000000"],
    ["input", "#000000"],
    [".knew", "#ffffff"],
    ['.front[aria-pressed="true"]', "#ffffff"],
    [".start", "#7db4ff"],
    [".turn", "#7db4ff"],
    ["button.next", "#7db4ff"],
    ['.tab[aria-current="page"]', "#1a1a1a"],
  ];
  for (const [selector, colour] of fills) {
    assert.equal(
      declared(selector).get("background"),
      colour,
      `${selector}'s fill is not ${colour}`,
    );
  }
  assert.equal(declared("html").get("color-scheme"), "dark", "html is not color-scheme: dark");
  assert.doesNotMatch(style, /prefers-color-scheme/, "a rule depends on prefers-color-scheme");
  const texts = [
    ["body", "#ffffff"],
    ['.tab[aria-current="page"]', "#ffffff"],
    [".start", "#000000"],
    [".turn", "#000000"],
    ["button.next", "#000000"],
    [".knew", "#000000"],
    ['.front[aria-pressed="true"]', "#000000"],
    [".tab", "#a3a3a3"],
    [".counts", "#a3a3a3"],
    [".count", "#a3a3a3"],
    [".not-started", "#a3a3a3"],
    [".linked .kind", "#a3a3a3"],
    [".word-row .english", "#a3a3a3"],
    [".word-row .due", "#a3a3a3"],
    [".place", "#7db4ff"],
    [".sign h3", "#7db4ff"],
    [".word-row .box", "#7db4ff"],
    [".problem", "#ff9d9d"],
  ];
  for (const [selector, colour] of texts) {
    assert.equal(declared(selector).get("color"), colour, `${selector}'s text is not ${colour}`);
  }
  for (const selector of [".start", ".turn", "button.next", '.tab[aria-current="page"]']) {
    assert.equal(
      declared(selector).get("border-color"),
      "#7db4ff",
      `${selector}'s line is not #7db4ff`,
    );
  }
  assert.equal(
    declared(".tab").get("border-top"),
    "4px solid #000000",
    ".tab's line is not 4px solid #000000",
  );
  assert.equal(
    declared("button").get("border"),
    "2px solid #6b6b6b",
    "button's line is not 2px solid #6b6b6b",
  );
  for (const selector of ["select", "input"]) {
    assert.equal(
      declared(selector).get("border"),
      "1px solid #6b6b6b",
      `${selector}'s line is not 1px solid #6b6b6b`,
    );
  }
  assert.match(
    declared(".tabs").get("box-shadow") ?? "",
    /#2b2b2b$/,
    ".tabs's line is not #2b2b2b",
  );
  assert.match(
    declared(".panel").get("border-top") ?? "",
    /#2b2b2b$/,
    ".panel's line is not #2b2b2b",
  );
  assert.match(
    declared(".word-row").get("border-bottom") ?? "",
    /#2b2b2b$/,
    ".word-row's line is not #2b2b2b",
  );
  for (const selector of ["button", ".save-backup", ".sign", ".panel", ".linked li"]) {
    assert.ok(
      [undefined, "none", "#000000"].includes(declared(selector).get("background")),
      `${selector} has a fill`,
    );
  }
  assert.ok(
    ![...declared(".sign").keys()].some((p) => p.startsWith("border")),
    ".sign has a border",
  );
  assert.ok(!declared(".sign").has("box-shadow"), ".sign has a shadow");
  // The pseudo-elements (::before, ::after) are skipped: they are filled light blue on purpose.
  const blue = [...style.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter(([, , body]) => /background(-color)?:\s*#7db4ff/i.test(body))
    .flatMap(([, selectors]) => selectors.split(",").map((s) => s.trim()))
    .filter((s) => /^(\.|button)/.test(s) && !s.includes("::"));
  assert.deepEqual(blue.sort(), [".start", ".turn", "button.next"], "more is light blue");
});

test("S-mockup-look.3: the tabs are a bar at the foot, and the page leaves room for it", () => {
  assert.equal(declared(".tabs").get("position"), "fixed", ".tabs is not fixed");
  assert.equal(declared(".tabs").get("bottom"), "0", ".tabs is not at the foot");
  const bar = parseFloat(declared(".tab").get("min-height"));
  const room = parseFloat(declared("body").get("padding-bottom"));
  assert.ok(room > bar, `the page leaves ${room}rem for a bar of ${bar}rem`);
});

test("C11.2: the font is a file of this repository, named by one @font-face, with its licence", () => {
  assert.doesNotMatch(
    html,
    /https?:|\/\/[a-z]|@import/i,
    "index.html names another host or an @import",
  );
  const faces = html.match(/@font-face/g) ?? [];
  assert.equal(faces.length, 1, "index.html has not one @font-face");
  const block = html.match(/@font-face\s*\{([^}]*)\}/)[1];
  const face = new Map();
  for (const line of block.split(";")) {
    const at = line.indexOf(":");
    if (at !== -1) face.set(line.slice(0, at).trim(), line.slice(at + 1).trim());
  }
  assert.equal(
    (face.get("font-family") ?? "").replace(/^["']|["']$/g, ""),
    "Bricolage Grotesque",
    "the @font-face's family is not Bricolage Grotesque",
  );
  assert.equal(face.get("font-weight"), "400 700", "the @font-face's weights are not 400 700");
  assert.equal(face.get("font-display"), "swap", "the @font-face's font-display is not swap");
  const urls = html.match(/url\(/g) ?? [];
  assert.equal(urls.length, 1, "index.html has not one url(");
  const address = html.match(/url\(([^)]*)\)/)[1].replace(/["']/g, "");
  assert.equal(address, "fonts/bricolage.woff2", "the url( is not fonts/bricolage.woff2");
  const font = new URL("../fonts/bricolage.woff2", import.meta.url);
  assert.ok(existsSync(font), "fonts/bricolage.woff2 is not there");
  assert.equal(
    readFileSync(font).subarray(0, 4).toString("latin1"),
    "wOF2",
    "fonts/bricolage.woff2 is not a woff2 file",
  );
  const licence = new URL("../fonts/OFL.txt", import.meta.url);
  assert.ok(existsSync(licence), "fonts/OFL.txt is not there");
  const text = readFileSync(licence, "utf8");
  assert.ok(
    text.includes(
      "Copyright 2022 The Bricolage Grotesque Project Authors (https://github.com/ateliertriay/bricolage)",
    ),
    "fonts/OFL.txt has not the font's copyright line",
  );
  assert.ok(
    text.includes("SIL OPEN FONT LICENSE Version 1.1"),
    "fonts/OFL.txt is not the SIL Open Font License 1.1",
  );
});
