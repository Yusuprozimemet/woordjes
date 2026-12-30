// The Words screen as text, from the state (the spec's C07.8 to C07.10): every word of the file
// with its box and the day it is next due, the search that narrows them, and the words missed three
// times or more above the list. A row opens its word's page: its Dutch is a button (C13.9). Pure, as
// views.js is: the day comes in as an argument, and nothing here reads the clock, the page or the
// storage.

// The text of a cell from a file, escaped so that it cannot open a tag or end an attribute: & first,
// so that the escapes of the others are not escaped again.
function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// When a word is next due: not started with no entry, due today once its day has come.
function dueText(entry, day) {
  if (!entry) return "not started";
  if (entry.due <= day) return "due today";
  const [, month, dayOfMonth] = entry.due.split("-");
  return `due ${Number(dayOfMonth)} ${MONTHS[Number(month) - 1]}`;
}

// Case and accents do not count in a search: NFD splits an accent off its letter, and the marks go.
function plain(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// The words whose Dutch or English holds the text, in the file's order.
export function findWords(words, text) {
  const wanted = plain(text.trim());
  return words.filter(
    (w) => plain(w.dutch).includes(wanted) || plain(w.english ?? "").includes(wanted),
  );
}

function wordRow(word, entry, day) {
  const box = entry ? `Box ${entry.box}` : "New";
  const english = escape(word.english ?? "");
  const open = `<button class="word-open" data-to="word" data-dutch="${escape(word.dutch)}"><span class="dutch" lang="nl">${escape(word.dutch)}</span></button>`;
  return `<li class="word-row">${open} <span class="english">${english}</span> <span class="box">${box}</span> <span class="due">${dueText(entry, day)}</span></li>`;
}

// The words missed three times or more, most first. Nothing is shown with none: an empty string.
function missedView(words, entries) {
  const missed = words
    .filter((w) => (entries[w.dutch]?.misses ?? 0) >= 3)
    .sort((a, b) => entries[b.dutch].misses - entries[a.dutch].misses);
  if (missed.length === 0) return "";
  const items = missed.map((w) => {
    const notes = w.notes ? `<p class="notes">${escape(w.notes)}</p>` : "";
    return `<li class="missed-word"><span class="dutch" lang="nl">${escape(w.dutch)}</span> <span class="misses">Missed ${entries[w.dutch].misses} times</span>${notes}</li>`;
  });
  return `<h2>Missed three times or more</h2><ul class="missed">${items.join("")}</ul>`;
}

// The Words screen: a problem alone, else the search field, the missed words (none while searching),
// and the rows the search keeps.
export function wordsView(state, data, day) {
  if (state.problem) return `<p class="problem">${escape(state.problem)}</p>`;
  const search = state.search ?? "";
  const entries = state.progress?.words ?? {};
  const field = `<input type="search" class="search" data-to="search" aria-label="Search the words" value="${escape(search)}">`;
  const missed = search === "" ? missedView(data.words, entries) : "";
  const kept = findWords(data.words, search);
  const list =
    kept.length === 0
      ? `<p class="nothing">No word matches.</p>`
      : `<ul class="words">${kept.map((w) => wordRow(w, entries[w.dutch], day)).join("")}</ul>`;
  return field + missed + list;
}
