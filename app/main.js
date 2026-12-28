// The page: it reads the three sheets with the readers app/check-words.js uses, and writes either
// every problem or the list of topics and groups, then each screen a tap moves to. It also reads and
// writes the saved progress and the day, saves a backup file and the unreadable saved text, fetches
// the committed progress for the offer and takes a search as it is typed. It is
// the only file of app/ that touches the page, the storage and the clock.
import { act } from "./schedule.js";
import { backupOf, firstState, offerOf, writeProgress } from "./progress.js";
import { pageView, problemView } from "./views.js";
import { exchange, holdsNoNewer, takeIn } from "./sync.js";
import { ENDED, TRY_LATER, signInAnswer, signInRequest, signOutRequest } from "./sync.js";
import { readSheets, textOf } from "./sheets.js";
import { sentLine } from "./login-view.js";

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

// What the page remembers of the exchanges, not the storage: the row the last exchange ended with and
// the refresh saved with it, the last result, the exchange out, the request made while it was out, and
// how many presses changed a word.
let known = null;
let knownRefresh = null;
let lastResult = null;
let running = null;
let waiting = null;
let changes = 0;

// The sign-in form as Today shows it, and whether a sign-in is asked for and not answered yet.
let form = { email: "", message: null };
let signingIn = false;

// Whether the page is at its own address. Node has no location, so a test without one is not at home.
function atHome() {
  return globalThis.location?.origin === HOME;
}

// The saved login, or null: at another address, when none is saved, or when what is saved is not a
// login the page can use. A storage that throws has none saved.
function readLogin() {
  if (!atHome()) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(LOGIN));
    const texts = ["email", "access", "refresh"].every((key) => typeof saved?.[key] === "string");
    return texts && typeof saved.sent === "boolean" ? saved : null;
  } catch {
    return null;
  }
}

// Saves the login at home, with its tokens and whether its answers are sent. Gives false when the
// storage refuses: the page goes on without it.
function writeLogin({ email, access, refresh, sent }) {
  if (!atHome()) return false;
  try {
    localStorage.setItem(LOGIN, JSON.stringify({ email, access, refresh, sent }));
    return true;
  } catch {
    return false;
  }
}

// The progress the storage holds now, or null when it cannot be read.
function storedProgress() {
  try {
    return firstState(localStorage.getItem(KEY)).progress;
  } catch {
    return null;
  }
}

// The login section of Today: the sign-in form at home when no login is saved, none elsewhere.
function loginData() {
  const saved = readLogin();
  if (saved === null) {
    return atHome() ? { state: "out", email: form.email, message: form.message } : null;
  }
  return { state: "in", email: saved.email, line: sentLine(saved.sent, lastResult) };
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

// Writes the view of the state.
function draw() {
  document.getElementById("app").innerHTML = pageView(
    state,
    { ...data, login: loginData() },
    today(),
  );
}

// One request to Supabase, as the request built in app/sync.js says it goes. An answer that does not
// come within 20 seconds is given up, and so is a body that does not come: both give null, and so does
// a request that fails. The timer is cleared when the answer comes first, and the call never rejects.
async function ask(request) {
  const controller = new AbortController();
  const answer = (async () => {
    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body,
      signal: controller.signal,
    });
    let body = null;
    try {
      body = JSON.parse(await response.text());
    } catch {
      // An answer that is not JSON has no body.
    }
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

// Asks for an exchange with the table: at home, with progress and a saved login. The row is fetched
// unless a press asks and the row is the one the last exchange ended with, under the same refresh. An
// exchange out takes the ask for the next one.
function sync(byPress) {
  const saved = readLogin();
  if (!atHome() || state === null || state.progress == null || saved === null) return;
  const fetches = !(byPress && known !== null && saved.refresh === knownRefresh);
  if (running !== null) {
    waiting = { fetches: (waiting?.fetches ?? false) || !byPress };
    return;
  }
  run(saved, fetches);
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
    if (
      writeLogin({ email: now.email, access: login.access, refresh: login.refresh, sent: now.sent })
    ) {
      mine.refresh = login.refresh;
    }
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
      const stored = storedProgress();
      state = takeIn(state, out.words, save);
      if (lastResult === "sent" && changes === start && holdsNoNewer(stored, out.words)) {
        writeLogin({ email: now.email, access: now.access, refresh: now.refresh, sent: true });
      }
    }
    if (state.screen === "today") draw();
  }
  if (running === null && waiting !== null) {
    const next = waiting;
    waiting = null;
    sync(!next.fetches && !mine.dropped);
  }
}

// After a press: one that changed a word saves the login as not sent and asks for an exchange; a press
// that changed no word starts nothing.
function pressed(before) {
  if (state.progress?.words === before) return;
  changes += 1;
  const saved = readLogin();
  if (saved !== null) {
    writeLogin({ email: saved.email, access: saved.access, refresh: saved.refresh, sent: false });
  }
  sync(true);
}

// The action a button names: its target, and the name, the Dutch word or the front side
// it carries.
function actionOf(el) {
  const action = { to: el.dataset.to };
  if ("name" in el.dataset) action.name = el.dataset.name;
  if ("dutch" in el.dataset) action.dutch = el.dataset.dutch;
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
  if (el.dataset.to === "signOut") return signOut();
  const before = state.progress?.words;
  state = act(state, actionOf(el), data, today(), save, new Date().toISOString());
  draw();
  window.scrollTo(0, 0);
  pressed(before);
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
  const before = state.progress?.words;
  state = act(state, action, data, today(), save);
  draw();
  pressed(before);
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
  if (document.visibilityState !== "visible" || state === null) return;
  if (state.screen !== "card" && !typing()) draw();
  sync(false);
});

async function show() {
  const { problems, data: sheets } = readSheets({
    words: await textOf(fetch("words/words.csv")),
    groups: await textOf(fetch("words/groups.csv")),
    links: await textOf(fetch("words/links.csv")),
  });
  if (problems.length > 0) {
    document.getElementById("app").innerHTML = problemView(problems);
    return;
  }
  data = sheets;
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
