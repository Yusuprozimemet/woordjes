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
// as it is, with nothing added up. The pairs, the settings and every other field are mine's. Neither
// progress handed in is changed.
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
  return { ...mine, version: 2, words };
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
