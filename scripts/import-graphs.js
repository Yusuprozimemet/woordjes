// The import of the maintainer's Mermaid graphs into the two word files. It is run once: it reads
// docs/word-graphs.md, which stays the source, and writes groups.csv and links.csv into a folder.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const USAGE = "usage: node scripts/import-graphs.js <graphs.md> <folder>";
const EASY_TOPIC = "Easy to confuse";
const EASY = "easy to confuse";
const KINDS = { "<-->": "opposite", "<-.->": EASY, "-.-": "same root", "---": "similar" };
const BOX = /^(\w+)\["(.*)"\](?::::(\w+))?$/;
const LINK = /^(\w+)\s+(<-->|<-\.->|-\.-|---)\|(.*)\|\s*(\w+)\s*$/;

function main(args) {
  if (args.length !== 2) {
    refuse(USAGE);
    return;
  }
  const [graphs, folder] = args;
  let text;
  try {
    text = readFileSync(graphs, "utf8");
  } catch {
    refuse(`${graphs}: cannot be read`);
    return;
  }
  const parsed = parseGraphs(text.split(/\r?\n/));
  if (parsed.refusal) {
    refuse(parsed.refusal);
    return;
  }
  const groups = nameGroups(parsed.groups);
  const links = mergeLinks(parsed.links);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "groups.csv"), groupsCsv(groups));
  writeFileSync(join(folder, "links.csv"), linksCsv(links));
  process.stdout.write(`${groups.length} groups, ${links.length} links\n`);
}

function refuse(line) {
  process.stderr.write(line + "\n");
  process.exitCode = 1;
}

// Reads the lines in order. The first line that cannot be read stops it, and is the refusal.
function parseGraphs(lines) {
  const state = { topic: "", group: null, groups: [], links: [], ids: null };
  for (const [index, line] of lines.entries()) {
    const refusal = state.ids ? blockLine(state, line, index + 1) : textLine(state, line);
    if (refusal) return { refusal };
  }
  return { groups: state.groups, links: state.links };
}

// Outside a block: a topic, a graph's heading, or the start of a block. Other text is not read.
function textLine(state, line) {
  if (line.startsWith("## ")) {
    state.topic = decode(line.slice(3).replace(/ \(\d+ words\)$/, ""));
    state.group = null;
  } else if (line.startsWith("### ")) {
    // Under Easy to confuse a heading names no group, so its boxes put no word anywhere.
    state.group = null;
    if (state.topic !== EASY_TOPIC) {
      state.group = { name: decode(line.slice(4).trim()), topic: state.topic, words: [] };
      state.groups.push(state.group);
    }
  } else if (line.startsWith("```mermaid")) {
    state.ids = new Map();
  }
}

// Inside a block: a box, a link, or a line to skip. Any other line is refused.
function blockLine(state, line, number) {
  if (line.startsWith("```")) {
    state.ids = null;
    return undefined;
  }
  const text = line.trim();
  if (text === "" || /^(flowchart|classDef) /.test(text) || /^\w+ ~~~ \w+$/.test(text)) {
    return undefined;
  }
  const box = BOX.exec(text);
  const bold = box && /<b>(.*?)<\/b>/.exec(box[2]);
  if (bold) {
    addBox(state, box[1], box[3], decode(bold[1]));
    return undefined;
  }
  const link = LINK.exec(text);
  if (link) return addLink(state, link, number);
  return `line ${number}: not understood: ${text}`;
}

function addBox(state, id, cls, word) {
  state.ids.set(id, word);
  if (state.group && cls !== "ghost") state.group.words.push(word);
}

function addLink(state, [, from, arrow, label, to], number) {
  for (const id of [from, to]) {
    if (!state.ids.has(id)) return `line ${number}: no box ${id} in this graph`;
  }
  const text = unquote(label);
  const kind = KINDS[arrow];
  const note = kind === EASY && text !== "mix-up!" ? decode(text) : "";
  state.links.push({ from: state.ids.get(from), to: state.ids.get(to), kind, note });
  return undefined;
}

// A group name that two or more groups share gets its topic after it.
function nameGroups(groups) {
  const uses = new Map();
  for (const group of groups) uses.set(group.name, (uses.get(group.name) ?? 0) + 1);
  return groups.map((group) =>
    uses.get(group.name) > 1 ? { ...group, name: `${group.name} (${group.topic})` } : group,
  );
}

// Two words linked again, either way round, are one link: it keeps the first line's place, From
// and To. Easy to confuse wins over the other kinds, and the note is the first one not empty.
function mergeLinks(links) {
  const merged = [];
  const byPair = new Map();
  for (const link of links) {
    const key = JSON.stringify([link.from, link.to].sort());
    const first = byPair.get(key);
    if (first) {
      if (link.kind === EASY) first.kind = EASY;
      if (first.note === "") first.note = link.note;
    } else {
      byPair.set(key, { ...link });
      merged.push(byPair.get(key));
    }
  }
  return merged;
}

// The names as the graphs write them: HTML's &amp;, and the extra apostrophe that keeps a Dutch
// 's from starting a quotation.
function decode(text) {
  const plain = text.replaceAll("&amp;", "&");
  return plain.startsWith("''") ? plain.slice(1) : plain;
}

// A label may sit between double quotes, which are not part of it.
function unquote(text) {
  return text.length >= 2 && text.startsWith('"') && text.endsWith('"') ? text.slice(1, -1) : text;
}

function groupsCsv(groups) {
  const rows = [["Group", "Dutch"]];
  for (const group of groups) {
    for (const word of group.words) rows.push([group.name, word]);
  }
  return csvText(rows);
}

function linksCsv(links) {
  const rows = [["From", "To", "Kind", "Note", "Sentence", "Other"]];
  for (const link of links) rows.push([link.from, link.to, link.kind, link.note, "", ""]);
  return csvText(rows);
}

function csvText(rows) {
  return rows.map((row) => row.map(csvCell).join(",") + "\n").join("");
}

// A cell with a comma, a quotation mark or a line end is quoted, and its quotation marks doubled.
function csvCell(cell) {
  return /[,"\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell;
}

main(process.argv.slice(2));
