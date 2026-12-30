// What the page opens on and what it shows on each tab (the spec's C04.13, C08.21 and C05.14): the
// sentence for a saved text that cannot be used, the three tabs and the screen each names, and the
// first state read from the saved text. Each test loads the module
// inside itself, so that on a tree without a function the test fails by an assertion and not by an
// import error.
import assert from "node:assert/strict";
import { test } from "node:test";
import { act } from "../app/schedule.js";
import { writeProgress } from "../app/progress.js";

async function loadViews(name) {
  let mod;
  try {
    mod = await import("../app/views.js");
  } catch (error) {
    assert.fail(`app/views.js cannot be loaded: ${error.code ?? error.name}`);
  }
  assert.equal(typeof mod[name], "function", `no ${name}`);
  return mod;
}

async function loadProgress(name) {
  let mod;
  try {
    mod = await import("../app/progress.js");
  } catch (error) {
    assert.fail(`app/progress.js cannot be loaded: ${error.code ?? error.name}`);
  }
  assert.equal(typeof mod[name], "function", `no ${name}`);
  return mod;
}

const word = (dutch, english) => ({
  dutch,
  english,
  example: "",
  category: "Noun",
  topic: "Werk",
  grammar: "",
  notes: "",
  learned: "",
});

const data = {
  words: [word("de kat", "the cat"), word("de hond", "the dog"), word("het huis", "the house")],
  groups: [{ name: "Dieren", words: ["de kat", "de hond"] }],
  links: [],
};

const day = "2027-01-10";

const counts = { knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 };

function recorder() {
  const calls = [];
  return {
    calls,
    save(progress) {
      calls.push(progress);
      return true;
    },
  };
}

const progressWith = (newPerDay) => ({
  version: 1,
  words: {},
  pairs: {},
  settings: { newPerDay, front: "English" },
});

// The tab buttons of the page, each as its whole tag and text.
function tabs(html) {
  return html.match(/<button class="tab"[^>]*>[^<]*<\/button>/g) ?? [];
}

// The names of the tabs that carry aria-current="page".
function currentTabs(html) {
  return tabs(html)
    .filter((tab) => tab.includes('aria-current="page"'))
    .map((tab) => tab.replace(/^.*>([^<]*)<\/button>$/, "$1"));
}

// The target of the tab with this name, or null when the page has no such tab.
function tabTo(html, label) {
  const match = html.match(
    new RegExp(`<button class="tab" data-to="(\\w+)"[^>]*>${label}</button>`),
  );
  return match === null ? null : match[1];
}

test("C04.13: a saved text that cannot be used shows its sentence, and no Start", async () => {
  const views = await loadViews("pageView");
  const progress = await loadProgress("firstState");
  for (const text of ["not json", '{"version":4}']) {
    const s = progress.firstState(text);
    const html = views.pageView(s, data, day);
    assert.ok(
      html.includes(s.problem),
      `on the Practise screen for ${text} the sentence is not shown`,
    );
    assert.ok(!html.includes('data-to="start"'), `for ${text} the page offers Start`);
    assert.equal(tabTo(html, "Maps"), "maps", `for ${text} the Maps tab does not go to maps`);
    const recorded = recorder();
    const next = act(s, { to: "maps" }, data, day, recorded.save);
    assert.deepEqual(
      next,
      { screen: "maps", progress: null, problem: s.problem },
      `for ${text} Maps does not keep the problem`,
    );
    assert.equal(recorded.calls.length, 0, `for ${text} a press on Maps saved the progress`);
  }
});

test("C08.21: the tabs are Today, Maps and Words, and the page ends with the screen's own view", async () => {
  const views = await loadViews("pageView");
  const p = progressWith(8);
  const labels = (html) => tabs(html).map((tab) => tab.replace(/^.*>([^<]*)<\/button>$/, "$1"));
  const maps = { screen: "maps", progress: p };
  const words = { screen: "words", search: "", progress: p };
  const html = views.pageView(maps, data, day);
  assert.deepEqual(
    labels(html),
    ["Today", "Maps", "Words"],
    "the tabs are not Today, Maps and Words",
  );
  assert.equal(tabTo(html, "Today"), "today", "the Today tab does not go to today");
  assert.equal(tabTo(html, "Maps"), "maps", "the Maps tab does not go to maps");
  assert.equal(tabTo(html, "Words"), "words", "the Words tab does not go to words");

  const openTab = [
    [
      "Today",
      [
        { screen: "today", topic: "", message: "", progress: p },
        { screen: "done", of: 2, counts, progress: p },
      ],
    ],
    [
      "Maps",
      [
        maps,
        { screen: "group", name: "Dieren", progress: p },
        { screen: "word", dutch: "de kat", progress: p },
      ],
    ],
    ["Words", [words]],
  ];
  for (const [label, screens] of openTab) {
    for (const s of screens) {
      const page = views.pageView(s, data, day);
      assert.equal(tabs(page).length, 3, `on ${s.screen} the page does not show three tabs`);
      assert.deepEqual(
        currentTabs(page),
        [label],
        `on ${s.screen} aria-current is not on ${label} alone`,
      );
    }
  }

  const card = {
    screen: "card",
    cards: ["de kat", "de hond"],
    at: 0,
    side: "front",
    message: "",
    counts,
    progress: p,
  };
  assert.equal(
    views.pageView(card, data, day),
    views.cardView(card, data),
    "the card screen is not the card alone",
  );
  for (const s of [card]) {
    const page = views.pageView(s, data, day);
    assert.equal(tabs(page).length, 0, `on ${s.screen} the page shows tabs`);
    assert.ok(!page.includes("aria-current"), `on ${s.screen} aria-current is shown`);
  }

  const today = { screen: "today", topic: "", message: "", progress: p };
  const done = { screen: "done", of: 2, counts, progress: p };
  assert.equal(typeof views.wordsView, "function", "no wordsView re-exported from views.js");
  assert.ok(
    !views.pageView(words, data, day).endsWith(views.mapsView(data)),
    "on words the page ends with the maps view",
  );
  for (const [s, body] of [
    [today, views.todayView(today, data, day)],
    [done, views.doneView({ of: 2, counts })],
    [maps, views.mapsView(data)],
    [words, views.wordsView(words, data, day)],
    [{ screen: "group", name: "Dieren", progress: p }, views.groupView("Dieren", data)],
    [
      { screen: "word", dutch: "de kat", progress: p },
      views.wordView("de kat", data, { screen: "word", dutch: "de kat", progress: p }),
    ],
  ]) {
    assert.ok(
      views.pageView(s, data, day).endsWith(body),
      `on ${s.screen} the page does not end with that screen's view`,
    );
  }

  const due = {
    ...progressWith(0),
    words: { "de kat": { box: 2, due: day, misses: 0, started: "2027-01-01" } },
  };
  const dueToday = { screen: "today", topic: "", message: "", progress: due };
  assert.ok(
    views.pageView(dueToday, data, day).includes('<p class="due">1 word to repeat</p>'),
    "the Today screen does not count the word due on that day",
  );
  assert.ok(
    views.pageView(dueToday, data, "2027-01-09").includes('<p class="due">0 words to repeat</p>'),
    "the Today screen counts a word the day before it is due",
  );

  const wordsDue = { screen: "words", search: "", progress: due };
  for (const d of [day, "2027-01-09"]) {
    assert.ok(
      views.pageView(wordsDue, data, d).endsWith(views.wordsView(wordsDue, data, d)),
      `on words the page does not pass the day ${d}`,
    );
  }
  assert.ok(
    views.pageView(wordsDue, data, day) !== views.pageView(wordsDue, data, "2027-01-09"),
    "the Words screen is the same on two days",
  );

  const progress = await loadProgress("firstState");
  const opened = progress.firstState(null);
  assert.deepEqual(
    currentTabs(views.pageView(opened, data, day)),
    ["Today"],
    "the page does not open on Today",
  );
});

test("C05.14: firstState opens on Today with the progress, or with no progress and the problem", async () => {
  const progress = await loadProgress("firstState");
  const p5 = {
    version: 1,
    words: { "de kat": { box: 2, due: "2027-01-12" } },
    pairs: {},
    settings: { newPerDay: 5, front: "Dutch" },
  };
  const s = progress.firstState(writeProgress(p5));
  assert.deepEqual(
    s,
    {
      screen: "today",
      topic: "",
      message: "",
      progress: {
        ...p5,
        version: 3,
        notes: [],
        words: { "de kat": { ...p5.words["de kat"], at: "2027-01-09T00:00:00.000Z" } },
      },
    },
    "firstState of a saved progress does not open on Today with it",
  );
  assert.ok(!("problem" in s), "firstState of a saved progress has a problem key");

  const fresh = progress.firstState(null);
  assert.deepEqual(
    fresh,
    {
      screen: "today",
      topic: "",
      message: "",
      progress: { ...progressWith(8), version: 3, notes: [] },
    },
    "firstState(null) does not open on Today with a new progress",
  );
  assert.ok(!("problem" in fresh), "firstState(null) has a problem key");

  for (const [text, problem] of [
    ["not json", "The saved progress cannot be read."],
    ['{"version":4}', "This progress was saved by a newer version of the page."],
  ]) {
    assert.deepEqual(
      progress.firstState(text),
      { screen: "today", topic: "", message: "", progress: null, problem },
      `firstState(${JSON.stringify(text)}) does not open on Today with the problem`,
    );
  }
});
