// Each screen of the page as text (plan: each screen as text, from the state). Pure: the page
// writes what these return, and nothing here reads the page, the clock or the storage.
import { groupMap, neighbours, topicsOf } from "./links.js";
import { answerWord, INTERVALS, pairKey, readyPairs, rightForm, today } from "./schedule.js";
import { backupView } from "./backup-view.js";
import { wordsView } from "./words-view.js";
import { offerView, unreadableView } from "./offer-view.js";
export { backupView, wordsView };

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
// as a box with the kind of its link, and a button to the next word of its group when it has one.
export function wordView(dutch, data) {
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
  return `<button class="back" data-to="back">Back</button><div class="word box ${cls}"><h2 lang="nl">${escape(dutch)}</h2><p class="english">${english}</p>${example}</div>${near}${next}`;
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

// The two words of a link side by side, each with its English and example, then its note. A word
// the list does not hold has no English and no example.
function sideBySide(link, byDutch) {
  const side = (dutch) => {
    const { word, english } = looks(dutch, byDutch);
    const { example: text = "" } = word ?? {};
    const shown = text === "" ? "" : `<p class="example" lang="nl">${escape(text)}</p>`;
    return `<div class="side"><h3 lang="nl">${escape(dutch)}</h3><p class="english">${english}</p>${shown}</div>`;
  };
  const note = link.note ? `<p class="note">${escape(link.note)}</p>` : "";
  return `<div class="both">${side(link.from)}${side(link.to)}</div>${note}`;
}

// One choice of the drill: a form and the word it is of. Both choices are written by this function.
function choiceView(form, dutch) {
  return `<button class="choice" data-to="choose" data-form="${escape(form)}"><span lang="nl">${escape(form)}</span> <span class="word" lang="nl">${escape(dutch)}</span></button>`;
}

// The drill on one pair: the sentence with its gap and the two forms in Dutch order. After the
// answer, whether it was right, the whole sentence, both words side by side and Next.
export function pairView(state, data) {
  const byDutch = new Map(data.words.map((word) => [word.dutch, word]));
  const link = data.links.find((l) => pairKey(l) === state.pairs[state.at]);
  const form = rightForm(link);
  const place = `<p class="place">Pair ${state.at + 1} of ${state.pairs.length}</p>`;
  const message = state.message !== "" ? `<p class="message">${escape(state.message)}</p>` : "";
  if (state.chosen === "") {
    const gap = link.sentence.replace(/\[[^\]]*\]/, "____");
    const choices = [
      [form, link.from],
      [link.other, link.to],
    ]
      .sort(([a], [b]) => a.localeCompare(b, "nl"))
      .map(([f, dutch]) => choiceView(f, dutch))
      .join("");
    return `${place}<p class="sentence" lang="nl">${escape(gap)}</p>${message}${choices}`;
  }
  const verdict = state.chosen === form ? `Right: it is ${form}.` : `Not this one: it is ${form}.`;
  const sentence = link.sentence.replace(/[[\]]/g, "");
  return `${place}<p class="verdict">${escape(verdict)}</p><p class="sentence" lang="nl">${escape(sentence)}</p>${sideBySide(link, byDutch)}${message}<button class="next" data-to="nextPair">Next</button>`;
}

// The two words of a link as the Pairs screen writes them, each in lang="nl".
function pairWords(link) {
  return `<span lang="nl">${escape(link.from)}</span> – <span lang="nl">${escape(link.to)}</span>`;
}

// The Pairs screen: the pairs ready to compare with the button that starts it, then the pairs that
// both fit (easy to confuse, with no sentence), each a button that opens the two side by side.
export function pairsView(state, data, day) {
  const { problem, progress } = state;
  if (problem) return `<p class="problem">${escape(problem)}</p>`;
  const ready = readyPairs(data, progress, day);
  const readyText =
    ready.length > 0
      ? `<ul class="ready">${ready.map((link) => `<li>${pairWords(link)}</li>`).join("")}</ul><button class="compare" data-to="compare">Compare them</button>`
      : `<p class="none">No pair is ready. A pair is ready when you know both words.</p>`;
  const fits = data.links.filter((link) => link.kind === "easy to confuse" && !link.sentence);
  const both =
    fits.length > 0
      ? `<h2>Both can fit</h2>${fits.map((link) => `<button class="both-pair" data-to="both" data-name="${escape(pairKey(link))}">${pairWords(link)}</button>`).join("")}`
      : "";
  return `<h2>Ready to compare</h2>${readyText}${both}`;
}

// The two words of a pair that both fit, side by side, and a button back to the Pairs screen.
export function bothView(state, data) {
  const byDutch = new Map(data.words.map((word) => [word.dutch, word]));
  const link = data.links.find((l) => !l.sentence && pairKey(l) === state.name);
  return `<button class="back" data-to="pairs">Back</button>${sideBySide(link, byDutch)}`;
}

// What a screen is about, on the blue sign of the mockups: a card's word, or the words to repeat.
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

// A card's screen: the front shows the English, or the word when the setting is Dutch; the back shows
// the word, its cells that are filled, its linked words as text, and the buttons that answer it.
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
  const shown = `<h2 class="dutch" lang="nl">${escape(dutch)}</h2><p class="english">${english}</p>${cells}${near}`;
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
// topics, the counts with their names, the start, the next group, the boxes, the settings and, once
// a word is started, the download of the progress; or, with a problem, what unreadableView draws.
export function todayView(state, data, day) {
  const { problem, progress, topic, message } = state;
  if (problem) return unreadableView(state, data);
  const t = today(data, progress, day, topic);
  const shown = message !== "" ? `<p class="message">${escape(message)}</p>` : "";
  const hasWord = Object.keys(progress.words).length > 0;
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
      : "";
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
  const backup = hasWord
    ? `<p class="only-here">Your progress is only on this phone.</p><button class="save-backup" data-to="saveBackup">Download my progress</button>`
    : "";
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
// Maps for the maps, a group and a word, Pairs for the pairs and a pair's both screen, Backup for the
// Backup screen, Words for the Words screen. Only the tab of the screen carries aria-current.
const tabOf = {
  today: "today",
  done: "today",
  maps: "maps",
  group: "maps",
  word: "maps",
  pairs: "pairs",
  both: "pairs",
  backup: "backup",
  words: "words",
};

function tabsView(screen) {
  const current = (tab) => (tabOf[screen] === tab ? ' aria-current="page"' : "");
  return `<nav class="tabs"><button class="tab" data-to="today"${current("today")}>Today</button><button class="tab" data-to="maps"${current("maps")}>Maps</button><button class="tab" data-to="pairs"${current("pairs")}>Pairs</button><button class="tab" data-to="words"${current("words")}>Words</button><button class="tab" data-to="backup"${current("backup")}>Backup</button></nav>`;
}

// The body of a screen other than the card and the pair.
function screenView(state, data, day) {
  if (state.screen === "today") return todayView(state, data, day);
  if (state.screen === "pairs") return pairsView(state, data, day);
  if (state.screen === "both") return bothView(state, data);
  if (state.screen === "group") return groupView(state.name, data);
  if (state.screen === "word") return wordView(state.dutch, data);
  if (state.screen === "done") return doneView(state);
  if (state.screen === "words") return wordsView(state, data, day);
  if (state.screen === "backup") return backupView(state);
  return mapsView(data);
}

// The page: the card alone, the pair alone, or the tabs and the screen the state names.
export function pageView(state, data, day) {
  if (state.screen === "card") return cardView(state, data);
  if (state.screen === "pair") return pairView(state, data);
  return tabsView(state.screen) + screenView(state, data, day);
}
