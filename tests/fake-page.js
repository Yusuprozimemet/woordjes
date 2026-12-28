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
// stored puts texts in the storage at the start (a page opened again), refuse names the keys whose
// writes throw, and supabase answers a request to an address that starts with https:// (none given:
// the request fails, as with no connection). comeBack is the page coming back to the front.
export function fakePage(t, { origin, stored = {}, supabase, refuse = [] } = {}) {
  const app = {
    innerHTML: "",
    listeners: {},
    addEventListener(type, fn) {
      this.listeners[type] = fn;
    },
  };
  const listeners = {};
  globalThis.document = {
    getElementById: (id) => (id === "app" ? app : null),
    querySelector: () => null,
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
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
  const map = new Map(Object.entries(stored));
  const storage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      if (refuse.includes(k)) throw new Error("refused");
      map.set(k, String(v));
    },
    removeItem: (k) => map.delete(k),
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
  const asked = [];
  globalThis.fetch = async (path, init) => {
    asked.push(path);
    if (path.startsWith("https://")) {
      if (supabase === undefined) throw new TypeError("no connection");
      return supabase(
        { method: init?.method, url: path, headers: init?.headers, body: init?.body },
        init,
      );
    }
    return path in SHEETS ? { ok: true, text: async () => SHEETS[path] } : { ok: false };
  };
  const comeBack = () => {
    globalThis.document.visibilityState = "visible";
    listeners.visibilitychange();
  };
  return { app, map, asked, comeBack };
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

// Sends the sign-in form of the page with the address and the password: the page must offer the form,
// and the submit goes to app. Gives the event, so that a test sees whether the sending was prevented.
export function submitForm(app, { email, password }) {
  assert.ok(
    app.innerHTML.includes('data-to="signIn"'),
    "the page has no form: Today offers no signIn",
  );
  const form = { elements: { email: { value: email }, password: { value: password } } };
  const event = {
    target: { closest: (sel) => (sel === 'form[data-to="signIn"]' ? form : null) },
    preventDefault() {
      event.prevented += 1;
    },
    prevented: 0,
  };
  app.listeners.submit(event);
  return event;
}

// Waits, a bounded number of turns, until check() is truthy, then asserts it: the message is what a
// failure says, so it names the step that did not happen.
export async function until(check, message) {
  for (let i = 0; i < 50 && !check(); i++) {
    await new Promise((r) => setImmediate(r));
  }
  assert.ok(check(), message);
}

// Waits a bounded number of turns, so that whatever is pending has had its turn to run.
export async function settle() {
  for (let i = 0; i < 50; i++) await new Promise((r) => setImmediate(r));
}

// Replaces setTimeout and clearTimeout with ones that run nothing by themselves: the test fires a
// delay when it wants it. The real ones come back when the test ends.
export function fakeTimer(t) {
  const RealSetTimeout = globalThis.setTimeout;
  const RealClearTimeout = globalThis.clearTimeout;
  const timers = [];
  globalThis.setTimeout = (fn, ms) => {
    const timer = { fn, ms, cleared: false, ran: false };
    timers.push(timer);
    return timer;
  };
  globalThis.clearTimeout = (timer) => {
    if (timer) timer.cleared = true;
  };
  t.after(() => {
    globalThis.setTimeout = RealSetTimeout;
    globalThis.clearTimeout = RealClearTimeout;
  });
  return {
    delays: () => timers.filter((x) => !x.cleared && !x.ran).map((x) => x.ms),
    fire(ms) {
      for (const timer of [...timers]) {
        if (timer.ms === ms && !timer.cleared && !timer.ran) {
          timer.ran = true;
          timer.fn();
        }
      }
    },
  };
}

// A supabase function that answers from a faked table: a null answer, or a request of no known kind,
// rejects with a TypeError, as no connection does.
export function viaTable(table) {
  return async (request) => {
    let answer;
    try {
      answer = await table.ask(request);
    } catch {
      answer = null;
    }
    if (answer === null) throw new TypeError("no answer");
    const { status, body } = answer;
    return {
      ok: status >= 200 && status <= 299,
      status,
      text: async () => (body === null || body === undefined ? "" : JSON.stringify(body)),
    };
  };
}

// The login the faked table holds, and the text of a saved login with the given sent.
export const LOGIN_OF = { email: "me@example.com", access: "access-1", refresh: "refresh-1" };
export function savedLogin(sent) {
  return JSON.stringify({ ...LOGIN_OF, sent });
}
