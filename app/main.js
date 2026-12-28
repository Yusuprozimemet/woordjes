// The page: it reads the three sheets with the readers app/check-words.js uses, and writes either
// every problem or the list of topics and groups, then each screen a tap moves to. It also reads and
// writes the saved progress and the day, saves a backup file and the unreadable saved text, fetches
// the committed progress for the offer, reads a picked file and takes a search as it is typed. It is
// the only file of app/ that touches the page, the storage and the clock.
import { readGroups, readLinks } from "./links.js";
import { act } from "./schedule.js";
import { backupOf, firstState, offerOf, writeProgress } from "./progress.js";
import { readWords } from "./words.js";
import { pageView, problemView } from "./views.js";

// The key the saved progress is kept under: one value in the phone's storage.
const KEY = "woordjes";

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

// The words, groups and links read from the sheets, and the state of the page.
let data = null;
let state = null;

// The day as YYYY-MM-DD on the phone's clock. It is read at every press and every draw, so that a
// page left open overnight counts the new day.
function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// The state the page opens on. A storage that throws is read as a text that is not JSON.
function opening() {
  try {
    return firstState(localStorage.getItem(KEY));
  } catch {
    return firstState("not json");
  }
}

// Stores the progress. A throw is left to act, which says the progress was not saved.
function save(progress) {
  localStorage.setItem(KEY, writeProgress(progress));
  return true;
}

// Saves a text as a file the phone downloads. The link is revoked later: on some phones a link
// revoked at once saves nothing.
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// Saves the progress as a backup file. The state does not change, so the page is not drawn again.
function saveBackup() {
  if (state.progress === null) return;
  const { name, text } = backupOf(state.progress, today());
  download(name, text, "application/json");
}

// Saves what the phone holds under the key as it is, when the saved progress cannot be read. A
// storage that throws has nothing to save.
function saveUnreadable() {
  let text;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    return;
  }
  if (text === null) return;
  download("woordjes-unreadable.txt", text, "text/plain");
}

// Writes the view of the state.
function draw() {
  document.getElementById("app").innerHTML = pageView(state, data, today());
}

// The action a button names: its target, and the name, the Dutch word, the form or the front side
// it carries.
function actionOf(el) {
  const action = { to: el.dataset.to };
  if ("name" in el.dataset) action.name = el.dataset.name;
  if ("dutch" in el.dataset) action.dutch = el.dataset.dutch;
  if ("form" in el.dataset) action.form = el.dataset.form;
  if ("front" in el.dataset) action.front = el.dataset.front;
  return action;
}

// A tap on a button moves the state by act's rules, and the page scrolls to the top. Only a button
// sends: a select or an input sends its own change, below.
function tap(event) {
  const el = event.target.closest("button[data-to]");
  if (el === null) return;
  if (el.dataset.to === "saveBackup") return saveBackup();
  if (el.dataset.to === "saveUnreadable") return saveUnreadable();
  state = act(state, actionOf(el), data, today(), save);
  draw();
  window.scrollTo(0, 0);
}

document.getElementById("app").addEventListener("click", tap);

// A choice in a select or a file picked in the field moves the state, and the page stays where
// it is. A picked file is read and sent; one that cannot be read is sent as "".
document.getElementById("app").addEventListener("change", async (event) => {
  const el = event.target.closest("[data-to]");
  if (el === null || (el.tagName !== "SELECT" && el.tagName !== "INPUT")) return;
  const { to } = el.dataset;
  let action;
  if (to === "chooseTopic") action = { to, topic: el.value };
  else if (to === "pickBackup") {
    if (el.files.length === 0) return;
    action = { to, text: await el.files[0].text().catch(() => "") };
  } else return;
  state = act(state, action, data, today(), save);
  draw();
});

// A search typed in the Words screen's field moves the state at each key. Drawing replaces the field,
// so the focus and the caret go back to its end (the spec's "The search keeps its focus").
function typeSearch(event) {
  const el = event.target.closest('input[data-to="search"]');
  if (el === null) return;
  state = act(state, { to: "search", text: el.value }, data, today(), save);
  draw();
  const field = document.querySelector('#app input[data-to="search"]');
  if (field === null) return;
  field.focus();
  field.setSelectionRange(field.value.length, field.value.length);
}

document.getElementById("app").addEventListener("input", typeSearch);

// A page left open comes back on the new day's count. An open card is left as it is.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && state !== null && state.screen !== "card") draw();
});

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
  state = opening();
  draw();
  await offer();
}

// The committed progress is offered when the saved progress has no word, or cannot be read. A failed
// fetch is no offer, and it leaves the problems alone.
async function offer() {
  if (state.progress !== null && Object.keys(state.progress.words).length > 0) return;
  const text = await textOf(fetch("progress/progress.json", { cache: "no-store" }));
  data = { ...data, offer: offerOf(text) };
  if (state.screen === "today") draw();
}

show();
// Keeps the site's files on the phone where the browser has service workers.
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
