// Reads the groups of words and the links between words out of the maintainer's sheets, with the
// words of words.csv to check them against. It never throws: a bad row becomes a problem string,
// and the rows that are fine are still read, as in words.js.
import { readTable, rowOf } from "./words.js";

const kinds = ["opposite", "same root", "similar", "easy to confuse"];

// A group is the words of its accepted rows, in the file's order. A group ends once a row of
// another group follows one of its rows, and a row of an ended group is refused.
export function readGroups(text, words) {
  const known = new Set(words.map((w) => w.dutch));
  const table = readTable(text, ["Group", "Dutch"], ["Group", "Dutch"]);
  const problems = [];
  const groups = [];
  const namedBy = new Map();
  const ended = new Set();
  let previous = null;
  for (const { row, cells } of table.rows) {
    const { Group: name, Dutch: dutch } = cells;
    const own = [];
    if (!known.has(dutch)) own.push(`row ${row}: "${dutch}" is not in the word list`);
    // The first row naming a word records it, even when that row has a problem of its own.
    if (namedBy.has(dutch)) {
      own.push(`row ${row}: "${dutch}" is already in group "${namedBy.get(dutch)}"`);
    } else {
      namedBy.set(dutch, name);
    }
    if (ended.has(name)) own.push(`row ${row}: group "${name}" already ended`);
    if (previous !== null && previous !== name) ended.add(previous);
    previous = name;
    problems.push(...own);
    if (own.length > 0) continue;
    const group = groups.find((g) => g.name === name);
    if (group) {
      group.words.push(dutch);
    } else {
      groups.push({ name, words: [dutch] });
    }
  }
  const sorted = [...table.problems, ...problems].sort((a, b) => rowOf(a) - rowOf(b));
  return { groups, problems: sorted };
}

// One [form], not empty, and nothing else in square brackets.
const oneForm = /^[^[\]]*\[([^[\]]*)\][^[\]]*$/;

// The problems of a row's Sentence and Other (the spec's "The sentences, exactly").
function sentenceProblems(row, kind, sentence, other) {
  const problems = [];
  const form = sentence.match(oneForm)?.[1].trim() ?? "";
  if (sentence !== "" && form === "") problems.push(`row ${row}: Sentence needs one [form]`);
  if ((sentence === "") !== (other === "")) {
    problems.push(`row ${row}: Sentence and Other go together`);
  }
  if (form !== "" && other === form) problems.push(`row ${row}: Other is the right form`);
  if (sentence !== "" && kind !== "easy to confuse") {
    problems.push(`row ${row}: only "easy to confuse" has a Sentence`);
  }
  return problems;
}

// A link is a pair of words of the list with a kind, given once; a word is not linked to itself.
export function readLinks(text, words) {
  const known = new Set(words.map((w) => w.dutch));
  const table = readTable(
    text,
    ["From", "To", "Kind"],
    ["From", "To", "Kind", "Note", "Sentence", "Other"],
  );
  const problems = [];
  const links = [];
  const firstRow = new Map();
  for (const { row, cells } of table.rows) {
    const { From: from, To: to, Kind: kind } = cells;
    const own = [];
    if (!known.has(from)) own.push(`row ${row}: "${from}" is not in the word list`);
    if (from !== to && !known.has(to)) own.push(`row ${row}: "${to}" is not in the word list`);
    if (!kinds.includes(kind)) own.push(`row ${row}: unknown Kind "${kind}"`);
    if (from === to) own.push(`row ${row}: "${from}" is linked to itself`);
    if (from !== to) {
      // The first row naming a pair records it, even when that row is refused.
      const pair = [from, to].sort().join("\n");
      if (firstRow.has(pair)) {
        own.push(
          `row ${row}: "${from}" and "${to}" are already linked in row ${firstRow.get(pair)}`,
        );
      } else {
        firstRow.set(pair, row);
      }
    }
    own.push(...sentenceProblems(row, kind, cells.Sentence, cells.Other));
    problems.push(...own);
    if (own.length > 0) continue;
    links.push({
      from,
      to,
      kind,
      note: cells.Note,
      sentence: cells.Sentence,
      other: cells.Other,
    });
  }
  const sorted = [...table.problems, ...problems].sort((a, b) => rowOf(a) - rowOf(b));
  return { links, problems: sorted };
}

// The topics of the groups, in the order their first group has in `groups`. Each topic lists its
// groups in their order, with the number of words of each. A group's topic is the topic of its
// first word in `words`, "" when the word list does not have that word.
export function topicsOf(groups, words) {
  const topicOf = new Map(words.map((w) => [w.dutch, w.topic]));
  const topics = new Map();
  for (const group of groups) {
    const topic = topicOf.get(group.words[0]) ?? "";
    if (!topics.has(topic)) topics.set(topic, []);
    topics.get(topic).push({ name: group.name, count: group.words.length });
  }
  return [...topics].map(([topic, list]) => ({ topic, groups: list }));
}

// The pairs drawn in a group: `pairs` the links whose two words are both in the group, in the
// links file's order, and `alone` the group's words that no pair holds, in the group's order.
export function groupMap(group, links) {
  const inside = new Set(group.words);
  const pairs = links.filter((link) => inside.has(link.from) && inside.has(link.to));
  const linked = new Set(pairs.flatMap((link) => [link.from, link.to]));
  const alone = group.words.filter((dutch) => !linked.has(dutch));
  return { pairs, alone };
}

// The words linked to `dutch`, from either side of a link, in the links file's order, each with
// the kind and the note of its link. Across groups too: a link does not need both words in one
// group.
export function neighbours(dutch, links) {
  return links
    .filter((link) => link.from === dutch || link.to === dutch)
    .map((link) => ({
      dutch: link.from === dutch ? link.to : link.from,
      kind: link.kind,
      note: link.note,
    }));
}
