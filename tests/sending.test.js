// The page sends the answers of a saved login (the spec's Day 10, C10.15 and C10.20): one write at a
// time, holding what the device has when it is asked, Today's line, and an answer that gets no reply in
// 20 seconds is given up. Each test puts the login in the storage before it opens the page, and holds
// the request it needs; every wait is a bounded until, never a fixed sleep.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  fakeClock,
  fakePage,
  fakeTimer,
  pressOn,
  savedLogin,
  settle,
  until,
  viaTable,
} from "./fake-page.js";
import { fakeTable, kinds } from "./fake-table.js";
import { writeProgress } from "../app/progress.js";

// The storage text of a progress holding the one word, with the entry the page saves for it.
function progressWith(dutch) {
  const entry = {
    box: 1,
    due: "2027-03-02",
    misses: 0,
    started: "2027-02-01",
    at: "2027-02-28T10:00:00.000Z",
  };
  return writeProgress({
    version: 2,
    words: { [dutch]: entry },
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  });
}

const HOME = "https://woordjes.yusup.dev";
let opened = 0;

// Opens the page at home on a new import of main.js, with the storage and the fake timer in place.
async function open(t, options) {
  fakeClock(t);
  const timer = fakeTimer(t);
  const page = fakePage(t, { origin: HOME, ...options });
  await import(`../app/main.js?sending-${(opened += 1)}`);
  return { ...page, timer, press: pressOn(page.app) };
}

// The keys of the words the storage holds for the progress.
function wordsIn(map) {
  return map.has("woordjes") ? Object.keys(JSON.parse(map.get("woordjes")).words) : [];
}

// A request that is never answered: it rejects when its signal aborts, as fetch does.
function abortedBy(signal) {
  return new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
  });
}

test("C10.15: signed in, a press of knew is in the storage when the write is asked for", async (t) => {
  const recorded = [];
  let page;
  const table = fakeTable({
    answer: async (kind) => {
      if (kind === "firstWrite") recorded.push(wordsIn(page.map));
      return undefined;
    },
  });
  page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => page.app.innerHTML.includes('data-to="start"'),
    "nothing is sent: Today is not drawn",
  );
  page.press("start");
  page.press("turn");
  page.press("knew");
  await until(() => recorded.length > 0, "nothing is sent: no write was asked for");
  assert.deepEqual(recorded[0], ["huis"], "the write was asked with huis in the storage");
  assert.equal(table.unknown.length, 0, "a request of no known kind was asked");
});

test("C10.15: with a fetch to Supabase that never answers, the next card comes at once and the session runs to its end", async (t) => {
  const calls = [];
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: (request) => {
      calls.push(request.url);
      return new Promise(() => {});
    },
  });
  await until(() => calls.length === 1, "nothing is sent: no request was asked");
  page.press("start");
  page.press("turn");
  page.press("knew");
  assert.ok(page.app.innerHTML.includes("tree"), "the second card, boom, is drawn at once");
  page.press("turn");
  page.press("knew");
  assert.ok(page.app.innerHTML.includes("End of the session"), "the session ends at once");
});

test("C10.15: when sending fails, Today says Not everything has been sent, also opened again without a connection, and the next answer sends both", async (t) => {
  const table = fakeTable();
  const online = { on: false };
  const send = viaTable(table);
  const supabase = (request, init) =>
    online.on ? send(request, init) : Promise.reject(new TypeError("no connection"));
  const first = await open(t, { stored: { "woordjes-login": savedLogin(true) }, supabase });
  await until(
    () => first.asked.some((p) => p.startsWith("https://")),
    "nothing is sent: no request was asked",
  );
  first.press("start");
  first.press("turn");
  first.press("knew");
  first.press("stop");
  first.press("today");
  await settle();
  assert.ok(
    first.app.innerHTML.includes("Not everything has been sent."),
    "Today says it is not sent",
  );
  assert.equal(
    JSON.parse(first.map.get("woordjes-login")).sent,
    false,
    "sent is false in the storage",
  );

  const again = await open(t, { stored: Object.fromEntries(first.map), supabase });
  await until(
    () => again.asked.some((p) => p.startsWith("https://")),
    "nothing is sent: no request was asked",
  );
  await settle();
  again.press("today");
  assert.ok(
    again.app.innerHTML.includes("Not everything has been sent."),
    "opened again, the same line",
  );

  online.on = true;
  again.press("start");
  again.press("turn");
  again.press("knew");
  await until(
    () =>
      table.row !== null &&
      table.row.copy.words.boom !== undefined &&
      table.row.copy.words.huis !== undefined,
    "nothing is sent: the row does not hold both words",
  );
  again.press("today");
  await until(
    () => again.app.innerHTML.includes("Everything has been sent."),
    "nothing is sent: Today does not say it is all sent",
  );
});

test("C10.15: two answers given while a write is out lead to one more write holding both", async (t) => {
  let released = false;
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  let nextReleased = false;
  let releaseNext;
  const nextGate = new Promise((r) => {
    releaseNext = r;
  });
  const table = fakeTable({
    answer: async (kind) => {
      if (kind === "firstWrite" && !released) await gate;
      if (kind === "nextWrite" && !nextReleased) await nextGate;
      return undefined;
    },
  });
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => page.app.innerHTML.includes('data-to="start"'),
    "nothing is sent: Today is not drawn",
  );
  page.press("start");
  page.press("turn");
  page.press("knew");
  await until(() => kinds(table).includes("firstWrite"), "nothing is sent: no write was asked for");
  page.press("turn");
  page.press("knew");
  page.press("today");
  assert.ok(
    page.app.innerHTML.includes("Not everything has been sent."),
    "Today says it is not sent",
  );
  released = true;
  release();
  // The first exchange has ended when its next write is asked: it must not have marked the login sent.
  await until(() => kinds(table).includes("nextWrite"), "nothing is sent: no next write was asked");
  await settle();
  assert.ok(
    page.app.innerHTML.includes("Not everything has been sent."),
    "Today still says it is not sent while the next write is out",
  );
  assert.equal(JSON.parse(page.map.get("woordjes-login")).sent, false, "sent is false while out");
  nextReleased = true;
  releaseNext();
  await until(
    () => page.app.innerHTML.includes("Everything has been sent."),
    "nothing is sent: Today does not say it is all sent",
  );
  assert.deepEqual(kinds(table), ["fetch", "fetch", "firstWrite", "nextWrite"]);
  const next = table.asked[3].request;
  assert.deepEqual(Object.keys(JSON.parse(next.body).copy.words).sort(), ["boom", "huis"]);
});

test("C10.15: opened without a connection and with sent true, Today says Everything has been sent.", async (t) => {
  const page = await open(t, { stored: { "woordjes-login": savedLogin(true) } });
  await until(
    () => page.asked.some((p) => p.startsWith("https://")),
    "nothing is sent: no request was asked",
  );
  await until(
    () => page.app.innerHTML.includes("Everything has been sent."),
    "nothing is sent: Today does not say it is all sent",
  );
});

test("C10.15: with a storage that refuses woordjes-login alone, the next card still comes", async (t) => {
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    refuse: ["woordjes-login"],
    supabase: viaTable(fakeTable()),
  });
  await until(
    () => page.asked.some((p) => p.startsWith("https://")),
    "nothing is sent: no request was asked",
  );
  page.press("start");
  page.press("turn");
  page.press("knew");
  assert.ok(page.app.innerHTML.includes("tree"), "the next card, boom, is drawn at once");
  assert.ok(wordsIn(page.map).includes("huis"), "woordjes holds huis");
});

test("C10.20: an answer given before the 20 seconds asks for nothing, and at 20 seconds it is sent", async (t) => {
  const table = fakeTable();
  const send = viaTable(table);
  const calls = [];
  const supabase = (request, init) => {
    calls.push(request.url);
    if (calls.length > 1) return send(request, init);
    return abortedBy(init.signal);
  };
  const page = await open(t, { stored: { "woordjes-login": savedLogin(false) }, supabase });
  await until(() => calls.length === 1, "nothing is sent: no request was asked");
  assert.ok(page.timer.delays().includes(20000), "the answer has a 20 second timer");
  page.press("start");
  page.press("turn");
  page.press("knew");
  page.press("turn");
  page.press("knew");
  assert.equal(calls.length, 1, "no request is asked before the 20 seconds");
  page.timer.fire(20000);
  await until(
    () => table.row !== null && Object.keys(table.row.copy.words).length === 2,
    "nothing is sent: the row does not hold both words",
  );
  assert.deepEqual(page.timer.delays(), [], "the answer cleared its timer");
  page.press("today");
  await until(
    () => page.app.innerHTML.includes("Everything has been sent."),
    "nothing is sent: Today does not say it is all sent",
  );
});

test("C10.20: with no answer given and no connection, Today still says Not everything has been sent.", async (t) => {
  const calls = [];
  let signal;
  const supabase = (request, init) => {
    calls.push(request.url);
    if (calls.length > 1) return Promise.reject(new TypeError("no connection"));
    signal = init.signal;
    return abortedBy(init.signal);
  };
  const stored = { "woordjes-login": savedLogin(false), woordjes: progressWith("huis") };
  const page = await open(t, { stored, supabase });
  await until(() => calls.length === 1, "nothing is sent: no request was asked");
  page.timer.fire(20000);
  await until(() => signal.aborted, "nothing is sent: the request was not aborted");
  await settle();
  assert.deepEqual(page.timer.delays(), [], "the timer has run");
  await settle();
  assert.ok(
    page.app.innerHTML.includes("Not everything has been sent."),
    "Today says it is not sent",
  );
  assert.equal(
    JSON.parse(page.map.get("woordjes-login")).sent,
    false,
    "sent is false in the storage",
  );
});

test("C10.20: the same with an answer whose body never comes", async (t) => {
  const table = fakeTable();
  const send = viaTable(table);
  const calls = [];
  const supabase = (request, init) => {
    calls.push(request.url);
    if (calls.length > 1) return send(request, init);
    return Promise.resolve({ ok: true, status: 200, text: () => abortedBy(init.signal) });
  };
  const page = await open(t, { stored: { "woordjes-login": savedLogin(false) }, supabase });
  await until(() => calls.length === 1, "nothing is sent: no request was asked");
  page.press("start");
  page.press("turn");
  page.press("knew");
  page.press("turn");
  page.press("knew");
  page.timer.fire(20000);
  await until(
    () => table.row !== null && Object.keys(table.row.copy.words).length === 2,
    "nothing is sent: the row does not hold both words",
  );
  page.press("today");
  await until(
    () => page.app.innerHTML.includes("Everything has been sent."),
    "nothing is sent: Today does not say it is all sent",
  );
});
