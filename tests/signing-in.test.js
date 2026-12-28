// The sign-in form and Sign out on Today (the spec's Day 10, C10.14, C10.17 and C10.22): a sending of the
// form signs in and sends what the device holds, Sign out takes the login out of the storage at once, and
// an answer that comes after a sign-out or a second sign-in changes neither the storage nor Today. Each
// test puts what it needs in the storage and the table before it opens the page; every wait is a bounded
// until, never a fixed sleep.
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
import { backupOf, writeProgress } from "../app/progress.js";

const HOME = "https://woordjes.yusup.dev";
const FORM = 'data-to="signIn"';
const NO_FORM = "the page has no form: Today offers no signIn";
const WRONG = "The e-mail address or the password is not right.";
const TRY_LATER = "Signing in did not work. Try again later.";
const ENDED = "Your login has ended. Sign in again.";
const OFFER = "The owner of this site keeps a copy";
let opened = 0;

// The entry the page keeps for a word in a box, as the tests of the exchange keep it.
function entry(box, at = "2027-02-28T10:00:00.000Z") {
  return { box, due: "2027-03-02", misses: 0, started: "2027-02-01", at };
}

// The storage text of a progress holding the words, each with its entry.
function progressOf(words) {
  return writeProgress({
    version: 2,
    words,
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  });
}

// The row the table holds: its revision and the words of its copy.
function rowOf(rev, words) {
  return { rev, copy: { version: 2, words } };
}

const PROGRESS = progressOf({ huis: entry(1) });

// Opens the page at home on a new import of main.js, with the storage, the fake timer and the table in
// place. around wraps fetch before the import, so that a request of the opening can be held.
async function open(t, options, around = (fetch) => fetch) {
  fakeClock(t);
  fakeTimer(t);
  const page = fakePage(t, { origin: HOME, ...options });
  globalThis.fetch = around(globalThis.fetch);
  await import(`../app/main.js?signing-in-${(opened += 1)}`);
  return { ...page, press: pressOn(page.app) };
}

// The keys of the words the storage holds for the progress, sorted.
function wordsIn(map) {
  return map.has("woordjes") ? Object.keys(JSON.parse(map.get("woordjes")).words).sort() : [];
}

// What a refused sign-in leaves: the address in the field, no login, and the progress as it was.
function assertRefused(page, progressText) {
  assert.ok(
    page.app.innerHTML.includes('value="me@example.com"'),
    "the address is not kept in the field",
  );
  assert.ok(!page.map.has("woordjes-login"), "a refused sign-in stored a login");
  assert.equal(page.map.get("woordjes"), progressText, "the progress changed");
}

// What a sign-out leaves: the table was asked for one at scope local, Today shows the form, and the
// progress is as it was.
function assertSignedOut(page, table, progressText) {
  const outs = table.asked.filter((a) => a.kind === "signOut");
  assert.equal(outs.length, 1, "the table was not asked for a sign-out once");
  assert.ok(outs[0].request.url.includes("scope=local"), "the sign-out does not say scope=local");
  assert.ok(page.app.innerHTML.includes(FORM), "Today shows no form after Sign out");
  assert.equal(page.map.get("woordjes"), progressText, "the progress changed");
}

test("C10.14: sending the form signs in, sends the words of the device, and keeps four login fields", async (t) => {
  const table = fakeTable({ row: rowOf(1, { boom: entry(3) }) });
  const page = await open(t, { stored: { woordjes: PROGRESS }, supabase: viaTable(table) });
  await until(() => page.app.innerHTML.includes(FORM), NO_FORM);
  const event = submitForm(page.app, { email: "me@example.com", password: "secret" });
  assert.equal(event.prevented, 1, "the browser's own sending is not prevented");
  await until(
    () => page.app.innerHTML.includes("Everything has been sent."),
    "the sign-in did not send what the device holds",
  );
  assert.deepEqual(
    kinds(table).slice(0, 2),
    ["signIn", "fetch"],
    "the sign-in does not fetch first",
  );
  assert.deepEqual(wordsIn(page.map), ["boom", "huis"], "the storage does not hold both words");
  assert.deepEqual(
    Object.keys(table.row.copy.words).sort(),
    ["boom", "huis"],
    "the row lacks a word",
  );
  assert.ok(page.app.innerHTML.includes("Box 1: 1"), "Today does not count huis in Box 1");
  assert.ok(page.app.innerHTML.includes("Box 3: 1"), "Today does not count boom in Box 3");
  assert.ok(page.map.has("woordjes-login"), "no login is saved");
  const saved = JSON.parse(page.map.get("woordjes-login"));
  assert.deepEqual(
    Object.keys(saved).sort(),
    ["access", "email", "refresh", "sent"],
    "the login's fields",
  );
  assert.equal(saved.email, "me@example.com", "the login's address");
  assert.equal(saved.sent, true, "the login says its answers are not sent");
  assert.equal(saved.access, table.access, "the login's access is not the table's");
  assert.equal(saved.refresh, table.refresh, "the login's refresh is not the table's");
  const holdsPassword = [...page.map.values()].some((text) => text.includes("secret"));
  assert.ok(!holdsPassword, "the storage holds the password");
});

test("C10.14: a wrong password shows its message, keeps the address, stores no login and leaves the progress", async (t) => {
  const table = fakeTable({ row: rowOf(1, { boom: entry(3) }) });
  const page = await open(t, { stored: { woordjes: PROGRESS }, supabase: viaTable(table) });
  await until(() => page.app.innerHTML.includes(FORM), NO_FORM);
  submitForm(page.app, { email: "me@example.com", password: "wrong" });
  await until(() => page.app.innerHTML.includes(WRONG), `Today does not say: ${WRONG}`);
  assertRefused(page, PROGRESS);
});

test("C10.14: a storage that refuses the login leaves the page signed out with its message", async (t) => {
  const table = fakeTable({ row: rowOf(1, { boom: entry(3) }) });
  const page = await open(t, {
    stored: { woordjes: PROGRESS },
    supabase: viaTable(table),
    refuse: ["woordjes-login"],
  });
  await until(() => page.app.innerHTML.includes(FORM), NO_FORM);
  submitForm(page.app, { email: "me@example.com", password: "secret" });
  await until(() => page.app.innerHTML.includes(TRY_LATER), `Today does not say: ${TRY_LATER}`);
  assertRefused(page, PROGRESS);
  await settle();
  assert.deepEqual(kinds(table), ["signIn"], "a sign-in the storage refused asked the table more");
});

test("C10.14: a sign-in answered 500 shows its message, keeps the address, stores no login and leaves the progress", async (t) => {
  const table = fakeTable({
    answer: (kind) => (kind === "signIn" ? { status: 500, body: {} } : undefined),
  });
  const page = await open(t, { stored: { woordjes: PROGRESS }, supabase: viaTable(table) });
  await until(() => page.app.innerHTML.includes(FORM), NO_FORM);
  submitForm(page.app, { email: "me@example.com", password: "secret" });
  await until(() => page.app.innerHTML.includes(TRY_LATER), `Today does not say: ${TRY_LATER}`);
  assertRefused(page, PROGRESS);
});

test("C10.14: two sendings before the answer ask for one sign-in", async (t) => {
  let release;
  const held = new Promise((resolve) => {
    release = resolve;
  });
  const table = fakeTable({ answer: (kind) => (kind === "signIn" ? held : undefined) });
  const page = await open(t, { stored: { woordjes: PROGRESS }, supabase: viaTable(table) });
  await until(() => page.app.innerHTML.includes(FORM), NO_FORM);
  const first = submitForm(page.app, { email: "me@example.com", password: "secret" });
  const second = submitForm(page.app, { email: "me@example.com", password: "secret" });
  assert.equal(first.prevented, 1, "the first sending is not prevented");
  assert.equal(second.prevented, 1, "the second sending is not prevented");
  await settle();
  assert.equal(
    kinds(table).filter((k) => k === "signIn").length,
    1,
    "the sign-in is not asked once",
  );
  release();
  await settle();
});

test("C10.14: coming back to the page with text in a login field does not draw over it", async (t) => {
  const page = await open(t, { stored: { woordjes: PROGRESS } });
  await until(() => page.app.innerHTML.includes(FORM), NO_FORM);
  const fields = { email: { value: "me" }, password: { value: "" } };
  globalThis.document.querySelector = (sel) =>
    sel === '#app form[data-to="signIn"]' ? { elements: fields } : null;
  page.app.innerHTML = "kept";
  page.comeBack();
  await settle();
  assert.equal(page.app.innerHTML, "kept", "coming back drew over the field's text");
  fields.email.value = "";
  page.comeBack();
  assert.ok(
    page.app.innerHTML.includes(FORM),
    "with the field empty, coming back does not draw Today",
  );
});

test("C10.14: with no word on the device, the offer's arrival does not draw over a field with text", async (t) => {
  let release;
  const offerHeld = new Promise((resolve) => {
    release = resolve;
  });
  const offer = backupOf(JSON.parse(PROGRESS), "2027-02-28").text;
  let offers = 0;
  const page = await open(t, {}, (inner) => async (path, init) => {
    if (path !== "progress/progress.json") return inner(path, init);
    offers += 1;
    if (offers === 1) await offerHeld;
    return { ok: true, text: async () => offer };
  });
  await until(() => page.app.innerHTML.includes(FORM), NO_FORM);
  const fields = { email: { value: "me" }, password: { value: "" } };
  globalThis.document.querySelector = (sel) =>
    sel === '#app form[data-to="signIn"]' ? { elements: fields } : null;
  page.app.innerHTML = "kept";
  release();
  await settle();
  assert.equal(page.app.innerHTML, "kept", "the offer's arrival drew over the field's text");
  fields.email.value = "";
  await import(`../app/main.js?signing-in-${(opened += 1)}`);
  await until(
    () => page.app.innerHTML.includes(OFFER),
    "with the field empty, the offer is not drawn",
  );
});

test("C10.17: Sign out with no answer takes the login out, shows the form and leaves the progress", async (t) => {
  const table = fakeTable({
    row: rowOf(1, { huis: entry(1) }),
    answer: (kind) => (kind === "signOut" ? new Promise(() => {}) : undefined),
  });
  const page = await open(t, {
    stored: { woordjes: PROGRESS, "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => page.app.innerHTML.includes("Signed in as"),
    "Today does not show Signed in as",
  );
  page.press("signOut");
  assert.ok(
    !page.map.has("woordjes-login"),
    "there is no Sign out: pressing it leaves woordjes-login",
  );
  await settle();
  assertSignedOut(page, table, PROGRESS);
});

test("C10.17: Sign out that fails takes the login out, shows the form and leaves the progress", async (t) => {
  const table = fakeTable({
    row: rowOf(1, { huis: entry(1) }),
    answer: (kind) => (kind === "signOut" ? null : undefined),
  });
  const page = await open(t, {
    stored: { woordjes: PROGRESS, "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => page.app.innerHTML.includes("Signed in as"),
    "Today does not show Signed in as",
  );
  page.press("signOut");
  assert.ok(
    !page.map.has("woordjes-login"),
    "there is no Sign out: pressing it leaves woordjes-login",
  );
  await settle();
  assertSignedOut(page, table, PROGRESS);
});

test("C10.17: an ended login takes the login out, shows its message and the form, and asks for no sign-out", async (t) => {
  const table = fakeTable({ row: rowOf(1, { huis: entry(1) }) });
  const stale = JSON.stringify({
    email: "me@example.com",
    access: "stale-access",
    refresh: "stale-refresh",
    sent: true,
  });
  const page = await open(t, {
    stored: { woordjes: PROGRESS, "woordjes-login": stale },
    supabase: viaTable(table),
  });
  await until(
    () => !page.map.has("woordjes-login") && page.app.innerHTML.includes(ENDED),
    "no Sign out: an ended login leaves no form",
  );
  await settle();
  assert.ok(page.app.innerHTML.includes(FORM), "an ended login shows no form");
  assert.ok(!kinds(table).includes("signOut"), "an ended login asked for a sign-out");
  assert.equal(page.map.get("woordjes"), PROGRESS, "the progress changed");
});

test("C10.22: an answer to the opening's fetch that comes after Sign out changes neither the storage nor Today", async (t) => {
  let release;
  const held = new Promise((resolve) => {
    release = resolve;
  });
  const table = fakeTable({
    row: rowOf(1, { huis: entry(1) }),
    answer: (kind) => (kind === "fetch" ? held : undefined),
  });
  const page = await open(t, {
    stored: { woordjes: PROGRESS, "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => page.app.innerHTML.includes("Signed in as"),
    "Today does not show Signed in as",
  );
  await until(() => kinds(table).includes("fetch"), "the opening does not fetch");
  page.press("signOut");
  assert.ok(
    !page.map.has("woordjes-login"),
    "there is no Sign out: pressing it leaves woordjes-login",
  );
  const entries = [...page.map.entries()];
  const html = page.app.innerHTML;
  release({ status: 200, body: [rowOf(1, { boom: entry(1) })] });
  await settle();
  assert.deepEqual([...page.map.entries()], entries, "the storage changed after the answer");
  assert.equal(page.app.innerHTML, html, "Today changed after the answer");
  assert.deepEqual(
    kinds(table).filter((k) => k.endsWith("Write")),
    [],
    "the dropped exchange wrote to the row",
  );
});

test("C10.22: an answer to the opening's fetch that comes after a second sign-in changes neither the storage nor Today", async (t) => {
  let release;
  const held = new Promise((resolve) => {
    release = resolve;
  });
  let releaseSecond;
  const second = new Promise((resolve) => {
    releaseSecond = resolve;
  });
  let fetches = 0;
  const table = fakeTable({
    row: rowOf(1, { huis: entry(1) }),
    answer: (kind) => {
      if (kind !== "fetch") return undefined;
      fetches += 1;
      if (fetches === 1) return held;
      return fetches === 2 ? second : undefined;
    },
  });
  const page = await open(t, {
    stored: { woordjes: PROGRESS, "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => page.app.innerHTML.includes("Signed in as"),
    "Today does not show Signed in as",
  );
  await until(() => kinds(table).includes("fetch"), "the opening does not fetch");
  page.press("signOut");
  assert.ok(
    !page.map.has("woordjes-login"),
    "there is no Sign out: pressing it leaves woordjes-login",
  );
  submitForm(page.app, { email: "me@example.com", password: "secret" });
  await until(
    () => kinds(table).filter((k) => k === "fetch").length === 2,
    "the second sign-in's exchange does not fetch",
  );
  await settle();
  const entries = [...page.map.entries()];
  const html = page.app.innerHTML;
  release({ status: 200, body: [rowOf(1, { boom: entry(1) })] });
  await settle();
  assert.deepEqual([...page.map.entries()], entries, "the storage changed after the answer");
  assert.equal(page.app.innerHTML, html, "Today changed after the answer");
  assert.equal(fetches, 2, "the dropped exchange's end started another fetch");
  releaseSecond({ status: 200, body: [rowOf(1, { huis: entry(1) })] });
  await until(
    () => page.app.innerHTML.includes("Everything has been sent."),
    "the second login's exchange does not end sent",
  );
});

test("C10.22: after a press and a sign-out, a second sign-in fetches first and keeps every word", async (t) => {
  const table = fakeTable({
    row: rowOf(1, { huis: entry(1) }),
    answer: (kind, request, given) => {
      if (kind === "signIn") given.row = rowOf(2, { boom: entry(3) });
      return undefined;
    },
  });
  const page = await open(t, {
    stored: { woordjes: PROGRESS, "woordjes-login": savedLogin(true) },
    supabase: viaTable(table),
  });
  await until(
    () => page.app.innerHTML.includes("Signed in as"),
    "Today does not show Signed in as",
  );
  await until(() => page.app.innerHTML.includes('data-to="start"'), "nothing is shown to press");
  page.press("start");
  page.press("turn");
  page.press("knew");
  await until(() => kinds(table).includes("nextWrite"), "the press did not send its answer");
  await until(() => page.app.innerHTML.includes('data-to="today"'), "the session does not end");
  page.press("today");
  await until(() => page.app.innerHTML.includes('data-to="signOut"'), "Today offers no Sign out");
  page.press("signOut");
  assert.ok(
    !page.map.has("woordjes-login"),
    "there is no Sign out: pressing it leaves woordjes-login",
  );
  const before = kinds(table).length;
  submitForm(page.app, { email: "me@example.com", password: "secret" });
  await settle();
  const after = kinds(table).slice(before);
  assert.ok(after.length >= 2, "the second sign-in asks for nothing after it");
  assert.equal(after[0], "signIn", "the second sign-in is not the first request after the form");
  assert.equal(after[1], "fetch", "the second sign-in does not fetch before it writes");
  assert.ok(table.row !== null, "the row is gone");
  const held = Object.keys(table.row.copy.words);
  assert.ok(held.includes("boom"), "the row lost the second account's word");
  assert.ok(
    wordsIn(page.map).every((dutch) => held.includes(dutch)),
    "the row lacks a word of the device",
  );
});
