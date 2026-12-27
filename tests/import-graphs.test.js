// The command scripts/import-graphs.js (the spec's C01.12): it reads the Markdown file of Mermaid
// graphs and writes the two word files beside its folder. Each test makes its own folder, so that
// no graph of the maintainer's is read or written.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/import-graphs.js", import.meta.url));

// The command runs with the given arguments, in the given folder when there is one. A missing
// script fails by its own message here, not by a path in Node's error.
function runWith(args, cwd) {
  assert.ok(existsSync(script), "scripts/import-graphs.js is not there");
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], {
    encoding: "utf8",
    cwd,
  });
  return { status, stdout, stderr };
}

// Makes a folder, runs `check` on it, and removes the folder again.
function inFolder(check) {
  const dir = mkdtempSync(join(tmpdir(), "woordjes-"));
  try {
    return check(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// A word file the command wrote: it must be there, so that a missing one fails by its message.
function readOut(folder, name) {
  assert.ok(existsSync(join(folder, name)), `${name} is not there`);
  return readFileSync(join(folder, name), "utf8");
}

const lines = (...rows) => rows.join("\n") + "\n";

const GRAPHS = lines(
  "# Graphs",
  "",
  "A line of text.",
  "",
  "## Easy to confuse (4 words)",
  "",
  "### huis  /  thuis",
  "",
  "```mermaid",
  "flowchart LR",
  '    w1["<b>huis</b><br/>house"]:::noun',
  '    w2["<b>thuis</b><br/>at home"]:::adv',
  '    w1 <-.->|"place &amp; being there, roughly"| w2',
  "    classDef noun fill:#dcfce7,stroke:#16a34a",
  "```",
  "",
  "### groot  /  lang",
  "",
  "```mermaid",
  "flowchart LR",
  '    w3["<b>groot</b><br/>big"]:::adj',
  '    w4["<b>lang</b><br/>long"]:::adj',
  "    w3 <-.->|mix-up!| w4",
  "```",
  "",
  "## Home &amp; garden (4 words)",
  "",
  "### Insurance",
  "",
  "```mermaid",
  "flowchart LR",
  '    w1["<b>huis</b><br/>house"]:::noun',
  '    w5["<b>de tuin</b><br/>garden"]:::noun',
  '    w3["<b>groot</b><br/>big<br/><small>see: Size</small>"]:::ghost',
  "    w1 ---|similar| w5",
  "    w5 ~~~ w3",
  "    w5 <-->|opposite| w3",
  "```",
  "",
  '### Garden &amp; "yard"',
  "",
  "```mermaid",
  "flowchart LR",
  '    w6["<b>de boom</b><br/>tree"]:::noun',
  "    w7[\"<b>''s avonds</b><br/>in the evening\"]:::adv",
  '    w5["<b>de tuin</b><br/>garden"]:::ghost',
  "",
  "    w6 ---|similar| w5",
  "    w5 <-.->|mix-up!| w6",
  "    w7 <-->|opposite| w6",
  "    w7 <-->|opposite| w6",
  "```",
  "",
  "## Money (5 words)",
  "",
  "### Insurance",
  "",
  "```mermaid",
  "flowchart LR",
  '    w8["<b>de premie</b><br/>premium"]:::noun',
  '    w9["<b>op &amp; neer</b><br/>up and down"]:::expr',
  '    w3["<b>groot</b><br/>big"]:::adj',
  "    w8 -.-|same root| w9",
  "    w3 ---|similar| w8",
  "    w9 ---|similar| w8",
  "```",
  "",
  "### Size",
  "",
  "```mermaid",
  "flowchart LR",
  '    w4["<b>lang</b><br/>long"]:::adj',
  '    w2["<b>thuis</b><br/>at home"]:::adv',
  '    w1["<b>huis</b><br/>house"]:::ghost',
  '    w3["<b>groot</b><br/>big"]:::ghost',
  '    w4 <-.->|"size vs length"| w3',
  "    w2 -.-|same root| w1",
  "```",
);

const GROUPS = lines(
  "Group,Dutch",
  "Insurance (Home & garden),huis",
  "Insurance (Home & garden),de tuin",
  '"Garden & ""yard""",de boom',
  '"Garden & ""yard""",\'s avonds',
  "Insurance (Money),de premie",
  "Insurance (Money),op & neer",
  "Insurance (Money),groot",
  "Size,lang",
  "Size,thuis",
);

const LINKS = lines(
  "From,To,Kind,Note,Sentence,Other",
  'huis,thuis,easy to confuse,"place & being there, roughly",,',
  "groot,lang,easy to confuse,size vs length,,",
  "huis,de tuin,similar,,,",
  "de tuin,groot,opposite,,,",
  "de boom,de tuin,easy to confuse,,,",
  "'s avonds,de boom,opposite,,,",
  "de premie,op & neer,same root,,,",
  "groot,de premie,similar,,,",
);

const COUNTS = "4 groups, 8 links\n";

// Runs the command on the given graphs, in a folder of its own, and returns the result.
function importGraphs(dir, graphs) {
  writeFileSync(join(dir, "graphs.md"), graphs);
  return runWith([join(dir, "graphs.md"), join(dir, "words")]);
}

test("C01.12: the graphs become the exact groups and links", () => {
  inFolder((dir) => {
    const result = importGraphs(dir, GRAPHS);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, COUNTS);
    assert.equal(result.stderr, "");
    assert.equal(readOut(join(dir, "words"), "groups.csv"), GROUPS);
    assert.equal(readOut(join(dir, "words"), "links.csv"), LINKS);
  });
});

test("C01.12: CRLF line ends give the same files", () => {
  inFolder((dir) => {
    const result = importGraphs(dir, GRAPHS.replaceAll("\n", "\r\n"));
    assert.equal(result.status, 0);
    assert.equal(result.stdout, COUNTS);
    assert.equal(result.stderr, "");
    assert.equal(readOut(join(dir, "words"), "groups.csv"), GROUPS);
    assert.equal(readOut(join(dir, "words"), "links.csv"), LINKS);
  });
});

// A refusal prints one line on stderr, nothing on stdout, and exits 1.
function assertRefused(result, line) {
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, line + "\n");
}

test("C01.12: refusals write nothing", () => {
  const usage = "usage: node scripts/import-graphs.js <graphs.md> <folder>";
  assertRefused(runWith([]), usage);
  assertRefused(runWith(["a.md", "out", "more"]), usage);

  // The folder is the test's own, and the paths are given relative to it, so no line holds its name.
  inFolder((dir) => {
    assertRefused(runWith(["none.md", "out"], dir), "none.md: cannot be read");
  });

  inFolder((dir) => {
    const text = lines(
      "## Home (2 words)",
      "### A",
      "```mermaid",
      "flowchart LR",
      '    w1["<b>huis</b><br/>house"]:::noun',
      "```",
      "### B",
      "```mermaid",
      '    w2["<b>deur</b><br/>door"]:::noun',
      "    w2 ---|similar| w1",
      "```",
    );
    writeFileSync(join(dir, "graphs.md"), text);
    assertRefused(runWith(["graphs.md", "out"], dir), "line 10: no box w1 in this graph");
    assert.equal(existsSync(join(dir, "out")), false);
  });

  inFolder((dir) => {
    const text = lines(
      "## Home (2 words)",
      "### A",
      "```mermaid",
      '    w1["<b>huis</b><br/>house"]:::noun',
      '    w2["<b>deur</b><br/>door"]:::noun',
      "    w1 --> w2",
      "    w2 --> w1",
      "```",
    );
    writeFileSync(join(dir, "graphs.md"), text);
    assertRefused(runWith(["graphs.md", "out"], dir), "line 6: not understood: w1 --> w2");
    assert.equal(existsSync(join(dir, "out")), false);
  });
});
