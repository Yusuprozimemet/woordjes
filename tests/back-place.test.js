// Back returns to the place the reader left (specs/changes/back-place.md), on the faked page of
// tests/fake-page.js. The window here keeps a place: scrollTo moves it, as a browser's does, and a
// test sets it where a reader scrolled to. A press takes the button's class and data from the page's
// own text, so a button the page does not draw cannot be pressed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SHEETS, fakeClock, fakePage, until } from "./fake-page.js";

// Two groups, with a link from a word of one to the word of the other.
SHEETS["words/groups.csv"] = "Group,Dutch\nThuis,huis\nBuiten,boom\n";
SHEETS["words/links.csv"] = "From,To,Kind,Note,Sentence,Other\nhuis,boom,similar,,,\n";

let opened = 0;

// A page, imported once per call, with its scrolling window.
async function open(t, options) {
  fakeClock(t);
  const { app } = fakePage(t, options);
  const view = globalThis.window;
  view.scrollY = 0;
  view.scrollTo = (x, y) => {
    view.scrollY = y;
  };
  await import(`../app/main.js?back-place-${(opened += 1)}`);
  await until(() => app.innerHTML.includes('data-to="start"'), "the page drew no Today");
  return { app, view };
}

// Presses the one button whose tag holds every part given.
function press(app, ...parts) {
  const tags = app.innerHTML.match(/<button[^>]*>/g) ?? [];
  const found = tags.filter((tag) => parts.every((part) => tag.includes(part)));
  assert.equal(found.length, 1, `the page draws one button with ${parts.join(" ")}`);
  const dataset = {};
  for (const [, name, value] of found[0].matchAll(/ data-([a-z]+)="([^"]*)"/g)) {
    dataset[name] = value;
  }
  const className = found[0].match(/ class="([^"]*)"/)?.[1] ?? "";
  const button = { tagName: "BUTTON", className, dataset };
  app.listeners.click({
    target: { closest: (sel) => (sel === "button[data-to]" ? button : null) },
  });
}

const BACK = 'class="back"';
const TAB = 'class="tab"';
const THUIS = 'data-name="Thuis"';
const HUIS = 'data-dutch="huis"';

test("S-back-place.1: Back from a group returns to the place left on the maps", async (t) => {
  const { app, view } = await open(t);
  press(app, TAB, 'data-to="maps"');
  view.scrollY = 700;
  press(app, THUIS);
  view.scrollY = 40;
  press(app, BACK);
  assert.ok(app.innerHTML.includes(THUIS), "Back did not draw the maps");
  assert.equal(view.scrollY, 700, "the maps are not where they were left");
});

test("S-back-place.2: Back from a word returns to the place left in its group, and Back again to the place on the maps", async (t) => {
  const { app, view } = await open(t);
  press(app, TAB, 'data-to="maps"');
  view.scrollY = 700;
  press(app, THUIS);
  view.scrollY = 300;
  press(app, HUIS);
  view.scrollY = 40;
  press(app, BACK);
  assert.ok(app.innerHTML.includes("<h2>Thuis</h2>"), "Back did not draw the group");
  assert.equal(view.scrollY, 300, "the group is not where it was left");
  press(app, BACK);
  assert.equal(view.scrollY, 700, "the maps are not where they were left");
});

test("S-back-place.3: Back from a word returns to the place left in the Words list", async (t) => {
  const { app, view } = await open(t);
  press(app, TAB, 'data-to="words"');
  view.scrollY = 900;
  press(app, HUIS);
  view.scrollY = 40;
  press(app, BACK);
  assert.ok(app.innerHTML.includes('class="words"'), "Back did not draw the Words list");
  assert.equal(view.scrollY, 900, "the list is not where it was left");
});

test("S-back-place.4: a page opened forward and a tab start at the top, and a tab forgets the places", async (t) => {
  const { app, view } = await open(t);
  press(app, TAB, 'data-to="maps"');
  view.scrollY = 700;
  press(app, THUIS);
  assert.equal(view.scrollY, 0, "the group did not open at the top");
  view.scrollY = 300;
  press(app, HUIS);
  assert.equal(view.scrollY, 0, "the word did not open at the top");
  view.scrollY = 40;
  press(app, TAB, 'data-to="maps"');
  assert.equal(view.scrollY, 0, "the Maps tab did not open at the top");
  press(app, THUIS);
  view.scrollY = 40;
  press(app, TAB, 'data-to="maps"');
  assert.equal(view.scrollY, 0, "the Maps tab on a group did not open at the top");
  press(app, 'data-name="Buiten"');
  view.scrollY = 200;
  press(app, 'data-dutch="boom"');
  press(app, HUIS);
  press(app, BACK);
  assert.ok(app.innerHTML.includes("<h2>Thuis</h2>"), "Back did not draw the word's group");
  assert.equal(view.scrollY, 0, "the group is at a place it was not left at on this way");
});

test("S-back-place.5: a Back refused because the note typed cannot be saved shows the word's page from its top", async (t) => {
  const { app, view } = await open(t, { refuse: ["woordjes"] });
  press(app, TAB, 'data-to="maps"');
  press(app, THUIS);
  press(app, HUIS);
  view.scrollY = 450;
  press(app, 'data-dutch="boom"');
  const field = { value: "waarom de?", dataset: { to: "typeNote" } };
  app.listeners.input({
    target: { closest: (sel) => (sel === 'textarea[data-to="typeNote"]' ? field : null) },
  });
  view.scrollY = 40;
  press(app, BACK);
  assert.ok(app.innerHTML.includes('<h2 lang="nl">boom</h2>'), "Back left the word's page");
  assert.equal(view.scrollY, 0, "the page is at another word's place");
});
