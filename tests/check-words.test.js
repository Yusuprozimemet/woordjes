// The command app/check-words.js (the spec's C01.10 and C01.11): it reads the sheets beside
// words.csv with the page's own readers, and prints either the counts or every problem. Each test
// makes its own folder, so that no sheet of the maintainer's is read or written.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../app/check-words.js", import.meta.url));

// The command runs with the given arguments. A missing script fails by its own message here, not
// by a path in Node's error.
function runWith(args) {
  assert.ok(existsSync(script), "app/check-words.js is not there");
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], {
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

function run(dir) {
  return runWith([join(dir, "words.csv")]);
}

// Makes a folder holding the given sheets (a name whose text is undefined is not written), runs
// `check` on it, and removes the folder again.
function inFolder(sheets, check) {
  const dir = mkdtempSync(join(tmpdir(), "woordjes-"));
  try {
    for (const [name, text] of Object.entries(sheets)) {
      if (text !== undefined) writeFileSync(join(dir, name), text);
    }
    return check(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const sheet = (...rows) => rows.join("\n") + "\n";

const WORDS = sheet("Dutch,English", "huis,house", "deur,door", "boom,tree");
const GROUPS = sheet("Group,Dutch", "Wonen,huis", "Wonen,deur", "Natuur,boom");
const LINKS = sheet("From,To,Kind", "huis,deur,similar", "huis,boom,opposite");

test("C01.10: the command prints the counts of a good folder and exits 0", () => {
  const result = inFolder({ "words.csv": WORDS, "groups.csv": GROUPS, "links.csv": LINKS }, run);
  assert.equal(result.status, 0);
  assert.equal(result.stdout, "3 words, 2 groups, 2 links\n");
  assert.equal(result.stderr, "");

  // Counts that differ from each other, so that one printed in another's place is seen.
  const groups = sheet("Group,Dutch", "Wonen,huis", "Wonen,deur", "Wonen,boom");
  const other = inFolder({ "words.csv": WORDS, "groups.csv": groups, "links.csv": LINKS }, run);
  assert.equal(other.status, 0);
  assert.equal(other.stdout, "3 words, 1 groups, 2 links\n");
  assert.equal(other.stderr, "");
});

test("C01.11: the command prints each problem under its file's name and exits 1", () => {
  // A problem in each file: every one is printed, in the order of the files, and no counts.
  const problems = inFolder(
    {
      "words.csv": sheet("Dutch,English", "huis,house", ",empty", "boom,tree", "deur,door"),
      "groups.csv": sheet("Group,Dutch", "Wonen,huis", "Wonen,huiss"),
      "links.csv": sheet(
        "From,To,Kind",
        "huis,boom,similar",
        "boom,huis,opposite",
        "huis,deur,synonym",
      ),
    },
    run,
  );
  assert.equal(problems.status, 1);
  assert.equal(problems.stdout, "");
  assert.equal(
    problems.stderr,
    sheet(
      "words.csv: row 3: Dutch is empty",
      'groups.csv: row 3: "huiss" is not in the word list',
      'links.csv: row 3: "boom" and "huis" are already linked in row 2',
      'links.csv: row 4: unknown Kind "synonym"',
    ),
  );

  // No groups.csv: its name and "cannot be read" are the only line, and the other two are checked.
  const noGroups = inFolder({ "words.csv": WORDS, "links.csv": LINKS }, run);
  assert.equal(noGroups.status, 1);
  assert.equal(noGroups.stdout, "");
  assert.equal(noGroups.stderr, "groups.csv: cannot be read\n");

  // No words.csv: the groups and links are not checked against a list that is not there.
  const noWords = inFolder({ "groups.csv": GROUPS, "links.csv": LINKS }, run);
  assert.equal(noWords.status, 1);
  assert.equal(noWords.stdout, "");
  assert.equal(noWords.stderr, "words.csv: cannot be read\n");

  // Only groups.csv: the two files that are not there each print their line.
  const onlyGroups = inFolder({ "groups.csv": GROUPS }, run);
  assert.equal(onlyGroups.status, 1);
  assert.equal(onlyGroups.stdout, "");
  assert.equal(onlyGroups.stderr, "words.csv: cannot be read\nlinks.csv: cannot be read\n");

  // A column the word list lacks: no word is read, so the groups and links are not checked.
  const noColumn = inFolder(
    {
      "words.csv": sheet("Dutch,Engels", "huis,house"),
      "groups.csv": GROUPS,
      "links.csv": LINKS,
    },
    run,
  );
  assert.equal(noColumn.status, 1);
  assert.equal(noColumn.stdout, "");
  assert.equal(noColumn.stderr, "words.csv: column English is missing\n");

  // No argument: the usage line, and nothing on stdout.
  const noArgument = runWith([]);
  assert.equal(noArgument.status, 1);
  assert.equal(noArgument.stdout, "");
  assert.equal(noArgument.stderr, "usage: node app/check-words.js <folder>/words.csv\n");
});

test("C01.13: the repository's own word files pass the check", () => {
  const words = fileURLToPath(new URL("../words/words.csv", import.meta.url));
  assert.ok(existsSync(words), "words/words.csv is not there");
  const result = runWith([words]);
  assert.equal(result.status, 0);
  assert.equal(result.stderr, "");
  assert.match(result.stdout, /^\d+ words, \d+ groups, \d+ links\n$/);
});
