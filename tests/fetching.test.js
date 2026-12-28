// The page fetches the account's row of a saved login (the spec's Day 10, C10.16 and C10.18) and
// refreshes its tokens when the table answers 401 (C10.21): a fetch on opening and on coming back,
// never over another address, and a press made while a refresh is out keeps the new tokens. Each
// test puts the login in the storage before it opens the page; every wait is a bounded until.
import assert from "node:assert/strict";
import { test } from "node:test";
import { writeProgress } from "../app/progress.js";
import {
  drawn,
  fakeClock,
  fakePage,
  fakeTimer,
  LOGIN_OF,
  pressOn,
  savedLogin,
  settle,
  until,
  viaTable,
} from "./fake-page.js";
import { fakeTable, kinds } from "./fake-table.js";

const HOME = "https://woordjes.yusup.dev";
let opened = 0;

// A word of the table's copy: its box, the day it is due, its misses, its start and its moment.
function entry(box, at = "2027-02-28T10:00:00.000Z") {
  return { box, due: "2027-03-02", misses: 0, started: "2027-02-01", at };
}

// The row the table holds: its revision and the words of its copy.
function rowOf(rev, words) {
  return { rev, copy: { version: 2, words } };
}

// Opens the page at origin on a new import of main.js, with the storage and the fake timer in place.
async function open(t, options, origin = HOME) {
  fakeClock(t);
  fakeTimer(t);
  const page = fakePage(t, { origin, ...options });
  await import(`../app/main.js?fetching-${(opened += 1)}`);
  return { ...page, press: pressOn(page.app) };
}

// The keys of the words the storage holds for the progress.
function wordsIn(map) {
  return map.has("woordjes") ? Object.keys(JSON.parse(map.get("woordjes")).words) : [];
}

test("C10.16: opening and coming back each fetch the row, and a word from another device is in the storage and in Today's boxes", async (t) => {
  const table = fakeTable({ row: rowOf(1, { boom: entry(3) }) });
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => wordsIn(page.map).includes("boom"),
    "nothing is fetched: the storage does not hold boom",
  );
  await until(
    () => page.app.innerHTML.includes("Box 3: 1"),
    "nothing is fetched: Today does not show Box 3: 1",
  );

  table.row = rowOf(2, { boom: entry(3), huis: entry(2) });
  page.comeBack();
  await until(
    () => wordsIn(page.map).includes("huis"),
    "nothing is fetched: the storage does not hold huis",
  );
  await until(
    () => page.app.innerHTML.includes("Box 2: 1"),
    "nothing is fetched: Today does not show Box 2: 1",
  );
  assert.deepEqual(kinds(table), ["fetch", "fetch"], "the row was fetched twice");
});

test("C10.16: coming back on a card leaves the page's text as it was, and the answer after it keeps the word that came in", async (t) => {
  const table = fakeTable();
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(() => kinds(table).includes("fetch"), "nothing is fetched: no fetch was asked");
  await drawn(page.app, 'data-to="start"', "Today");
  page.press("start");
  assert.ok(page.app.innerHTML.includes("house"), "the card shows huis, as house");

  table.row = rowOf(1, { boom: entry(3) });
  const before = page.app.innerHTML;
  page.comeBack();
  await until(
    () => wordsIn(page.map).includes("boom"),
    "nothing is fetched: the storage does not hold boom",
  );
  assert.equal(page.app.innerHTML, before, "the card's text is as it was");

  page.press("turn");
  page.press("knew");
  const saved = JSON.parse(page.map.get("woordjes")).words;
  assert.ok(saved.huis !== undefined, "huis is saved");
  assert.equal(saved.boom.box, 3, "the word that came in keeps its box");
});

test("C10.16: coming back while a write is out is followed by a fetch when it is done", async (t) => {
  let released = false;
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  const table = fakeTable({
    answer: async (kind) => {
      if (kind === "firstWrite" && !released) await gate;
      return undefined;
    },
  });
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(() => kinds(table).includes("fetch"), "nothing is fetched: no fetch was asked");
  await drawn(page.app, 'data-to="start"', "Today");
  page.press("start");
  page.press("turn");
  page.press("knew");
  await until(
    () => kinds(table).includes("firstWrite"),
    "nothing is fetched: no write was asked for",
  );
  page.comeBack();
  await settle();
  assert.deepEqual(
    kinds(table),
    ["fetch", "fetch", "firstWrite"],
    "no fetch is asked while a write is out",
  );
  released = true;
  release();
  await until(
    () => kinds(table).length === 4,
    "nothing is fetched: no fetch was asked after the write",
  );
  assert.deepEqual(kinds(table), ["fetch", "fetch", "firstWrite", "fetch"]);
});

test("C10.18: a saved login is used at https://woordjes.yusup.dev alone", async (t) => {
  fakeClock(t);
  const stored = savedLogin(true);
  const table = fakeTable();
  const home = fakePage(t, {
    origin: HOME,
    stored: { "woordjes-login": stored },
    supabase: viaTable(table),
  });
  await import("../app/main.js?login-home");
  await until(
    () => home.app.innerHTML.includes("Signed in as"),
    "Signed in as is nowhere: Today shows no login",
  );
  await until(
    () => home.asked.some((p) => p.startsWith("https://")),
    "nothing is fetched: no request was asked",
  );

  const origins = [
    ["https://yusuprozimemet.github.io", "login-github"],
    [undefined, "login-none"],
  ];
  for (const [origin, query] of origins) {
    const calls = [];
    const page = fakePage(t, {
      origin,
      stored: { "woordjes-login": stored },
      supabase: (request) => {
        calls.push(request.url);
        return Promise.reject(new TypeError("no connection"));
      },
    });
    await import(`../app/main.js?${query}`);
    await until(() => page.asked.includes("progress/progress.json"), "the offer was not fetched");
    assert.deepEqual(
      [...page.asked].sort(),
      ["progress/progress.json", "words/groups.csv", "words/links.csv", "words/words.csv"],
      "asked for the four files and nothing else",
    );
    assert.equal(calls.length, 0, "no request went to Supabase");
    assert.ok(!page.app.innerHTML.includes("<form"), "Today has no sign-in form");
    assert.ok(!page.app.innerHTML.includes("Signed in as"), "Today shows no login");
    assert.equal(page.map.get("woordjes-login"), stored, "the stored login is the same");
  }
});

test("C10.21: a press while a refresh is out leaves the new tokens and sent false, and the next exchange uses them", async (t) => {
  let released = false;
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  let record;
  const table = fakeTable({
    access: "stale",
    answer: async (kind, request) => {
      if (kind === "refresh" && !released) await gate;
      if (record === undefined && request.headers.Authorization === "Bearer access-2") {
        record = JSON.parse(page.map.get("woordjes-login"));
      }
      return undefined;
    },
  });
  let page;
  page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => kinds(table).includes("refresh"),
    "main.js refreshes nothing: no request was asked",
  );
  page.press("start");
  page.press("turn");
  page.press("knew");
  released = true;
  release();
  await until(
    () => table.row !== null && table.row.copy.words.huis !== undefined,
    "main.js refreshes nothing: the row does not hold huis",
  );
  assert.deepEqual(record, { ...LOGIN_OF, access: "access-2", refresh: "refresh-2", sent: false });
  assert.deepEqual(kinds(table), ["fetch", "refresh", "fetch", "fetch", "firstWrite"]);
  const after = table.asked.slice(kinds(table).indexOf("refresh") + 1);
  assert.ok(
    after.every((a) => a.request.headers.Authorization === "Bearer access-2"),
    "every request after the refresh has the new access token",
  );
});

test("C10.21: with the login taken out by another page while an exchange is out, nothing puts it back", async (t) => {
  let released = false;
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  const table = fakeTable({
    access: "stale",
    answer: async (kind) => {
      if (kind === "refresh" && !released) await gate;
      return undefined;
    },
  });
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => kinds(table).includes("refresh"),
    "main.js refreshes nothing: no request was asked",
  );
  page.map.delete("woordjes-login");
  released = true;
  release();
  await until(
    () => table.asked.some((a) => a.request.headers.Authorization === "Bearer access-2"),
    "main.js refreshes nothing: no request with the new token was asked",
  );
  await settle();
  assert.ok(!page.map.has("woordjes-login"), "no login is stored");
});

test("C10.21: with another refresh token put there meanwhile, an ended leaves it, and an answer that waited is sent with it", async (t) => {
  let released = false;
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  const table = fakeTable({
    access: "stale",
    answer: async (kind) => {
      if (kind === "refresh" && !released) await gate;
      return undefined;
    },
  });
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => kinds(table).includes("refresh"),
    "main.js refreshes nothing: no request was asked",
  );
  page.map.set(
    "woordjes-login",
    JSON.stringify({ ...LOGIN_OF, access: "access-7", refresh: "refresh-7", sent: false }),
  );
  table.access = "access-7";
  table.refresh = "refresh-7";
  page.press("start");
  page.press("turn");
  page.press("knew");
  released = true;
  release();
  await until(
    () => table.row !== null && table.row.copy.words.huis !== undefined,
    "main.js refreshes nothing: the row does not hold huis",
  );
  assert.equal(
    JSON.parse(page.map.get("woordjes-login")).refresh,
    "refresh-7",
    "the stored refresh is kept",
  );
  const writes = table.asked.filter((a) => a.kind === "firstWrite");
  assert.equal(writes.length, 1, "one write was asked");
  assert.equal(
    writes[0].request.headers.Authorization,
    "Bearer access-7",
    "the write had the new access",
  );
});

test("C10.21: with a new word saved by another page while an exchange is out that also brings a word in, sent stays false", async (t) => {
  let released = false;
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  const table = fakeTable({
    row: rowOf(1, { boom: entry(3) }),
    answer: async (kind) => {
      if (kind === "fetch" && !released) await gate;
      return undefined;
    },
  });
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(false) },
    supabase: viaTable(table),
  });
  await until(
    () => kinds(table).includes("fetch"),
    "main.js refreshes nothing: no request was asked",
  );
  const huis = { huis: entry(1) };
  page.map.set(
    "woordjes",
    writeProgress({
      version: 2,
      words: huis,
      pairs: {},
      settings: { newPerDay: 8, front: "English" },
    }),
  );
  released = true;
  release();
  await until(
    () => wordsIn(page.map).includes("boom"),
    "main.js refreshes nothing: the storage does not hold boom",
  );
  assert.equal(JSON.parse(page.map.get("woordjes-login")).sent, false, "sent stays false");
});

test("C10.21: with another refresh token put there while a refresh is out that then succeeds, the exchange keeps nothing and the next one uses it", async (t) => {
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  const table = fakeTable({
    access: "stale",
    answer: async (kind) => {
      if (kind !== "refresh") return undefined;
      await gate;
      return { status: 200, body: { access_token: "access-2", refresh_token: "refresh-2" } };
    },
  });
  const page = await open(t, {
    stored: { "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => kinds(table).includes("refresh"),
    "main.js refreshes nothing: no request was asked",
  );
  page.map.set(
    "woordjes-login",
    JSON.stringify({ ...LOGIN_OF, access: "access-7", refresh: "refresh-7", sent: false }),
  );
  table.access = "access-7";
  table.refresh = "refresh-7";
  await until(
    () => page.app.innerHTML.includes('data-to="start"'),
    "main.js refreshes nothing: Today is not drawn",
  );
  page.press("start");
  page.press("turn");
  page.press("knew");
  release();
  await until(
    () => table.row !== null && table.row.copy.words.huis !== undefined,
    "main.js refreshes nothing: the row does not hold huis",
  );
  await settle();
  const stored = JSON.parse(page.map.get("woordjes-login"));
  assert.equal(stored.refresh, "refresh-7", "the stored refresh is the one put there");
  assert.equal(stored.access, "access-7", "the stored access is the one put there");
  const bearers = table.asked
    .map((a) => a.request.headers?.Authorization)
    .filter((h) => h === "Bearer access-7");
  assert.ok(bearers.length > 0, "a request after the release has Bearer access-7");
  const writes = table.asked.filter((a) => a.kind === "firstWrite");
  assert.equal(writes.length, 1, "one write was asked");
  assert.equal(
    writes[0].request.headers.Authorization,
    "Bearer access-7",
    "the write used access-7",
  );
});
