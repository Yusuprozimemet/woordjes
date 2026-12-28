// The faked page, storage, fetch and clock for every test that runs app/main.js (the spec's Day 10
// "In scope"). A test imports the module after fakePage, so the fakes are on globalThis when it
// runs. The module holds no test: node --test does not pick up a name that does not end in .test.js.
import assert from "node:assert/strict";

export const SHEETS = {
  "words/words.csv":
    "Dutch,English,Example,Category,Topic,Grammar,Notes,Learned\n" +
    "huis,house,,Noun,Home,,,2026-12-11\n" +
    "boom,tree,,Noun,Home,,,2026-12-11\n",
  "words/groups.csv": "Group,Dutch\nThuis,huis\nThuis,boom\n",
  "words/links.csv": "From,To,Kind,Note,Sentence,Other\n",
};

// Installs a clock the test moves with clock.now, and puts the real Date back when the test ends.
export function fakeClock(t) {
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

// Installs the page, the storage and fetch. The storage is returned as its map, and asked lists each
// path fetch is called with. With an origin, the page has a location at it; otherwise it has none.
export function fakePage(t, { origin } = {}) {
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
  delete globalThis.location;
  if (origin !== undefined) {
    Object.defineProperty(globalThis, "location", {
      value: { origin },
      configurable: true,
      writable: true,
    });
  }
  t.after(() => {
    delete globalThis.location;
  });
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
  const asked = [];
  globalThis.fetch = async (path) => {
    asked.push(path);
    return path in SHEETS ? { ok: true, text: async () => SHEETS[path] } : { ok: false };
  };
  return { app, map, asked };
}

// Waits, a bounded number of turns, until the page draws the text; the test fails if it never does.
export async function drawn(app, text, what) {
  for (let i = 0; i < 50 && !app.innerHTML.includes(text); i++) {
    await new Promise((r) => setImmediate(r));
  }
  assert.ok(app.innerHTML.includes(text), `the page drew ${what}`);
}

// Presses a button of the page by its data-to: the page must offer it, and the click goes to app.
export function pressOn(app) {
  return (to) => {
    assert.ok(app.innerHTML.includes(`data-to="${to}"`), `the page offers ${to}`);
    app.listeners.click({
      target: {
        closest: (sel) =>
          sel === "button[data-to]" ? { tagName: "BUTTON", dataset: { to } } : null,
      },
    });
  };
}
