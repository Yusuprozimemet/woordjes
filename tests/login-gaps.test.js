// The cases of the login that no test of Day 10 reached (H10.2, in the Notes of its spec): the line of
// Today for a copy the page cannot use, a storage that refuses new tokens, what the page forgets at
// Sign out, a sign-in while an older exchange is still out, and a storage that cannot remove the login.
// Each test puts what it needs in the storage and the table before it opens the page; every wait is a
// bounded until, never a fixed sleep.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  fakeClock,
  fakePage,
  fakeTimer,
  pressOn,
  savedLogin,
  settle,
  submitForm,
  until,
  viaTable,
} from "./fake-page.js";
import { fakeTable, kinds } from "./fake-table.js";
import { writeProgress } from "../app/progress.js";

const HOME = "https://woordjes.yusup.dev";
const LOGIN = "woordjes-login";
const SENT = "Everything has been sent.";
let opened = 0;

// The entry the page keeps for a word in a box.
function entry(box) {
  return {
    box,
    due: "2027-03-02",
    misses: 0,
    started: "2027-02-01",
    at: "2027-02-28T10:00:00.000Z",
  };
}

// The row the table holds: its revision and the words of its copy.
function rowOf(rev, words) {
  return { rev, copy: { version: 2, words } };
}

const PROGRESS = writeProgress({
  version: 2,
  words: { huis: entry(1) },
  pairs: {},
  settings: { newPerDay: 8, front: "English" },
});

// Opens the page at home, signed in with one word on the device, on a new import of main.js.
async function open(t, table, options = {}) {
  fakeClock(t);
  fakeTimer(t);
  const page = fakePage(t, {
    origin: HOME,
    stored: { woordjes: PROGRESS, [LOGIN]: savedLogin(true) },
    supabase: viaTable(table),
    ...options,
  });
  await import(`../app/main.js?login-gaps-${(opened += 1)}`);
  await until(() => page.app.innerHTML.includes("Signed in as"), "Today shows no one signed in");
  return { ...page, press: pressOn(page.app) };
}

// How many times the table was asked for its row.
function fetchesOf(table) {
  return kinds(table).filter((kind) => kind === "fetch").length;
}

test("H10.2: a copy saved by a newer version of the page is what Today says, and nothing is written over it", async (t) => {
  const table = fakeTable({ row: { rev: 4, copy: { version: 4, words: {} } } });
  const page = await open(t, table);
  await until(
    () => page.app.innerHTML.includes("The copy was saved by a newer version of the page."),
    "Today does not say that a newer version saved the copy",
  );
  assert.ok(!page.app.innerHTML.includes(SENT), "Today says that everything has been sent");
  assert.deepEqual(kinds(table), ["fetch"], "the page asked for more than the row");
});

test("H10.2: a copy that cannot be read is what Today says, and nothing is written over it", async (t) => {
  const table = fakeTable({ row: { rev: 4, copy: "not a copy" } });
  const page = await open(t, table);
  await until(
    () => page.app.innerHTML.includes("The copy cannot be read, so nothing is sent over it."),
    "Today does not say that the copy cannot be read",
  );
  assert.ok(!page.app.innerHTML.includes(SENT), "Today says that everything has been sent");
  assert.deepEqual(kinds(table), ["fetch"], "the page asked for more than the row");
});

test("H10.2: a storage that refuses the new tokens keeps the old login, and the words of the table still come in", async (t) => {
  const table = fakeTable({ access: "stale", row: rowOf(1, { boom: entry(3) }) });
  const page = await open(t, table, { refuse: [LOGIN] });
  await until(
    () => kinds(table).includes("nextWrite"),
    "the exchange does not write after refresh",
  );
  await settle();
  assert.ok(kinds(table).includes("refresh"), "the expired token was not refreshed");
  assert.equal(page.map.get(LOGIN), savedLogin(true), "the saved login changed");
  const words = Object.keys(JSON.parse(page.map.get("woordjes")).words).sort();
  assert.deepEqual(words, ["boom", "huis"], "the table's word did not come in");
  assert.ok(page.app.innerHTML.includes("Box 3: 1"), "Today does not count the table's word");
});

test("H10.2: after Sign out, a login another page puts back is used with a fetch first, not the row known before", async (t) => {
  const table = fakeTable({ row: rowOf(1, { huis: entry(1) }) });
  const page = await open(t, table);
  await until(() => page.app.innerHTML.includes(SENT), "the opening's exchange does not end sent");
  await settle();
  page.press("signOut");
  assert.ok(!page.map.has(LOGIN), "Sign out leaves the login in the storage");
  page.map.set(LOGIN, savedLogin(true));
  const before = kinds(table).length;
  page.press("start");
  page.press("turn");
  page.press("knew");
  await until(() => kinds(table).includes("nextWrite"), "the press sent nothing");
  assert.equal(kinds(table)[before], "fetch", "the press wrote on the row known before Sign out");
});

test("H10.2: a sign-in while an older login's exchange is still out does not wait for that exchange", async (t) => {
  let fetches = 0;
  const table = fakeTable({
    row: rowOf(1, { huis: entry(1) }),
    answer: (kind) => {
      if (kind !== "fetch") return undefined;
      fetches += 1;
      return fetches === 1 ? new Promise(() => {}) : undefined;
    },
  });
  const page = await open(t, table);
  await until(() => fetchesOf(table) === 1, "the opening does not fetch");
  page.map.delete(LOGIN); // another page signs out, and this one shows the form when it comes back
  page.comeBack();
  submitForm(page.app, { email: "me@example.com", password: "secret" });
  await until(() => fetchesOf(table) === 2, "the new login waits for the old exchange to end");
  await until(
    () => page.app.innerHTML.includes(SENT),
    "the new login's exchange does not end sent",
  );
});

test("H10.2: a storage that cannot remove the login leaves Today signed in after Sign out, a known limit", async (t) => {
  const table = fakeTable({ row: rowOf(1, { huis: entry(1) }) });
  const page = await open(t, table);
  await until(() => page.app.innerHTML.includes(SENT), "the opening's exchange does not end sent");
  await settle();
  globalThis.localStorage.removeItem = () => {
    throw new Error("refused");
  };
  assert.doesNotThrow(() => page.press("signOut"), "Sign out throws when the storage does");
  await until(() => kinds(table).includes("signOut"), "the table was not asked for a sign-out");
  assert.ok(page.map.has(LOGIN), "the login left a storage that cannot remove it");
  assert.ok(
    page.app.innerHTML.includes("Signed in as"),
    "Today does not show the login it still has",
  );
  assert.equal(page.map.get("woordjes"), PROGRESS, "the progress changed");
});
