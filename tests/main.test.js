// The first test that runs app/main.js: on a faked page, storage, fetch and clock (the spec's
// C09.5). The module is imported inside the test, after the fakes are on globalThis, and the real
// Date is put back at the end.
import assert from "node:assert/strict";
import { test } from "node:test";

const SHEETS = {
  "words/words.csv":
    "Dutch,English,Example,Category,Topic,Grammar,Notes,Learned\n" +
    "huis,house,,Noun,Home,,,2026-12-11\n" +
    "boom,tree,,Noun,Home,,,2026-12-11\n",
  "words/groups.csv": "Group,Dutch\nThuis,huis\nThuis,boom\n",
  "words/links.csv": "From,To,Kind,Note,Sentence,Other\n",
};

// Installs a clock the test moves with clock.now, and puts the real Date back when the test ends.
function fakeClock(t) {
  const RealDate = Date;
  const clock = { now: RealDate.parse("2027-03-01T10:00:00.000Z") };
  class FakeDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(clock.now);
      else super(...args);
    }
    static now() {
      return clock.now;
    }
  }
  globalThis.Date = FakeDate;
  t.after(() => {
    globalThis.Date = RealDate;
  });
  return clock;
}

// Installs the page, the storage and fetch. The storage is returned as its map.
function fakePage() {
  const app = {
    innerHTML: "",
    listeners: {},
    addEventListener(type, fn) {
      this.listeners[type] = fn;
    },
  };
  globalThis.document = {
    getElementById: (id) => (id === "app" ? app : null),
    querySelector: () => null,
    addEventListener() {},
    visibilityState: "visible",
  };
  globalThis.window = { scrollTo() {} };
  const map = new Map();
  const storage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
  globalThis.fetch = async (path) =>
    path in SHEETS ? { ok: true, text: async () => SHEETS[path] } : { ok: false };
  return { app, map };
}

// Waits, a bounded number of turns, until the page draws the text; the test fails if it never does.
async function drawn(app, text, what) {
  for (let i = 0; i < 50 && !app.innerHTML.includes(text); i++) {
    await new Promise((r) => setImmediate(r));
  }
  assert.ok(app.innerHTML.includes(text), `the page drew ${what}`);
}

test("C09.5: a press saves the answered word with the moment of the press", async (t) => {
  const clock = fakeClock(t);
  const { app, map } = fakePage();
  await import("../app/main.js");
  await drawn(app, 'data-to="start"', "Today");

  const press = (to) => {
    assert.ok(app.innerHTML.includes(`data-to="${to}"`), `the page offers ${to}`);
    app.listeners.click({
      target: {
        closest: (sel) =>
          sel === "button[data-to]" ? { tagName: "BUTTON", dataset: { to } } : null,
      },
    });
  };
  const stored = () => JSON.parse(map.get("woordjes"));

  press("start");
  press("turn");
  clock.now = Date.parse("2027-03-01T10:01:30.000Z");
  press("knew");
  const once = stored();
  assert.deepEqual(Object.keys(once.words), ["huis"], "one word is saved");
  assert.equal(
    once.words.huis.at,
    "2027-03-01T10:01:30.000Z",
    "the saved word has the moment of the press",
  );
  const first = once.words.huis;

  clock.now = Date.parse("2027-03-01T10:02:00.000Z");
  press("turn");
  press("didNot");
  const twice = stored();
  assert.ok("boom" in twice.words, "the second word is saved");
  assert.equal(
    twice.words.boom.at,
    "2027-03-01T10:02:00.000Z",
    "the saved word has the moment of the press",
  );
  assert.deepEqual(twice.words.huis, first, "the first word is left as it was");
});
