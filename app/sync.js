// The merge of two progresses, word by word (the spec's "The merge": C09.12 to C09.16). Each word
// that both progresses have keeps the one entry that answered last, whole; a word only one has is
// kept as it is. Everything else is the first argument's, so the device's own settings and pairs
// stay with it. The module reads no clock, no storage and no network: the caller passes the two
// progresses in and stores what comes back.
//
// The rest is what goes to Supabase and back (the spec's Day 10, "The requests"): each request as data,
// which the caller hands to fetch, and the copy of the words the table holds.

import { ADDRESS, KEY } from "./supabase.js";
import { readProgress } from "./progress.js";
import { mergeNotes } from "./notes.js";

// Whether entry a of a word wins over entry b: the later answer; with the same moment, the lower
// box, then more misses, then the earlier due day, then the earlier start. Moments and days are
// texts of one length, so the later is the greater text. Two entries equal in all five: b wins,
// so mine's is kept.
function wins(a, b) {
  if (a.at !== b.at) return a.at > b.at;
  if (a.box !== b.box) return a.box < b.box;
  if (a.misses !== b.misses) return a.misses > b.misses;
  if (a.due !== b.due) return a.due < b.due;
  return a.started < b.started;
}

// The progress of the two together. Each word either has; of one both have, the entry that wins,
// as it is, with nothing added up. The notes are `mergeNotes` of the two, a side without notes
// counting as none. The pairs, the settings and every other field are mine's. Neither progress
// handed in is changed.
export function mergeProgress(mine, theirs) {
  const dutch = new Set([...Object.keys(mine.words), ...Object.keys(theirs.words)]);
  const words = Object.fromEntries(
    [...dutch].map((word) => {
      const ours = Object.hasOwn(mine.words, word) ? mine.words[word] : undefined;
      const other = Object.hasOwn(theirs.words, word) ? theirs.words[word] : undefined;
      if (ours === undefined) return [word, other];
      if (other === undefined) return [word, ours];
      return [word, wins(other, ours) ? other : ours];
    }),
  );
  const notes = mergeNotes(mine.notes ?? [], theirs.notes ?? []);
  return { ...mine, version: 3, words, notes };
}

// The words of a copy taken into the device's progress (the spec's C10.11). It is saved once, and only
// when a word changes; when nothing changes, the save refuses or throws, or the progress cannot be read,
// the state comes back as it was. Nothing handed in is changed, and the rest of the state stays as it is.
export function takeIn(state, words, save) {
  if (state.progress == null) return state;
  const progress = mergeProgress(state.progress, { words });
  if (sameWords(progress.words, state.progress.words)) return state;
  try {
    if (save(progress) === true) return { ...state, progress };
  } catch {
    // A save that throws stored nothing: the state stays as it was, as when it answers anything else.
  }
  return state;
}

// Whether the storage holds no word that the copy lacks, or has with a later moment than the copy's.
// Progress that cannot be read (null) holds nothing that can be said to be sent.
export function holdsNoNewer(progress, words) {
  return (
    progress !== null &&
    Object.entries(progress.words).every(
      ([dutch, word]) => words[dutch] !== undefined && (words[dutch].at ?? "") >= (word.at ?? ""),
    )
  );
}

// One request as fetch takes it: the method, the whole address, the headers and the body as text. The
// key goes with every request, a body says it is JSON, and the access token, when there is one, is
// the bearer. Nothing is sent here: the caller hands the request to fetch.
function request(method, path, { access, prefer, body }) {
  const headers = { apikey: KEY };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (access !== undefined) headers.Authorization = `Bearer ${access}`;
  if (prefer !== undefined) headers.Prefer = prefer;
  return {
    method,
    url: ADDRESS + path,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  };
}

// The sign-in: the account's e-mail address and password, for a new access token.
export function signInRequest(email, password) {
  return request("POST", "/auth/v1/token?grant_type=password", { body: { email, password } });
}

// The login saved under woordjes-login, or null when the text is none or not a login the page can use:
// its e-mail address and two tokens as text, and sent as true or false.
export function loginOf(text) {
  try {
    const saved = JSON.parse(text);
    const texts = ["email", "access", "refresh"].every((key) => typeof saved?.[key] === "string");
    return texts && typeof saved.sent === "boolean" ? saved : null;
  } catch {
    return null;
  }
}

// The messages of the login section of Today (the spec's "Today, exactly").
export const WRONG = "The e-mail address or the password is not right.";
export const TRY_LATER = "Signing in did not work. Try again later.";
export const ENDED = "Your login has ended. Sign in again.";

// The answer to a sign-in: the login it gives, or the message Today shows instead. 200 with both
// tokens as text is a login; 400 is a wrong address or password; any other answer, or none, is
// TRY_LATER.
export function signInAnswer(answer) {
  const body = answer?.body ?? {};
  if (
    answer?.status === 200 &&
    typeof body.access_token === "string" &&
    typeof body.refresh_token === "string"
  ) {
    return { login: { access: body.access_token, refresh: body.refresh_token } };
  }
  return { message: answer?.status === 400 ? WRONG : TRY_LATER };
}

// The new access token, from the refresh token the sign-in gave.
export function refreshRequest(refresh) {
  return request("POST", "/auth/v1/token?grant_type=refresh_token", {
    body: { refresh_token: refresh },
  });
}

// The sign-out ends the session on this device only, which is what scope local says.
export function signOutRequest(access) {
  return request("POST", "/auth/v1/logout?scope=local", { access });
}

// The row of the account: its revision and its copy.
export function fetchRequest(access) {
  return request("GET", "/rest/v1/progress?select=rev,copy", { access });
}

// The first write of the account's row, at revision 1.
export function firstWriteRequest(access, copy) {
  return request("POST", "/rest/v1/progress", {
    access,
    prefer: "return=minimal",
    body: { rev: 1, copy },
  });
}

// The next write, which the table takes only while the row still has the revision it was read at:
// the filter on rev is what stops two devices from overwriting each other.
export function nextWriteRequest(access, rev, copy) {
  return request("PATCH", `/rest/v1/progress?rev=eq.${rev}&select=rev`, {
    access,
    prefer: "return=representation",
    body: { rev: rev + 1, copy },
  });
}

// The copy that goes to the table: the words and version 2, nothing else. The pairs and the
// settings stay on the device.
export function copyOf(progress) {
  return { version: 2, words: progress.words };
}

// The words a copy from the table holds, or why it cannot be used. A copy of a later version is
// newer, and is not guessed at. The rest is checked as a saved progress is: the pairs and settings
// it lacks are added first, so that readProgress checks the words and nothing else.
export function readCopy(copy) {
  if (typeof copy !== "object" || copy === null || Array.isArray(copy)) {
    return { problem: "unreadable" };
  }
  if (typeof copy.version === "number" && copy.version > 2) {
    return { problem: "newer" };
  }
  const read = readProgress(JSON.stringify({ ...copy, pairs: {}, settings: { newPerDay: 8 } }));
  if (read.problem !== undefined) {
    return { problem: "unreadable" };
  }
  return { words: read.progress.words };
}

// The fields of a word's entry that decide whether two entries are the same.
const FIELDS = ["box", "due", "misses", "started", "at"];

// Whether two sets of words hold the same words, each with the same five fields. Key order does not count.
function sameWords(a, b) {
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(
      (word) =>
        Object.hasOwn(b, word) && FIELDS.every((field) => a[word][field] === b[word][field]),
    )
  );
}

// Whether an item of the table's answer is a row: a revision that is a whole number above zero, and a copy.
function isRow(item) {
  return (
    typeof item === "object" &&
    item !== null &&
    !Array.isArray(item) &&
    Number.isInteger(item.rev) &&
    item.rev > 0 &&
    Object.hasOwn(item, "copy")
  );
}

// Sends the request that build makes with the access token in use, and gives back the answer. A 401
// means that token has ended: the refresh is asked for once, the new pair is kept, and the request is
// sent again. When the session cannot go on, it gives the result the exchange must end with instead.
async function asked(io, build) {
  const answer = await io.ask(build(io.access));
  if (answer?.status !== 401) return { answer };
  if (io.refreshed) return { stop: "unsent" };
  io.refreshed = true;
  const renewed = await io.ask(refreshRequest(io.login.refresh));
  if ([400, 401, 403].includes(renewed?.status)) return { stop: "ended" };
  const body = renewed?.body;
  if (
    renewed?.status !== 200 ||
    typeof body?.access_token !== "string" ||
    typeof body?.refresh_token !== "string"
  ) {
    return { stop: "unsent" };
  }
  io.keep({ access: body.access_token, refresh: body.refresh_token });
  io.access = body.access_token;
  const again = await io.ask(build(io.access));
  return again?.status === 401 ? { stop: "unsent" } : { answer: again };
}

// Reads the account's row. Gives the row, or null when the table has none, or the result the exchange
// must end with: the answer was not the table's, or the copy cannot be used.
async function readRow(io) {
  const { answer, stop } = await asked(io, fetchRequest);
  if (stop) return { stop };
  const items = answer?.body;
  if (answer?.status !== 200 || !Array.isArray(items) || items.length > 1)
    return { stop: "unsent" };
  if (items.length === 0) return { row: null };
  if (!isRow(items[0])) return { stop: "unsent" };
  const copy = readCopy(items[0].copy);
  if (copy.problem !== undefined) return { stop: copy.problem };
  return { row: { rev: items[0].rev, words: copy.words } };
}

// Writes the merged words: the next write at the row's revision, or the first write when there is no
// row. Gives the result, or null when another device wrote first and the round must start again.
async function write(io) {
  io.writes += 1;
  const copy = copyOf({ words: io.words });
  const build = (access) =>
    io.row === null ? firstWriteRequest(access, copy) : nextWriteRequest(access, io.row.rev, copy);
  const { answer, stop } = await asked(io, build);
  if (stop) return { result: stop };
  const status = answer?.status;
  const body = answer?.body;
  if (io.row === null) {
    if (status === 201) return { result: "sent", known: { rev: 1, words: io.words } };
    if (status !== 409) return { result: "unsent" };
  } else {
    if (status === 200 && Array.isArray(body) && body.length === 1) {
      return { result: "sent", known: { rev: io.row.rev + 1, words: io.words } };
    }
    if (status !== 200 || !Array.isArray(body) || body.length !== 0) return { result: "unsent" };
  }
  // Lost: the table moved on. A third lost write ends the exchange; otherwise the row is read again.
  if (io.writes === 3) return { result: "unsent" };
  io.row = null;
  return null;
}

// The rounds of the exchange: read the row when it is not known, merge it into the device's words, and
// write them when the row does not hold them already. A lost write starts a round again.
async function rounds(io) {
  for (;;) {
    if (io.row === null) {
      const got = await readRow(io);
      if (got.stop) return { result: got.stop };
      io.row = got.row;
    }
    io.words = io.row
      ? mergeProgress(io.progress, { words: io.row.words }).words
      : io.progress.words;
    if (io.row === null && Object.keys(io.words).length === 0) return { result: "sent" };
    if (io.row && sameWords(io.words, io.row.words)) return { result: "sent", known: io.row };
    const outcome = await write(io);
    if (outcome !== null) return outcome;
  }
}

// One exchange between this device and the table (the spec's Day 10, "One exchange"). The caller gives
// the progress, the login, what it last knew of the row, and two functions: ask sends one request and
// gives its answer, keep stores a new login. Resolves to the result, the words the device now has and
// the row it knows; never rejects, and never changes the progress it is given.
export async function exchange({ progress, login, known, ask, keep }) {
  const io = {
    progress,
    login,
    ask,
    keep,
    access: login.access,
    refreshed: false,
    writes: 0,
    row: known ?? null,
    words: progress.words,
  };
  try {
    const { result, known: next } = await rounds(io);
    return { result, words: io.words, known: result === "sent" ? (next ?? null) : null };
  } catch {
    return { result: "unsent", words: io.words, known: null };
  }
}
