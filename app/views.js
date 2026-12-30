// Each screen of the page as text (plan: each screen as text, from the state). Pure: the page
// writes what these return, and nothing here reads the page, the clock or the storage.
import { groupMap, neighbours, topicsOf } from "./links.js";
import { answerWord, INTERVALS, today } from "./schedule.js";
import { wordsView } from "./words-view.js";
import { offerView, unreadableView } from "./offer-view.js";
import { loginView } from "./login-view.js";
export { wordsView };

// The text of a cell from a file, escaped so that it cannot open a tag or end an attribute: & first,
// so that the escapes of the others are not escaped again.
function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// The class that colours a word's box by its Category; a category the list does not name is an expression.
const categoryClasses = new Map([
  ["Verb", "verb"],
  ["Noun", "noun"],
  ["Adjective", "adj"],
  ["Adverb", "adv"],
  ["Expression", "expr"],
  ["Linking word", "link"],
  ["Preposition", "link"],
  ["Sentence pattern", "sent"],
]);

// The class that draws a line by its Kind; a kind the sheet refuses is drawn as similar.
const kindClasses = new Map([
  ["opposite", "opposite"],
  ["similar", "similar"],
  ["same root", "same-root"],
  ["easy to confuse", "confuse"],
]);

// The kinds whose line carries an arrow.
const arrowed = new Set(["opposite", "easy to confuse"]);

// The heading and one line for each problem of the sheets, each escaped.
export function problemView(problems) {
  const items = problems.map((problem) => `<li class="problem">${escape(problem)}</li>`);
  return `<h2>The words could not be read</h2><ul class="problems">${items.join("")}</ul>`;
}

// The count of a group's words in its button: `1 word` for one, else the number of words.
function countText(count) {
  return count === 1 ? "1 word" : `${count} words`;
}

// The button that opens a group from the list of topics.
function groupButton({ name, count }) {
  const label = escape(name);
  return `<button class="group" data-to="group" data-name="${label}">${label} <span class="count">${countText(count)}</span></button>`;
}

// The list of topics and groups: the counts line, then each topic once above its groups.
export function mapsView({ words, groups, links }) {
  const counts = `<p class="counts">${words.length} words, ${groups.length} groups, ${links.length} links</p>`;
  const topics = topicsOf(groups, words).map(
    ({ topic, groups: inTopic }) =>
      `<section class="topic"><h2>${escape(topic)}</h2>${inTopic.map(groupButton).join("")}</section>`,
  );
  return counts + topics.join("");
}

// The word the list holds for a Dutch text, with the class of its box and its English. A word the
// list does not hold has no English and no Category, so it has none and is drawn as an expression.
function looks(dutch, byDutch) {
  const word = byDutch.get(dutch);
  const cls = categoryClasses.get(word?.category) ?? "expr";
  const english = escape(word?.english ?? "");
  return { word, cls, english };
}

// A word as a box: its Dutch, its English and its colour, with `before` written ahead of its Dutch
// and `after` after its English.
function box(dutch, byDutch, before = "", after = "") {
  const { cls, english } = looks(dutch, byDutch);
  return `<button class="box ${cls}" data-to="word" data-dutch="${escape(dutch)}">${before}<span lang="nl">${escape(dutch)}</span> <span class="english">${english}</span>${after}</button>`;
}

// A word's Example as its box on the group map writes it under the English, or nothing when the
// word has none or the list does not hold it.
function exampleIn(dutch, byDutch) {
  const said = byDutch.get(dutch)?.example ?? "";
  return said === "" ? "" : `<span class="example" lang="nl">${escape(said)}</span>`;
}

// A word's box on the group map, with its Example under the English.
function groupBox(dutch, byDutch) {
  return box(dutch, byDutch, "", exampleIn(dutch, byDutch));
}

// The kind of a link or a neighbour, written on the line between two boxes.
function lineOf(link) {
  const cls = kindClasses.get(link.kind) ?? "similar";
  const arrow = arrowed.has(link.kind) ? "↔ " : "";
  return `<span class="line ${cls}">${arrow}${escape(link.kind)}</span>`;
}

// One pair of a group: two boxes with its kind written on the line between them.
function linkView(link, byDutch) {
  return `<div class="pair">${groupBox(link.from, byDutch)}${lineOf(link)}${groupBox(link.to, byDutch)}</div>`;
}

// A word's screen: a back button, the word with its English and example, each word linked to it
// as a box with the kind of its link, and a button to the next word of its group when it has one. With
// the page's state, and a progress in it, the word's box of notes comes after the word, and the page's
// message after the box; without them the screen is as it was before the box.
export function wordView(dutch, data, state) {
  const byDutch = new Map(data.words.map((word) => [word.dutch, word]));
  const { word, cls, english } = looks(dutch, byDutch);
  const example = word?.example ? `<p class="example" lang="nl">${escape(word.example)}</p>` : "";
  const linked = neighbours(dutch, data.links).map((n) => box(n.dutch, byDutch, lineOf(n) + " "));
  const near =
    linked.length > 0
      ? `<div class="neighbours">${linked.join("")}</div>`
      : `<p class="none">No linked words.</p>`;
  const grouped = data.groups.some((g) => g.words.includes(dutch));
  const next = grouped ? `<button class="next" data-to="next">Next word</button>` : "";
  const message = state?.message ? `<p class="message">${escape(state.message)}</p>` : "";
  const notes = state?.progress ? `${myNotesView(state, dutch)}${message}` : "";
  return `<button class="back" data-to="back">Back</button><div class="word box ${cls}"><h2 lang="nl">${escape(dutch)}</h2><p class="english">${english}</p>${example}</div>${notes}${near}${next}`;
}

// A group's map: a back button, the group's name, each pair of the group's links, then the
// words the group holds with no link inside it, each in a box with its example.
export function groupView(name, data) {
  const group = data.groups.find((g) => g.name === name) ?? { name, words: [] };
  const byDutch = new Map(data.words.map((word) => [word.dutch, word]));
  const { pairs, alone } = groupMap(group, data.links);
  const drawn = pairs.map((link) => linkView(link, byDutch)).join("");
  const loose =
    alone.length > 0
      ? `<div class="alone">${alone.map((dutch) => groupBox(dutch, byDutch)).join("")}</div>`
      : "";
  return `<button class="back" data-to="maps">Back</button><h2>${escape(name)}</h2>${drawn}${loose}`;
}

// What a screen is about, on its sign: a card's word, or the words to repeat.
function sign(inside) {
  return `<section class="sign">${inside}</section>`;
}

// The box a Knew it leads to, written as the days it waits. The box does not depend on the day, so
// answerWord gets a fixed one.
function knewWhen(progress, dutch) {
  const { box } = answerWord(progress, dutch, true, "2000-01-01").words[dutch];
  const days = INTERVALS[box];
  return days === 1 ? "back tomorrow" : `back in ${days} days`;
}

// The box of a card's back and of a word's page (the spec's "The box"): the notes of the word that
// have a text, in the order of their id, the open one as its field, Save, Delete and Cancel, then the field of a new note with
// what was typed. Markers and other words' notes are not shown; with none, there is no list.
function myNotesView({ progress, typed = "", editing }, dutch) {
  const notes = (progress.notes ?? [])
    .filter((n) => n.word === dutch && typeof n.text === "string")
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const item = (n) =>
    editing?.id === n.id
      ? `<li><textarea data-to="typeNote" data-note="${escape(n.id)}" aria-label="This note">${escape(editing.text)}</textarea><button data-to="saveNote">Save</button><button data-to="deleteNote">Delete</button><button data-to="cancelNote">Cancel</button></li>`
      : `<li><p class="my-note">${escape(n.text)}</p><button data-to="changeNote" data-note="${escape(n.id)}">Change</button></li>`;
  const list = notes.length === 0 ? "" : `<ul class="my-list">${notes.map(item).join("")}</ul>`;
  return `<section class="my-notes"><h3>My notes</h3>${list}<textarea data-to="typeNote" aria-label="A new note">${escape(typed)}</textarea><button data-to="addNote">Add note</button></section>`;
}

// A card's screen: the front shows the English, or the word when the setting is Dutch; the back shows
// the word, its cells that are filled, the box of its notes, its linked words as text, and the buttons
// that answer it.
export function cardView(state, data) {
  const { cards, due, at, side, message, progress } = state;
  const dutch = cards[at];
  const byDutch = new Map(data.words.map((word) => [word.dutch, word]));
  const { word, english } = looks(dutch, byDutch);
  const { example = "", grammar = "", notes = "" } = word ?? {};
  const place =
    at < due
      ? `<p class="place">Repeating ${at + 1} of ${due}</p>`
      : `<p class="place">New word ${at - due + 1}</p>`;
  const notice = message === "" ? "" : `<p class="message">${escape(message)}</p>`;
  const stop = `<button class="stop" data-to="stop">Stop</button>`;
  const turn = `<button class="turn" data-to="turn">Turn</button>`;
  if (side === "front" && progress.settings.front === "Dutch")
    return `${place}${sign(`<h2 class="dutch" lang="nl">${escape(dutch)}</h2>`)}${notice}${turn}${stop}`;
  if (side === "front") {
    return `${place}${sign(`<p class="english">${english}</p>`)}${notice}${turn}${stop}`;
  }
  const cells = [
    example === "" ? "" : `<h3>Example</h3><p class="example" lang="nl">${escape(example)}</p>`,
    grammar === "" ? "" : `<h3>Grammar</h3><p class="grammar">${escape(grammar)}</p>`,
    notes === "" ? "" : `<h3>Notes</h3><p class="notes">${escape(notes)}</p>`,
  ].join("");
  const links = data.links;
  const linked = neighbours(dutch, links);
  const near =
    linked.length === 0
      ? ""
      : `<h3>Linked words</h3><ul class="linked">${linked
          .map(
            (n) =>
              `<li><span class="kind">${escape(n.kind)}</span> <span class="dutch" lang="nl">${escape(n.dutch)}</span> <span class="english">${escape(byDutch.get(n.dutch)?.english ?? "")}</span>${n.note ? ` <span class="note">${escape(n.note)}</span>` : ""}</li>`,
          )
          .join("")}</ul>`;
  const knew = `<button class="knew" data-to="knew">Knew it <span class="when">${knewWhen(progress, dutch)}</span></button>`;
  const didNot = `<button class="didnot" data-to="didNot">Did not <span class="when">back tomorrow</span></button>`;
  const shown = `<h2 class="dutch" lang="nl">${escape(dutch)}</h2><p class="english">${english}</p>${cells}${myNotesView(state, dutch)}${near}`;
  return `${place}${sign(shown)}${notice}${didNot}${knew}${stop}`;
}

// The end of a session: the five counts of its answers, or that nothing was due to practise.
export function doneView({ of, counts }) {
  if (of === 0) return `<p class="done">Nothing to practise today.</p>`;
  const rows = [
    ["Knew it", counts.knew],
    ["Did not", counts.didNot],
    ["Back tomorrow", counts.tomorrow],
    ["Back later", counts.later],
    ["New words started", counts.started],
  ];
  const lines = rows.map(([label, n]) => `<li>${label}: ${countText(n)}</li>`);
  return `<h2>End of the session</h2><ul class="done">${lines.join("")}</ul>`;
}

// A count with its noun: `1 word`, `0 words`, `2 words`.
function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

// The Today screen: the message, the offer of the committed progress when there is no word, the
// topics, the counts with their names, the start, the next group, the boxes, the settings, the login
// section (loginView, or with no login the sentence that the progress is only on this phone), and,
// once a word is started or a note written, the download of the progress; or, with a problem, what
// unreadableView draws.
export function todayView(state, data, day) {
  const { problem, progress, topic, message } = state;
  if (problem) return unreadableView(state, data);
  const t = today(data, progress, day, topic);
  const shown = message !== "" ? `<p class="message">${escape(message)}</p>` : "";
  const hasWord = Object.keys(progress.words).length > 0;
  const kept = hasWord || (progress.notes ?? []).length > 0;
  const offer = data.offer && !hasWord ? offerView(data.offer) : "";
  const topics = [...new Set(data.words.map((w) => w.topic))].filter((x) => x !== "");
  const choices = [["", "All topics"], ...topics.map((x) => [x, x])].map(
    ([value, label]) =>
      `<option value="${escape(value)}"${value === topic ? " selected" : ""}>${escape(label)}</option>`,
  );
  const topicList = `<label class="topic">Topic <select data-to="chooseTopic">${choices.join("")}</select></label>`;
  const due = `<p class="due">${plural(t.due, "word", "words")} to repeat</p>`;
  const started = `<p class="started">${plural(t.started, "new word", "new words")} started today</p>`;
  const start =
    t.due + t.notStarted > 0
      ? `<button class="start" data-to="start">Start repeating</button>`
      : `<p class="nothing">Nothing to practise ${topic ? "in this topic " : ""}today.</p>`;
  const next =
    t.next === null
      ? ""
      : `<section class="panel"><p class="next">Next: ${escape(t.next.name)}, ${plural(t.next.size, "word", "words")}, ${t.next.notStarted} not started</p><button class="group" data-to="group" data-name="${escape(t.next.name)}">Open its map</button></section>`;
  const boxes = `<ul class="boxes">${t.boxes.map((n, i) => `<li>Box ${i + 1}: ${n}</li>`).join("")}</ul>`;
  const notStarted = `<p class="not-started">${plural(t.notStarted, "word", "words")} not started</p>`;
  const front = progress.settings.front;
  const frontButton = (side) =>
    `<button class="front" data-to="setFront" data-front="${side}" aria-pressed="${front === side}">${side}</button>`;
  const setting = `<p class="front">Card front ${frontButton("English")}${frontButton("Dutch")}</p>`;
  const login = data.login ?? null;
  const only =
    login === null && kept ? `<p class="only-here">Your progress is only on this phone.</p>` : "";
  const section = login === null ? "" : loginView(login);
  const download = kept
    ? `<button class="save-backup" data-to="saveBackup">Download my progress</button>`
    : "";
  const backup = only + section + download;
  return [
    shown,
    offer,
    topicList,
    sign(due + started + start),
    next,
    boxes,
    notStarted,
    setting,
    backup,
  ].join("");
}

// The screen that holds each tab's button: Today for the Today screen and the end of a session,
// Maps for the maps, a group and a word, Words for the Words screen; any other screen marks no tab.
// Only the tab of the screen carries aria-current.
const tabOf = {
  today: "today",
  done: "today",
  maps: "maps",
  group: "maps",
  word: "maps",
  words: "words",
};

function tabsView(screen) {
  const current = (tab) => (tabOf[screen] === tab ? ' aria-current="page"' : "");
  return `<nav class="tabs"><button class="tab" data-to="today"${current("today")}>Today</button><button class="tab" data-to="maps"${current("maps")}>Maps</button><button class="tab" data-to="words"${current("words")}>Words</button></nav>`;
}

// The body of a screen other than the card.
function screenView(state, data, day) {
  if (state.screen === "today") return todayView(state, data, day);
  if (state.screen === "group") return groupView(state.name, data);
  if (state.screen === "word") return wordView(state.dutch, data, state);
  if (state.screen === "done") return doneView(state);
  if (state.screen === "words") return wordsView(state, data, day);
  return mapsView(data);
}

// The page: the card alone, or the tabs and the screen the state names.
export function pageView(state, data, day) {
  if (state.screen === "card") return cardView(state, data);
  return tabsView(state.screen) + screenView(state, data, day);
}
