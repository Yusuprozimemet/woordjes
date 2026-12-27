// The page: it reads the three sheets with the readers app/check-words.js uses, and writes either
// every problem or the list of topics and groups, then each screen a tap moves to. It is the only
// file of app/ that touches the page.
import { readGroups, readLinks } from "./links.js";
import { go } from "./schedule.js";
import { readWords } from "./words.js";
import { groupView, mapsView, problemView } from "./views.js";

// The text of a response, or null when the sheet cannot be read: a failed request or a bad status.
async function textOf(request) {
  try {
    const response = await request;
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}

// Reads one sheet, or records that it cannot be read. Its problems are named by the sheet, as
// app/check-words.js prints them. A sheet that can be read but not checked is not read.
function readAs(name, text, read, problems, canCheck = true) {
  if (text === null) {
    problems.push(`${name}: cannot be read`);
    return null;
  }
  if (!canCheck) return null;
  const result = read(text);
  problems.push(...result.problems.map((problem) => `${name}: ${problem}`));
  return result;
}

// The screens: each gives the page's text for the state and the data.
const views = {
  maps: (s, d) => mapsView(d),
  group: (s, d) => groupView(s.name, d),
};

// The words, groups and links read from the sheets, and the state of the page.
let data = null;
let state = null;

// Writes the view of the state.
function draw() {
  document.getElementById("app").innerHTML = views[state.screen](state, data);
}

// The action a button names: its target, and the name or the Dutch word it carries.
function actionOf(el) {
  const action = { to: el.dataset.to };
  if ("name" in el.dataset) action.name = el.dataset.name;
  if ("dutch" in el.dataset) action.dutch = el.dataset.dutch;
  return action;
}

// A tap on a button moves the state by go's rules, and the page scrolls to the top. A screen that
// has no view yet, the word's until its track lands, leaves the page as it is.
function tap(event) {
  const el = event.target.closest("[data-to]");
  if (el === null) return;
  const next = go(state, actionOf(el), data);
  if (views[next.screen] === undefined) return;
  state = next;
  draw();
  window.scrollTo(0, 0);
}

document.getElementById("app").addEventListener("click", tap);

async function show() {
  const problems = [];
  const wordsText = await textOf(fetch("words/words.csv"));
  const groupsText = await textOf(fetch("words/groups.csv"));
  const linksText = await textOf(fetch("words/links.csv"));
  const wordsRead = readAs("words.csv", wordsText, readWords, problems);
  // As app/check-words.js: a sheet that cannot be read is always said; a column problem means no
  // word was read, so the groups and links are not checked against them.
  const canCheck = wordsRead !== null && wordsRead.problems.every((p) => p.startsWith("row "));
  const groupsRead = readAs(
    "groups.csv",
    groupsText,
    (text) => readGroups(text, wordsRead.words),
    problems,
    canCheck,
  );
  const linksRead = readAs(
    "links.csv",
    linksText,
    (text) => readLinks(text, wordsRead.words),
    problems,
    canCheck,
  );
  if (problems.length > 0) {
    document.getElementById("app").innerHTML = problemView(problems);
    return;
  }
  data = { words: wordsRead.words, groups: groupsRead.groups, links: linksRead.links };
  state = { screen: "maps" };
  draw();
}

show();
