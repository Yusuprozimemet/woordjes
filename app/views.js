// Each screen of the page as text (plan: each screen as text, from the state). Pure: the page
// writes what these return, and nothing here reads the page, the clock or the storage.
import { groupMap, neighbours, topicsOf } from "./links.js";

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

// A word as a box: its Dutch, its English and its colour, with `before` written ahead of its Dutch.
function box(dutch, byDutch, before = "") {
  const { cls, english } = looks(dutch, byDutch);
  return `<button class="box ${cls}" data-to="word" data-dutch="${escape(dutch)}">${before}<span lang="nl">${escape(dutch)}</span> <span class="english">${english}</span></button>`;
}

// The kind of a link or a neighbour, written on the line between two boxes.
function lineOf(link) {
  const cls = kindClasses.get(link.kind) ?? "similar";
  const arrow = arrowed.has(link.kind) ? "↔ " : "";
  return `<span class="line ${cls}">${arrow}${escape(link.kind)}</span>`;
}

// One pair of a group: two boxes with its kind written on the line between them.
function pairView(link, byDutch) {
  return `<div class="pair">${box(link.from, byDutch)}${lineOf(link)}${box(link.to, byDutch)}</div>`;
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
// words the group holds with no link inside it, each in a box.
export function groupView(name, data) {
  const group = data.groups.find((g) => g.name === name) ?? { name, words: [] };
  const byDutch = new Map(data.words.map((word) => [word.dutch, word]));
  const { pairs, alone } = groupMap(group, data.links);
  const drawn = pairs.map((link) => pairView(link, byDutch)).join("");
  const loose =
    alone.length > 0
      ? `<div class="alone">${alone.map((dutch) => box(dutch, byDutch)).join("")}</div>`
      : "";
  return `<button class="back" data-to="maps">Back</button><h2>${escape(name)}</h2>${drawn}${loose}`;
}
