// The day and the box rules: how far a word moves on each answer, and the day it is due again.
// Days are YYYY-MM-DD strings and are counted in UTC, so the answer does not depend on the
// time zone the phone is set to. The day is always passed in: this module reads no clock.

import { readBackup, readProgress } from "./progress.js";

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
// object, and every word and field the answer does not name is copied over as it was.
export function answerWord(progress, dutch, knew, day) {
  const prev = progress.words?.[dutch];
  const box = knew ? (prev ? Math.min(prev.box + 1, 5) : 1) : 1;
  const misses = knew ? (prev ? prev.misses : 0) : (prev ? prev.misses : 0) + 1;
  const due = addDays(day, INTERVALS[box]);
  const started = prev?.started ?? day;
  return {
    ...progress,
    words: { ...progress.words, [dutch]: { ...prev, box, due, misses, started } },
  };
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

// One key for the two words of a link, the same both ways round. JSON of the sorted pair, so
// no word, whatever it holds, makes two pairs share a key.
export function pairKey(link) {
  return JSON.stringify([link.from, link.to].sort());
}

// The links ready to drill on a day, in the links file's order: `easy to confuse`, with a
// sentence, both words in the word list and in box 2 or higher, the pair new or due.
export function readyPairs(data, progress, day) {
  const known = new Set(data.words.map((w) => w.dutch));
  const ready = (word) => known.has(word) && progress.words?.[word]?.box >= 2;
  return data.links.filter((link) => {
    if (link.kind !== "easy to confuse" || !link.sentence) return false;
    if (!ready(link.from) || !ready(link.to)) return false;
    const pair = progress.pairs?.[pairKey(link)];
    return !pair || pair.due <= day;
  });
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

// The progress after one answer of a pair. The pair moves in its own box with the words'
// intervals; a wrong answer also puts the link's From word, the right form, back in box 1.
export function answerPair(progress, link, right, day) {
  const key = pairKey(link);
  const prev = progress.pairs?.[key];
  const box = right && prev ? Math.min(5, prev.box + 1) : 1;
  const misses = (prev ? prev.misses : 0) + (right ? 0 : 1);
  const due = addDays(day, INTERVALS[box]);
  const pairs = { ...progress.pairs, [key]: { ...prev, box, due, misses } };
  if (right) return { ...progress, pairs };
  const words = {
    ...progress.words,
    [link.from]: { ...progress.words?.[link.from], box: 1, due: addDays(day, 1) },
  };
  return { ...progress, pairs, words };
}

// The screen after one tap. A word's group is the group of `data.groups` that holds it: `next`
// goes round that group's words, and `back` goes to the group or, for a word in none, the list.
// `pairs` gives the Pairs screen, and `both` a pair whose link has no sentence. A name or a word
// that `data` does not hold leaves the state as it is.
export function go(state, action, data) {
  const group = data.groups.find((g) => g.words.includes(state.dutch));
  if (action.to === "maps") return { screen: "maps" };
  if (action.to === "pairs") return { screen: "pairs" };
  if (action.to === "both") {
    const link = data.links.find((l) => !l.sentence && pairKey(l) === action.name);
    return link ? { screen: "both", name: action.name } : state;
  }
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

// The presses: the taps that change a session or a drill. A problem leaves all of them out.
const PRESSES = ["start", "turn", "knew", "didNot", "stop", "compare", "choose", "nextPair"];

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

// Whether `save` stored the drill's answer `next`: a save that throws, or answers anything but true,
// did not. (`answer` keeps its own, which Day 4's breaks name.)
function stored(save, next) {
  try {
    return save(next) === true;
  } catch {
    return false;
  }
}

// One answer to the card's word, on a back (no other screen has a side). The answer is saved before the next card comes up: when the
// save is refused, or throws, the card stays up with the message and nothing is counted.
function answer(state, knew, day, save) {
  if (state.side !== "back") return state;
  const { progress, cards, at, counts } = state;
  const dutch = cards[at];
  const next = answerWord(progress, dutch, knew, day);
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
  return { ...state, at: at + 1, side: "front", message: "", counts: counted, progress: next };
}

// Stopping ends the session where it stands: the number of cards, the counts so far and the progress.
function stop(state) {
  if (state.screen !== "card") return state;
  return { screen: "done", of: state.cards.length, counts: state.counts, progress: state.progress };
}

// The form a pair's sentence wants: the text between its brackets, trimmed.
export function rightForm(link) {
  return link.sentence.slice(link.sentence.indexOf("[") + 1, link.sentence.indexOf("]")).trim();
}

// The drill on the pairs ready on the day, the first one shown; the Pairs screen when none is ready.
function compare(state, data, day) {
  const pairs = readyPairs(data, state.progress, day).map(pairKey);
  if (pairs.length === 0) return { screen: "pairs", progress: state.progress };
  return { screen: "pair", pairs, at: 0, chosen: "", message: "", progress: state.progress };
}

// The answer to the pair shown, with the form pressed: right when it is the link's right form, and
// the link's other form is wrong. The answer is saved first: when the save is refused, the pair
// stays unanswered with the message.
function choose(state, form, data, day, save) {
  // Off the drill there is no `chosen`, so only an unanswered drill goes on.
  if (state.chosen !== "") return state;
  const link = data.links.find((l) => pairKey(l) === state.pairs[state.at]);
  if (!link || (form !== rightForm(link) && form !== link.other)) return state;
  const next = answerPair(state.progress, link, form === rightForm(link), day);
  if (!stored(save, next)) return { ...state, message: NOT_SAVED };
  return { ...state, chosen: form, message: "", progress: next };
}

// The pair after the one answered; after the last, the Pairs screen.
function nextPair(state) {
  if (state.screen !== "pair" || state.chosen === "") return state;
  if (state.at + 1 === state.pairs.length) return { screen: "pairs", progress: state.progress };
  return { ...state, at: state.at + 1, chosen: "", message: "" };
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

// The Backup screen's presses. A problem does not leave them out: loading a backup is how a page
// with one is put back in use. Picking a file reads it and saves nothing; keeping drops it;
// replacing saves its progress and opens Today on it, or keeps the screen with the message.
function pickBackup(state, text) {
  if (state.screen !== "backup") return state;
  return { ...state, picked: readBackup(text) };
}

function keep(state) {
  if (state.screen !== "backup") return state;
  const next = { ...state };
  delete next.picked;
  return next;
}

function replace(state, save) {
  const progress = state.screen === "backup" ? state.picked?.progress : undefined;
  if (!progress) return state;
  if (!stored(save, progress)) return { ...state, message: NOT_SAVED };
  return { screen: "today", topic: "", message: "", progress };
}

// Loads the committed progress the site offers (`data.offer`), on Today, over progress with no words
// or that cannot be read; never over a word, and never over the newer version's progress. It saves
// the offer's progress and opens Today on it, or keeps the state with the message.
function loadOffer(state, data, save) {
  const progress = data?.offer?.progress;
  if (!progress || state.screen !== "today") return state;
  if (state.problem && state.problem !== UNREADABLE) return state;
  if (!state.problem && Object.keys(state.progress.words).length > 0) return state;
  const kept = stored(save, progress);
  if (!kept) return { ...state, message: NOT_SAVED };
  return { screen: "today", topic: "", message: "", progress };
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
// is stored; a problem leaves the others out. `compare`, `choose` and `nextPair` run the drill;
// `chooseTopic` and `setFront` are Today's. `loadOffer` loads the site's offer, which a problem does
// not leave out; `restart` starts again over unreadable progress only. `backup`, `pickBackup`, `keep`
// and `replace` are the Backup screen's, and `words` and `search` the Words screen's, which a problem
// does not leave out. The day is passed in: this function reads no clock.
export function act(state, action, data, day, save) {
  if (state.problem && PRESSES.includes(action.to)) return state;
  if (state.problem && TODAY_PRESSES.includes(action.to)) return state;
  if (action.to === "today") return carry(state, { screen: "today", topic: "", message: "" });
  if (action.to === "backup") return carry(state, { screen: "backup", message: "" });
  if (action.to === "words") return carry(state, { screen: "words", search: "" });
  if (action.to === "search") {
    return state.screen === "words" ? { ...state, search: String(action.text ?? "") } : state;
  }
  if (action.to === "pickBackup") return pickBackup(state, action.text);
  if (action.to === "keep") return keep(state);
  if (action.to === "replace") return replace(state, save);
  if (action.to === "loadOffer") return loadOffer(state, data, save);
  if (action.to === "restart") return restart(state, save);
  if (action.to === "chooseTopic") return chooseTopic(state, action.topic);
  if (action.to === "setFront") return setFront(state, action.front, save);
  if (action.to === "start") return begin(state, data, day);
  if (action.to === "turn") return state.screen === "card" ? { ...state, side: "back" } : state;
  if (action.to === "knew" || action.to === "didNot") {
    return answer(state, action.to === "knew", day, save);
  }
  if (action.to === "stop") return stop(state);
  if (action.to === "compare") return compare(state, data, day);
  if (action.to === "choose") return choose(state, action.form, data, day, save);
  if (action.to === "nextPair") return nextPair(state);
  return carry(state, go(state, action, data));
}
