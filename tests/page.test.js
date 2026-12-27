// What the page opens on and what it shows on each tab (the spec's C04.13, C04.14 and C04.18): the
// sentence for a saved text that cannot be used, the two tabs and the screen each names, the count
// on the Practise screen, and the first state read from the saved text. Each test loads the module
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
  for (const text of ["not json", '{"version":2}']) {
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

test("C04.14: each tab names its screen, and the Practise screen counts the cards", async () => {
  const views = await loadViews("pageView");
  const progress = await loadProgress("firstState");
  const p = progressWith(8);
  const maps = { screen: "maps", progress: p };
  const screens = [
    maps,
    { screen: "group", name: "Dieren", progress: p },
    { screen: "word", dutch: "de kat", progress: p },
  ];
  for (const s of screens) {
    const html = views.pageView(s, data, day);
    assert.equal(tabs(html).length, 2, `on ${s.screen} the page does not show two tabs`);
    assert.deepEqual(
      currentTabs(html),
      ["Maps"],
      `on ${s.screen} aria-current is not on Maps alone`,
    );
  }
  for (const s of [
    { screen: "practise", progress: p },
    { screen: "done", of: 2, counts, progress: p },
  ]) {
    const html = views.pageView(s, data, day);
    assert.equal(tabs(html).length, 2, `on ${s.screen} the page does not show two tabs`);
    assert.deepEqual(
      currentTabs(html),
      ["Practise"],
      `on ${s.screen} aria-current is not on Practise alone`,
    );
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
  const cardHtml = views.pageView(card, data, day);
  assert.equal(tabs(cardHtml).length, 0, "on the card screen the page shows tabs");
  assert.ok(
    !cardHtml.includes('data-to="practise"'),
    "on the card screen the Practise tab is shown",
  );
  assert.ok(!cardHtml.includes(">Maps<"), "on the card screen the Maps tab is shown");
  assert.ok(!cardHtml.includes("aria-current"), "on the card screen aria-current is shown");

  assert.equal(cardHtml, views.cardView(card, data), "the card screen is not the card alone");
  for (const [s, body] of [
    [maps, views.mapsView(data)],
    [{ screen: "group", name: "Dieren", progress: p }, views.groupView("Dieren", data)],
    [{ screen: "word", dutch: "de kat", progress: p }, views.wordView("de kat", data)],
    [{ screen: "done", of: 2, counts, progress: p }, views.doneView({ of: 2, counts })],
  ]) {
    assert.ok(
      views.pageView(s, data, day).endsWith(body),
      `on ${s.screen} the page does not end with that screen's view`,
    );
  }

  const practiseTo = tabTo(views.pageView(maps, data, day), "Practise");
  assert.equal(practiseTo, "practise", "the Practise tab on the maps page does not go to practise");
  assert.equal(
    act(maps, { to: practiseTo }, data, day, recorder().save).screen,
    "practise",
    "a press on the Practise tab does not open the Practise screen",
  );

  for (const text of [null, "not json", writeProgress(p)]) {
    assert.equal(
      progress.firstState(text).screen,
      "practise",
      `firstState(${JSON.stringify(text)}) does not open on practise`,
    );
  }

  for (const [newPerDay, sentence] of [
    [8, "3 cards wait."],
    [1, "1 card waits."],
    [0, "0 cards wait."],
  ]) {
    const s = progress.firstState(writeProgress(progressWith(newPerDay)));
    const html = views.pageView(s, data, day);
    assert.ok(
      html.includes(`<p class="wait">${sentence}</p>`),
      `with newPerDay ${newPerDay} the Practise screen does not say "${sentence}"`,
    );
    assert.ok(
      !html.includes("1 cards"),
      `with newPerDay ${newPerDay} the Practise screen says "1 cards"`,
    );
    assert.ok(
      html.includes('<button class="start" data-to="start">Start</button>'),
      `with newPerDay ${newPerDay} the Practise screen has no Start button`,
    );
  }

  // The count is of the day handed in: a word due on that day waits, the day before it does not.
  const due = {
    ...progressWith(0),
    words: { "de kat": { box: 2, due: day, started: "2027-01-01" } },
  };
  for (const [on, sentence] of [
    [day, "1 card waits."],
    ["2027-01-09", "0 cards wait."],
  ]) {
    assert.ok(
      views.pageView({ screen: "practise", progress: due }, data, on).includes(sentence),
      `with a word due on ${day} the Practise screen of ${on} does not say "${sentence}"`,
    );
  }

  const refused = progress.firstState("not json");
  const refusedHtml = views.pageView(refused, data, day);
  assert.ok(
    !refusedHtml.includes('class="wait"'),
    "with a saved text that cannot be used the page counts the cards",
  );
});

test("C04.18: the first state is the Practise screen with the progress, or with the sentence", async () => {
  const progress = await loadProgress("firstState");
  assert.deepEqual(
    progress.firstState("not json"),
    { screen: "practise", progress: null, problem: "The saved progress cannot be read." },
    'firstState("not json") is not the Practise screen with no progress and the sentence',
  );
  const p = {
    version: 1,
    words: { "de kat": { box: 2, due: "2027-01-12" } },
    pairs: {},
    settings: { newPerDay: 5, front: "Dutch" },
  };
  const s = progress.firstState(writeProgress(p));
  assert.deepEqual(
    s,
    { screen: "practise", progress: p },
    "firstState of a saved progress is not the Practise screen with that progress",
  );
  assert.ok(!("problem" in s), "firstState of a saved progress has a problem key");
});
