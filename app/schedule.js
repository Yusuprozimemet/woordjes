// The day and the box rules: how far a word moves on each answer, and the day it is due again.
// Days are YYYY-MM-DD strings and are counted in UTC, so the answer does not depend on the
// time zone the phone is set to. The day is always passed in: this module reads no clock.

import { readProgress } from "./progress.js";
import { mergeNotes, withMarker, withNote, withText } from "./notes.js";

// Days until a word is due again, by the box it is put in.
export const INTERVALS = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };

// The day n days after day (YYYY-MM-DD). Date.UTC counts days past the end of a month and year.
export function addDays(day, n) {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + n));
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${dayOfMonth}`;
}

// The progress after one answer. The progress handed in is not changed: the result is a new
// object, and every word and field the answer does not name is copied over as it was. The answered
// word is saved with `at`, the moment of the answer as `toISOString()` gives it; called without one,
// the word has none, so an old moment never stands for a new answer. This module still reads no
// clock: the moment is passed in.
export function answerWord(progress, dutch, knew, day, at) {
  const prev = progress.words?.[dutch];
  const box = knew ? (prev ? Math.min(prev.box + 1, 5) : 1) : 1;
  const misses = knew ? (prev ? prev.misses : 0) : (prev ? prev.misses : 0) + 1;
  const due = addDays(day, INTERVALS[box]);
  const started = prev?.started ?? day;
  const word = { ...prev, box, due, misses, started, at };
  if (at === undefined) delete word.at;
  return { ...progress, words: { ...progress.words, [dutch]: word } };
}

// Sort helper: the earliest due day first. Array sort is stable, so ties keep the list's order.
const byDue = (a, b) => (a.due < b.due ? -1 : Number(a.due > b.due));

// The Dutch of the words due on a day or earlier, the longest overdue first. A word the list does
// not have is never returned, and the progress handed in is not changed.
export function dueWords(words, progress, day) {
  const due = [];
  for (const w of words) {
    const entry = progress.words?.[w.dutch];
    if (entry && entry.due <= day) due.push({ dutch: w.dutch, due: entry.due });
  }
  return due.sort(byDue).map((x) => x.dutch);
}

// Sort helper: the oldest learned date first, an empty date after every date.
const byLearned = (a, b) => {
  if (a.learned === b.learned) return 0;
  if (a.learned === "") return 1;
  if (b.learned === "") return -1;
  return a.learned < b.learned ? -1 : 1;
};

// The words of a session on a day: the due words, then every word not started, in the groups'
// order, then the ungrouped ones, oldest learned first. No number limits them, and a word answered
// on the day is not due on it again.
export function session(data, progress, day, { topic } = {}) {
  const words = topic === undefined ? data.words : data.words.filter((w) => w.topic === topic);
  const due = dueWords(words, progress, day);
  const fresh = words.filter((w) => !progress.words?.[w.dutch]);
  const groupOrder = data.groups.flatMap((g) => g.words);
  const grouped = fresh
    .filter((w) => groupOrder.includes(w.dutch))
    .sort((a, b) => groupOrder.indexOf(a.dutch) - groupOrder.indexOf(b.dutch));
  const ungrouped = fresh.filter((w) => !groupOrder.includes(w.dutch)).sort(byLearned);
  const newOnes = [...grouped, ...ungrouped].map((w) => w.dutch);
  return [...due, ...newOnes];
}

// What Today counts on a day, for a topic (`""` or undefined is every topic): the words to repeat,
// the words started on the day, the boxes 1 to 5, the words not started, and the first group with
// a word not started. The words are narrowed to the topic; every count is over the file's words.
export function today(data, progress, day, topic) {
  const words = topic ? data.words.filter((w) => w.topic === topic) : data.words;
  const due = dueWords(words, progress, day).length;
  const started = words.filter((w) => progress.words?.[w.dutch]?.started === day).length;
  const boxes = [1, 2, 3, 4, 5].map(
    (box) => words.filter((w) => progress.words?.[w.dutch]?.box === box).length,
  );
  const notStarted = words.filter((w) => !progress.words?.[w.dutch]);
  const inTopic = new Set(words.map((w) => w.dutch));
  const group = data.groups.find((g) =>
    g.words.some((dutch) => inTopic.has(dutch) && !progress.words?.[dutch]),
  );
  let next = null;
  if (group) {
    const among = group.words.filter((dutch) => inTopic.has(dutch));
    const left = among.filter((dutch) => !progress.words?.[dutch]).length;
    next = { name: group.name, size: among.length, notStarted: left };
  }
  return { due, started, boxes, notStarted: notStarted.length, next };
}

// The screen after one tap. A word's group is the group of `data.groups` that holds it: `next`
// goes round that group's words, and `back` goes to the group or, for a word in none, the list.
// A name or a word that `data` does not hold leaves the state as it is.
export function go(state, action, data) {
  const group = data.groups.find((g) => g.words.includes(state.dutch));
  if (action.to === "maps") return { screen: "maps" };
  if (action.to === "group") {
    return data.groups.some((g) => g.name === action.name)
      ? { screen: "group", name: action.name }
      : state;
  }
  if (action.to === "word") {
    return data.words.some((w) => w.dutch === action.dutch)
      ? { screen: "word", dutch: action.dutch }
      : state;
  }
  if (action.to === "back") {
    if (group) return { screen: "group", name: group.name };
    return { screen: "maps" };
  }
  if (action.to === "next") {
    if (!group) return state;
    const i = group.words.indexOf(state.dutch);
    return { screen: "word", dutch: group.words[(i + 1) % group.words.length] };
  }
  return state;
}

// The message of a save the phone refused. The card stays up, so the same answer can be sent again.
const NOT_SAVED = "Not saved. The phone refused to store it.";
// The problem of saved progress that cannot be read: the one a loaded offer may replace.
const UNREADABLE = "The saved progress cannot be read.";

// The presses: the taps that change a session. A problem leaves all of them out.
const PRESSES = ["start", "turn", "knew", "didNot", "stop"];

// The presses that write a note on the card's back: `act` gives them to `box`, and only on the back.
const BOX_PRESSES = ["typeNote", "addNote", "changeNote", "saveNote", "deleteNote", "cancelNote"];

// Today's presses, the topic and the settings: a problem leaves them out too.
const TODAY_PRESSES = ["chooseTopic", "setFront"];

// The counts of a session that has answered nothing yet. A new object each time, so that no
// session shares a count with another.
const zeroCounts = () => ({ knew: 0, didNot: 0, tomorrow: 0, later: 0, started: 0 });

// The result of a move that is not a press: its screen, with the progress carried over. A
// problem replaces the progress with null and keeps the problem, so no page shows a card of it.
function carry(state, next) {
  if (state.problem) return { ...next, progress: null, problem: state.problem };
  return { ...next, progress: state.progress };
}

// The first card of a session, or the done screen when the day has no words to deal. The topic
// comes from a `today` state; the empty topic, or none, is every topic. The cards with progress
// are the words to repeat, dealt first; the card says its place from that count.
function begin(state, data, day) {
  const { progress } = state;
  const topic = state.topic || undefined;
  const cards = session(data, progress, day, { topic });
  if (cards.length === 0) return { screen: "done", of: 0, counts: zeroCounts(), progress };
  const counts = zeroCounts();
  const due = cards.filter((dutch) => progress.words?.[dutch]).length;
  return { screen: "card", cards, due, at: 0, side: "front", message: "", counts, progress };
}

// The counts after one saved answer: the answer, whether the word is due again tomorrow or later,
// and whether the word was new to the progress.
function tally(counts, progress, dutch, knew, next, day) {
  const counted = { ...counts };
  counted[knew ? "knew" : "didNot"] += 1;
  counted[next.words[dutch].due === addDays(day, 1) ? "tomorrow" : "later"] += 1;
  if (!progress.words?.[dutch]) counted.started += 1;
  return counted;
}

// Whether `save` stored the progress `next`: a save that throws, or answers anything but true,
// did not. (`answer` keeps its own, which Day 4's breaks name.)
function stored(save, next) {
  try {
    return save(next) === true;
  } catch {
    return false;
  }
}

// The notes the progress holds: none when it holds no list.
const notesOf = (progress) => progress.notes ?? [];

// Whether a typed text is blank: not a text, or only spaces.
const isBlank = (text) => typeof text !== "string" || text.trim() === "";

// The state without the open note.
function closed(state) {
  const rest = { ...state };
  delete rest.editing;
  return rest;
}

// The open note as the list holds it, when the list still holds it with a text.
const openNote = (state) =>
  notesOf(state.progress).find((n) => n.id === state.editing?.id && typeof n.text === "string");

// The notes saved with the progress: the state `after` with the new progress, or, refused, the state with the message.
function savedNotes(state, notes, save, after) {
  const next = { ...state.progress, notes };
  if (!stored(save, next)) return { ...state, message: NOT_SAVED };
  return { ...after, message: "", progress: next };
}

// The note the typed text makes, of the word on the back; null when the text is blank, the id is not
// a text, or a note or marker of the list has it.
function typedNote(state, id, at) {
  const taken = notesOf(state.progress).some((n) => n.id === id);
  if (isBlank(state.typed) || typeof id !== "string" || id === "" || taken) return null;
  return { id, word: state.cards[state.at], text: state.typed.trim(), at };
}

// The progress with what the fields hold kept: a typed text becomes a note of the word on the back,
// and an open note's new text is kept. Nothing kept gives the progress handed in, as it is.
function keep(state, id, at) {
  let progress = state.progress;
  const note = typedNote(state, id, at);
  if (note) progress = { ...progress, notes: withNote(notesOf(progress), note) };
  const text = state.editing?.text.trim();
  if (openNote(state) && !isBlank(text) && text !== state.editing.was.trim()) {
    progress = { ...progress, notes: withText(notesOf(progress), state.editing.id, text, at) };
  }
  return progress;
}

// The text typed into the box, or into the open note when `note` names it. Nothing is saved.
function typeNote(state, action) {
  const text = String(action.text ?? "");
  if (action.note === undefined) return { ...state, typed: text };
  if (!state.editing || action.note !== state.editing.id) return state;
  return { ...state, editing: { ...state.editing, text } };
}

// Adds the typed text as a note of the word on the back, when it is not blank and no note or marker
// of the list has the id.
function addNote(state, id, save, at) {
  const note = typedNote(state, id, at);
  if (!note) return state;
  return savedNotes(state, withNote(notesOf(state.progress), note), save, { ...state, typed: "" });
}

// Opens a text of the word on the back for changing. A marker, a note of another word and an id the
// list does not hold leave the state as it is; an open note is replaced, its typed text dropped.
function changeNote(state, id) {
  const note = notesOf(state.progress).find((n) => n.id === id);
  if (!note || note.word !== state.cards[state.at] || typeof note.text !== "string") return state;
  return { ...state, editing: { id, text: note.text, was: note.text } };
}

// Saves the open note's trimmed text; a blank one leaves the state, an unchanged one closes it.
function saveNote(state, save, at) {
  if (!state.editing) return state;
  if (!openNote(state)) return closed(state);
  const text = state.editing.text.trim();
  if (text === "") return state;
  if (text === state.editing.was.trim()) return closed(state);
  const notes = withText(notesOf(state.progress), state.editing.id, text, at);
  return savedNotes(state, notes, save, closed(state));
}

// Turns the open note into a marker, which is saved; a note the list does not hold is only closed.
function deleteNote(state, save, at) {
  if (!state.editing) return state;
  if (!openNote(state)) return closed(state);
  const notes = withMarker(notesOf(state.progress), state.editing.id, at);
  return savedNotes(state, notes, save, closed(state));
}

// Closes the open note, if there is one, without a save.
function cancelNote(state) {
  return state.editing ? closed(state) : state;
}

// One answer to the card's word, on a back (no other screen has a side). The answer is saved before the next card comes up: when the
// save is refused, or throws, the card stays up with the message and nothing is counted. A typed
// note, or an open note's new text, is saved with the answer.
function answer(state, knew, day, save, moment, id) {
  if (state.side !== "back") return state;
  const progress = keep(state, id, moment);
  const { cards, at, counts } = state;
  const dutch = cards[at];
  const next = answerWord(progress, dutch, knew, day, moment);
  let stored;
  try {
    stored = save(next) === true;
  } catch {
    stored = false;
  }
  if (!stored) return { ...state, message: NOT_SAVED };
  const counted = tally(counts, progress, dutch, knew, next, day);
  if (at + 1 === cards.length) {
    return { screen: "done", of: cards.length, counts: counted, progress: next };
  }
  const rest = closed(state);
  delete rest.typed;
  return { ...rest, at: at + 1, side: "front", message: "", counts: counted, progress: next };
}

// Stopping ends the session where it stands: the number of cards, the counts so far and the progress.
// A typed note is saved first; a save that is refused keeps the card up with the message.
function stop(state, save, at, id) {
  if (state.screen !== "card") return state;
  const progress = keep(state, id, at);
  if (progress !== state.progress && !stored(save, progress))
    return { ...state, message: NOT_SAVED };
  return { screen: "done", of: state.cards.length, counts: state.counts, progress };
}

// The box's presses on the card's back: each writes or closes a note as its function says.
const onBack = (state) => state.screen === "card" && state.side === "back";

function box(state, action, save, at) {
  if (action.to === "typeNote") return typeNote(state, action);
  if (action.to === "addNote") return addNote(state, action.id, save, at);
  if (action.to === "changeNote") return changeNote(state, action.note);
  if (action.to === "saveNote") return saveNote(state, save, at);
  if (action.to === "deleteNote") return deleteNote(state, save, at);
  return cancelNote(state);
}

// The topic Today narrows to. A press only names it: nothing is saved.
function chooseTopic(state, topic) {
  return { ...state, topic };
}

// One setting, saved with the progress like a press does: the message is cleared when it is
// stored, and the progress stays as it was when it is not.
function setting(state, key, value, save) {
  const next = { ...state.progress, settings: { ...state.progress.settings, [key]: value } };
  if (!stored(save, next)) return { ...state, message: NOT_SAVED };
  return { ...state, message: "", progress: next };
}

// The side of the card the words show first: English or Dutch. Any other value gives the state back.
function setFront(state, front, save) {
  if (front !== "English" && front !== "Dutch") return state;
  return setting(state, "front", front, save);
}

// Loads the committed progress the site offers (`data.offer`), on Today, over progress with no words
// or that cannot be read; never over a word, and never over the newer version's progress. It saves
// the offer's progress, with the notes this device holds merged in by id, and opens Today on it, or
// keeps the state with the message.
function loadOffer(state, data, save) {
  const progress = data?.offer?.progress;
  if (!progress || state.screen !== "today") return state;
  if (state.problem && state.problem !== UNREADABLE) return state;
  if (!state.problem && Object.keys(state.progress.words).length > 0) return state;
  const mine = state.problem ? [] : notesOf(state.progress);
  const offered =
    mine.length === 0 ? progress : { ...progress, notes: mergeNotes(mine, notesOf(progress)) };
  const kept = stored(save, offered);
  if (!kept) return { ...state, message: NOT_SAVED };
  return { screen: "today", topic: "", message: "", progress: offered };
}

// Removes saved progress that cannot be read and opens Today on a new one, as a phone with nothing
// saved starts: only on Today, only with that problem; never over the newer version's progress. When
// the new progress is not saved the state stays, with the message.
function restart(state, save) {
  if (state.screen !== "today" || state.problem !== UNREADABLE) return state;
  const fresh = readProgress(null).progress;
  if (!stored(save, fresh)) return { ...state, message: NOT_SAVED };
  return { screen: "today", topic: "", message: "", progress: fresh };
}

// The screen after one tap. A press saves through `save`, which answers true when the progress
// is stored; a problem leaves the others out. `chooseTopic` and `setFront` are Today's. `loadOffer`
// loads the site's offer, which a problem does not leave out; `restart` starts again over unreadable
// progress only. `words` and `search` are the Words screen's, which a problem does not leave out. The
// card's back has the box's presses, which write the note of the word on it; `action.id` names the
// note an answer or a stop keeps. The day is passed in, and `at` is the moment of the press, saved
// with an answered word: this function reads no clock.
export function act(state, action, data, day, save, at) {
  if (state.problem && PRESSES.includes(action.to)) return state;
  if (state.problem && TODAY_PRESSES.includes(action.to)) return state;
  if (action.to === "today") return carry(state, { screen: "today", topic: "", message: "" });
  if (action.to === "words") return carry(state, { screen: "words", search: "" });
  if (action.to === "search") {
    return state.screen === "words" ? { ...state, search: String(action.text ?? "") } : state;
  }
  if (action.to === "loadOffer") return loadOffer(state, data, save);
  if (action.to === "restart") return restart(state, save);
  if (action.to === "chooseTopic") return chooseTopic(state, action.topic);
  if (action.to === "setFront") return setFront(state, action.front, save);
  if (action.to === "start") return begin(state, data, day);
  if (action.to === "turn") return state.screen === "card" ? { ...state, side: "back" } : state;
  if (action.to === "knew" || action.to === "didNot") {
    return answer(state, action.to === "knew", day, save, at, action.id);
  }
  if (action.to === "stop") return stop(state, save, at, action.id);
  if (BOX_PRESSES.includes(action.to)) return onBack(state) ? box(state, action, save, at) : state;
  return carry(state, go(state, action, data));
}
