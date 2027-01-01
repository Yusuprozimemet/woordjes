// The page: it reads the three sheets with the readers app/check-words.js uses, and writes either
// every problem or the list of topics and groups, then each screen a tap moves to. It also reads and
// writes the saved progress and the day, saves a backup file and the unreadable saved text, fetches
// the committed progress for the offer and takes a search as it is typed. It is the only file of app/
// that touches the page, the storage and the clock.
import { readGroups, readLinks } from "./links.js";
import { act } from "./schedule.js";
import { backupOf, firstState, offerOf, writeProgress } from "./progress.js";
import { readWords } from "./words.js";
import { pageView, problemView } from "./views.js";
import { exchange, holdsNoNewer, loginOf, takeIn } from "./sync.js";
import { ENDED, TRY_LATER, signInAnswer, signInRequest, signOutRequest } from "./sync.js";
import { loginSection } from "./login-view.js";
import { readAs, textOf } from "./sheets.js";
import { placeAfter } from "./places.js";

// The key the saved progress is kept under: one value in the phone's storage.
const KEY = "woordjes";

// The key the saved login is kept under, and the one address it is used at. At any other address the
// login is neither read nor written.
const LOGIN = "woordjes-login";
const HOME = "https://woordjes.yusup.dev";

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

// What the page remembers, not the storage: the row and refresh the last exchange ended with, its result,
// the exchange out, the ask made meanwhile, how many presses changed a word, and the sign-in form.
let known = null;
let knownRefresh = null;
let lastResult = null;
let running = null;
let waiting = null;
let changes = 0;
let form = { email: "", message: null };
let signingIn = false;

// Whether the page is at its own address. Node has no location, so a test without one is not at home.
function atHome() {
  return globalThis.location?.origin === HOME;
}

// The saved login, or null: at another address, none or none usable saved, or a storage that throws.
function readLogin() {
  if (!atHome()) return null;
  try {
    return loginOf(localStorage.getItem(LOGIN));
  } catch {
    return null;
  }
}

// Saves the login at home; false when the storage refuses, and the page goes on without it.
function writeLogin({ email, access, refresh, sent }) {
  if (!atHome()) return false;
  try {
    localStorage.setItem(LOGIN, JSON.stringify({ email, access, refresh, sent }));
    return true;
  } catch {
    return false;
  }
}

// Takes the login out of the storage, drops the exchange out, and shows the form with the message.
function forget(email, message) {
  try {
    localStorage.removeItem(LOGIN);
  } catch {
    // A storage that throws keeps the login, and the page reads it again: a known limit.
  }
  if (running !== null) running.dropped = true;
  running = null;
  known = knownRefresh = lastResult = null;
  form = { email, message };
}

// Sign out: the login leaves at once, and the table's answer is not waited for.
function signOut() {
  const saved = readLogin();
  if (saved === null) return;
  forget(saved.email, null);
  ask(signOutRequest(saved.access));
  draw();
}

// The sign-in form's sending: the password is kept in no variable beyond the request.
async function signIn(event) {
  const el = event.target.closest('form[data-to="signIn"]');
  if (el === null) return;
  event.preventDefault();
  if (signingIn) return;
  const email = el.elements.email.value;
  signingIn = true;
  const answer = await ask(signInRequest(email, el.elements.password.value));
  signingIn = false;
  const { login, message } = signInAnswer(answer);
  const kept = login !== undefined && writeLogin({ email, ...login, sent: false });
  form = { email, message: login === undefined ? message : kept ? null : TRY_LATER };
  if (kept && running !== null) running.dropped = true;
  if (kept) running = null;
  if (state.screen === "today") draw();
  sync(false);
}

// Whether a login field of Today holds text, which a draw would take away.
function typing() {
  const el = document.querySelector('#app form[data-to="signIn"]');
  return el !== null && (el.elements.email.value !== "" || el.elements.password.value !== "");
}

// Writes the view of the state, with Today's login section.
function draw() {
  const login = loginSection(atHome(), readLogin(), form, lastResult);
  document.getElementById("app").innerHTML = pageView(state, { ...data, login }, today());
}

// One request to Supabase, built by app/sync.js. No answer or body within 20 seconds, or a failure, gives
// null; the timer is cleared when the answer comes first, and the call never rejects.
async function ask(request) {
  const controller = new AbortController();
  const answer = (async () => {
    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body,
      signal: controller.signal,
    });
    // An answer that is not JSON has no body.
    const body = await response
      .text()
      .then(JSON.parse)
      .catch(() => null);
    return { status: response.status, body };
  })();
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve(null);
    }, 20000);
  });
  try {
    return await Promise.race([answer, timeout]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Asks for an exchange at home, with progress and a saved login: it fetches unless a press asks and the
// last exchange's row is known under the same refresh. An exchange out takes the ask for the next one.
function sync(byPress) {
  const saved = readLogin();
  if (!atHome() || state === null || state.progress == null || saved === null) return;
  const fetches = !(byPress && known !== null && saved.refresh === knownRefresh);
  if (running === null) return run(saved, fetches);
  waiting = { fetches: (waiting?.fetches ?? false) || !byPress };
}

// One exchange for the saved login, which nothing waits for. Its result is kept only when the login
// has not been taken out or replaced meanwhile; a request asked meanwhile starts the next exchange.
async function run(saved, fetches) {
  const mine = { refresh: saved.refresh, dropped: false };
  running = mine;
  const start = changes;
  const keep = (login) => {
    const now = readLogin();
    if (now === null || now.refresh !== mine.refresh) {
      mine.dropped = true;
      return;
    }
    if (writeLogin({ ...now, ...login })) mine.refresh = login.refresh;
  };
  const out = await exchange({
    progress: state.progress,
    login: { access: saved.access, refresh: saved.refresh },
    known: fetches ? null : known,
    ask: (request) => (mine.dropped ? Promise.resolve(null) : ask(request)),
    keep,
  });
  if (running === mine) running = null;
  const now = readLogin();
  if (!mine.dropped && now !== null && now.refresh === mine.refresh) {
    if (out.result === "ended") forget(now.email, ENDED);
    else {
      lastResult = out.result;
      known = out.result === "sent" ? out.known : null;
      knownRefresh = now.refresh;
      const stored = opening().progress;
      state = takeIn(state, out, save);
      if (lastResult === "sent" && changes === start && holdsNoNewer(stored, out)) {
        writeLogin({ ...now, sent: true });
      }
    }
    if (state.screen === "today") draw();
  }
  if (running !== null || waiting === null) return;
  const { fetches: next } = waiting;
  waiting = null;
  sync(!next && !mine.dropped);
}

// The box's presses draw the card and leave the page where it is; every other press scrolls (app/places.js).
const BOX = ["addNote", "changeNote", "saveNote", "deleteNote", "cancelNote"];
const places = new Map();

// A note's identifier: the press's moment, `-`, and at most eight characters of Math.random.
function noteId(moment) {
  return `${moment}-${Math.random().toString(36).slice(2, 10)}`;
}

// After a press that changed a word or a note: the login saved as not sent, and an exchange asked for.
function pressed(before) {
  if (state.progress?.words === before?.words && state.progress?.notes === before?.notes) return;
  changes += 1;
  const saved = readLogin();
  if (saved !== null) writeLogin({ ...saved, sent: false });
  sync(true);
}

// The action a button names: its target, and the name, the Dutch word, the front side or the note it carries.
function actionOf(el) {
  const action = { to: el.dataset.to };
  if ("name" in el.dataset) action.name = el.dataset.name;
  if ("dutch" in el.dataset) action.dutch = el.dataset.dutch;
  if ("front" in el.dataset) action.front = el.dataset.front;
  if ("note" in el.dataset) action.note = el.dataset.note;
  return action;
}

// A tap on a button moves the state by act's rules, and the page scrolls, but at a press of the box.
// Each press carries a note's identifier, which only addNote, the answers and Stop use. Only a button
// sends: a select or an input sends its own change, below.
function tap(event) {
  const el = event.target.closest("button[data-to]");
  if (el === null) return;
  if (el.dataset.to === "saveBackup") return saveBackup();
  if (el.dataset.to === "saveUnreadable") return saveUnreadable();
  if (el.dataset.to === "signOut") return signOut();
  const from = state;
  const y = window.scrollY;
  const moment = new Date().toISOString();
  state = act(state, { ...actionOf(el), id: noteId(moment) }, data, today(), save, moment);
  draw();
  const isBack = el.className === "back";
  if (!BOX.includes(el.dataset.to)) window.scrollTo(0, placeAfter(places, from, state, isBack, y));
  pressed(from.progress);
}

document.getElementById("app").addEventListener("click", tap);
document.getElementById("app").addEventListener("submit", signIn);

// A choice in a select moves the state, and the page stays where it is.
document.getElementById("app").addEventListener("change", (event) => {
  const el = event.target.closest("[data-to]");
  if (el === null || (el.tagName !== "SELECT" && el.tagName !== "INPUT")) return;
  const { to } = el.dataset;
  let action;
  if (to === "chooseTopic") action = { to, topic: el.value };
  else return;
  const before = state.progress;
  state = act(state, action, data, today(), save);
  draw();
  pressed(before);
});

// What is typed moves the state at each key. A note's field draws nothing, so the field keeps its caret;
// the Words screen's search draws: drawing replaces the field, so the focus and the caret go back to its
// end (the spec's "The search keeps its focus").
function typeIn(event) {
  const note = event.target.closest('textarea[data-to="typeNote"]');
  if (note !== null) {
    const action = { to: "typeNote", text: note.value };
    if ("note" in note.dataset) action.note = note.dataset.note;
    state = act(state, action, data, today(), save);
    return;
  }
  const el = event.target.closest('input[data-to="search"]');
  if (el === null) return;
  state = act(state, { to: "search", text: el.value }, data, today(), save);
  draw();
  const field = document.querySelector('#app input[data-to="search"]');
  if (field === null) return;
  field.focus();
  field.setSelectionRange(field.value.length, field.value.length);
}

document.getElementById("app").addEventListener("input", typeIn);

// A page left open comes back on the new day's count. An open card and a word's page are left as they are,
// so that what is typed in their box stays.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || state === null) return;
  if (state.screen !== "word" && state.screen !== "card" && !typing()) draw();
  sync(false);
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
  sync(false);
  await offer();
}

// The committed progress is offered when the saved progress has no word, or cannot be read. A failed
// fetch is no offer, and it leaves the problems alone.
async function offer() {
  if (state.progress !== null && Object.keys(state.progress.words).length > 0) return;
  const text = await textOf(fetch("progress/progress.json", { cache: "no-store" }));
  data = { ...data, offer: offerOf(text) };
  if (state.screen === "today" && !typing()) draw();
}

show();
// Keeps the site's files on the phone where the browser has service workers.
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
