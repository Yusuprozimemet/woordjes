// Today with the offer of the committed progress, the download of what is saved and the restart
// (the spec's C08.17 to C08.19, and C10.13). Each test loads its modules inside itself, so that a missing
// function fails by an assertion and not by an import error (as tests/offer.test.js does).
import assert from "node:assert/strict";
import { test } from "node:test";

const DAY = "2027-01-10";
const NOT_SAVED = "Not saved. The phone refused to store it.";
const CANNOT_READ = "The saved progress cannot be read.";
const NEWER_PROBLEM = "This progress was saved by a newer version of the page.";
const NEWER_TEXT = "Close the page and open it again to get the newer version.";
const TEXT1 = "The owner of this site keeps a copy of their own progress here: ";
const TEXT2 =
  "Load it only if you are the owner. If you are a visitor, leave it: your own progress is kept on your phone.";
const LOAD = 'data-to="loadOffer">I am the owner: load this progress</button>';
const WARNING =
  "Loading a copy or starting again removes what is saved on this phone. Download it first if you want to keep it.";
const BUTTON = /<button[^>]*data-to="saveBackup"[^>]*>Download my progress<\/button>/;

function word(dutch, english) {
  return { dutch, english, example: "", category: "Noun", topic: "Wonen", grammar: "", notes: "" };
}

const data = {
  words: [word("huis", "house"), word("boot", "boat")],
  groups: [{ name: "Wonen", words: ["huis", "boot"] }],
  links: [],
};

function blank(front = "English") {
  return { version: 1, words: {}, pairs: {}, settings: { newPerDay: 8, front } };
}

function held() {
  return {
    ...blank(),
    words: { huis: { box: 2, due: "2027-01-11", misses: 0, started: "2027-01-01" } },
  };
}

const entry = { box: 1, due: "2027-01-11", misses: 0, started: "2027-01-02" };
const two = {
  saved: "2027-01-02",
  progress: { ...held(), words: { huis: entry, boot: entry } },
};
const one = { saved: "2027-01-02", progress: held() };

function todayState(progress, more = {}) {
  return { screen: "today", topic: "", message: "", progress, ...more };
}

function fakeSave(answer) {
  const calls = [];
  const save = (p) => {
    calls.push(p);
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { save, calls };
}

// Each mark, in order, must be found in the text, and each must come after the one before it.
function inOrder(html, marks) {
  const found = marks.map(([label, text]) => [label, html.indexOf(text)]);
  for (const [label, at] of found) assert.ok(at !== -1, `no ${label}`);
  for (let k = 1; k < found.length; k++) {
    assert.ok(found[k][1] > found[k - 1][1], `${found[k][0]} is not after ${found[k - 1][0]}`);
  }
}

test("C08.17: with an offer and no words Today shows the offer before Start repeating; with a word or no offer it does not", async () => {
  const { todayView } = await import("../app/views.js");
  assert.equal(typeof todayView, "function", "no todayView");
  const html = todayView(todayState(blank()), { ...data, offer: two }, DAY);
  assert.ok(html.includes(TEXT1), "no offer is shown");
  assert.ok(
    html.includes(`${TEXT1}2 words, saved 2027-01-02.`),
    "the offer does not say its two words and its saved day",
  );
  inOrder(html, [
    ["the first text", TEXT1],
    ["the second text", TEXT2],
    ["the load button", LOAD],
    ["Start repeating", 'data-to="start"'],
  ]);

  const withOne = todayView(todayState(blank()), { ...data, offer: one }, DAY);
  assert.ok(
    withOne.includes(`${TEXT1}1 word, saved 2027-01-02.`),
    "the offer of one word does not say so",
  );

  const dutch = todayView(todayState(blank("Dutch")), { ...data, offer: two }, DAY);
  assert.ok(
    dutch.includes(TEXT1) && dutch.includes(LOAD),
    "no offer with a setting saved and no word",
  );

  const cases = [
    ["with a word, the offer is on Today", todayState(held()), { ...data, offer: two }],
    ["with no offer, the offer is on Today", todayState(blank()), { ...data }],
    ["with a null offer, the offer is on Today", todayState(blank()), { ...data, offer: null }],
  ];
  for (const [label, state, more] of cases) {
    const page = todayView(state, more, DAY);
    assert.ok(!page.includes(TEXT1), `${label}: the first text`);
    assert.ok(!page.includes(TEXT2), `${label}: the second text`);
    assert.ok(!page.includes('data-to="loadOffer"'), `${label}: the load button`);
  }
});

test("C12.24: Today says the progress is only on this phone only without a login, and has Download my progress whenever a word is started or a note written", async () => {
  const { todayView } = await import("../app/views.js");
  const { firstState } = await import("../app/progress.js");
  const NOTE = {
    id: "2027-01-10T09:00:00.000Z-a",
    word: "huis",
    text: "het huis",
    at: "2027-01-10T09:00:00.000Z",
  };
  const MARKER = {
    id: "2027-01-10T09:00:00.000Z-b",
    word: "huis",
    at: "2027-01-10T09:00:00.000Z",
    deleted: true,
  };
  for (const [label, notes] of [
    ["a note", [NOTE]],
    ["a marker alone", [MARKER]],
  ]) {
    const p = { ...blank(), version: 3, notes };
    for (const login of [undefined, null]) {
      const more = login === undefined ? data : { ...data, login };
      const page = todayView(todayState(p), more, DAY);
      assert.ok(
        page.includes("Your progress is only on this phone."),
        `with ${label} and no word Today has no sentence`,
      );
      assert.ok(BUTTON.test(page), `with ${label} and no word Today has no Download my progress`);
    }
  }
  const withOffer = { ...data, offer: two };
  const html = todayView(todayState(held()), data, DAY);
  assert.ok(
    html.includes("Your progress is only on this phone."),
    "with a word Today has neither: no Your progress is only on this phone.",
  );
  assert.ok(BUTTON.test(html), "with a word Today has no Download my progress button");

  const neither = [
    ["with no word", todayState(blank())],
    ["with an unreadable progress", firstState("not json")],
    ["with a newer progress", firstState('{"version":4}')],
    ["with no word and no note", todayState({ ...blank(), version: 3, notes: [] })],
  ];
  for (const [label, state] of neither) {
    const page = todayView(state, withOffer, DAY);
    assert.ok(!page.includes("Your progress is only on this phone."), `${label} has the sentence`);
    assert.ok(!BUTTON.test(page), `${label} has Download my progress`);
  }

  const SENTENCE = "Your progress is only on this phone.";
  const IN = { state: "in", email: "a@x.nl", line: "Everything has been sent." };
  const OUT = { state: "out", email: "a@x.nl", message: null };
  const nulled = todayView(todayState(held()), { ...data, login: null }, DAY);
  assert.ok(nulled.includes(SENTENCE), "with a word and login null Today has no sentence");
  assert.ok(BUTTON.test(nulled), "with a word and login null Today has no Download my progress");

  const signedIn = todayView(todayState(held()), { ...data, login: IN }, DAY);
  assert.ok(BUTTON.test(signedIn), "with a word and in Today has no Download my progress");
  assert.ok(
    !signedIn.includes(SENTENCE),
    "with in Today still says Your progress is only on this phone.",
  );

  const signedOut = todayView(todayState(held()), { ...data, login: OUT }, DAY);
  assert.ok(BUTTON.test(signedOut), "with a word and out Today has no Download my progress");
  assert.ok(
    !signedOut.includes(SENTENCE),
    "with out Today still says Your progress is only on this phone.",
  );
  const signIn = signedOut.indexOf('data-to="signIn"');
  assert.notEqual(signIn, -1, "with out Today has no sign-in form");
  assert.ok(
    signedOut.indexOf('data-to="saveBackup"') > signIn,
    "the download is not after the sign-in form",
  );
  const signOut = signedIn.indexOf('data-to="signOut"');
  assert.notEqual(signOut, -1, "with in Today has no Sign out button");
  assert.ok(
    signedIn.indexOf('data-to="saveBackup"') > signOut,
    "the download is not after Sign out",
  );

  for (const [label, state] of [
    ["with no word and out", todayState(blank())],
    ["with no word and in", todayState(blank())],
    ["with an unreadable progress and out", firstState("not json")],
    ["with an unreadable progress and in", firstState("not json")],
    ["with a newer progress and out", firstState('{"version":4}')],
    ["with a newer progress and in", firstState('{"version":4}')],
  ]) {
    const login = label.endsWith("out") ? OUT : IN;
    const page = todayView(state, { ...data, login }, DAY);
    assert.ok(!page.includes(SENTENCE), `${label} has the sentence`);
    assert.ok(!BUTTON.test(page), `${label} has Download my progress`);
  }
});

test("C08.19: Today with either problem shows the sentence, the message and its row, the warning first; restart starts again only over unreadable progress", async () => {
  const { todayView } = await import("../app/views.js");
  const { act } = await import("../app/schedule.js");
  const { firstState, readProgress } = await import("../app/progress.js");
  const withOffer = { ...data, offer: two };
  const CANNOT = { ...firstState("not json"), message: NOT_SAVED };
  const NEWER = { ...firstState('{"version":4}'), message: NOT_SAVED };

  const quiet = todayView(firstState("not json"), withOffer, DAY);
  assert.ok(!quiet.includes('class="message"'), "the unreadable Today draws an empty message");
  const cannot = todayView(CANNOT, withOffer, DAY);
  assert.ok(
    cannot.includes('data-to="saveUnreadable">Download what is saved</button>'),
    "Today shows the sentence alone: no Download what is saved",
  );
  inOrder(cannot, [
    ["the sentence", CANNOT_READ],
    ["the message", NOT_SAVED],
    ["the download", 'data-to="saveUnreadable">Download what is saved'],
    ["the warning", WARNING],
    ["the first offer text", TEXT1],
    ["the load button", LOAD],
    ["the restart button", 'data-to="restart">Remove it and start again</button>'],
  ]);
  assert.ok(!cannot.includes('data-to="start"'), "the unreadable Today has Start repeating");

  const without = todayView(CANNOT, data, DAY);
  assert.ok(
    !without.includes('data-to="loadOffer"'),
    "the unreadable Today with no offer has the load button",
  );
  assert.ok(without.includes(WARNING), "the unreadable Today with no offer has no warning");
  inOrder(without, [
    ["the warning", WARNING],
    ["the restart button", 'data-to="restart">Remove it and start again</button>'],
  ]);

  const newer = todayView(NEWER, withOffer, DAY);
  inOrder(newer, [
    ["the sentence", NEWER_PROBLEM],
    ["the message", NOT_SAVED],
    ["the newer text", NEWER_TEXT],
    ["the download", 'data-to="saveUnreadable">Download what is saved'],
  ]);
  for (const gone of ['data-to="restart"', 'data-to="loadOffer"', TEXT1, 'data-to="start"']) {
    assert.ok(!newer.includes(gone), `the newer version's Today has ${gone}`);
  }

  const restart = {
    screen: "today",
    topic: "",
    message: "",
    progress: readProgress(null).progress,
  };
  const ok = fakeSave(true);
  const result = act(firstState("not json"), { to: "restart" }, data, DAY, ok.save);
  assert.deepEqual(result, restart, "restart does not open Today on a new progress");
  assert.equal(ok.calls.length, 1, "restart did not save once");
  assert.deepEqual(ok.calls[0], restart.progress, "restart saved another progress");

  for (const [label, answer] of [
    ["a save that answers false", false],
    ["a save that throws", new Error("blocked")],
  ]) {
    const refused = fakeSave(answer);
    const state = act(firstState("not json"), { to: "restart" }, data, DAY, refused.save);
    assert.deepEqual(
      state,
      { ...firstState("not json"), message: NOT_SAVED },
      `${label} changed the state`,
    );
    assert.equal(refused.calls.length, 1, `${label} was not tried once`);
  }

  for (const [label, state] of [
    ["the newer version", firstState('{"version":4}')],
    ["progress with no problem", todayState(blank())],
    ["Maps with unreadable progress", { screen: "maps", progress: null, problem: CANNOT_READ }],
  ]) {
    const same = fakeSave(true);
    const kept = act(state, { to: "restart" }, data, DAY, same.save);
    assert.equal(kept, state, `restart changed ${label}`);
    assert.equal(same.calls.length, 0, `restart saved over ${label}`);
  }
});
