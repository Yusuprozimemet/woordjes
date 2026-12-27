// The command that checks the maintainer's sheets: `node app/check-words.js <folder>/words.csv`.
// It reads words.csv and the groups.csv and links.csv beside it with the readers the page uses
// (words.js and links.js), so a folder that passes here is one the page can load. It sits in app/
// because it uses those readers, not because the page loads it.
import { readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import process from "node:process";
import { readGroups, readLinks } from "./links.js";
import { readWords } from "./words.js";

const usage = "usage: node app/check-words.js <folder>/words.csv";

// The text of a sheet, or null when it cannot be read: missing, a folder, any error.
function readSheet(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

// Each problem of a sheet is printed under the sheet's name.
function named(name, problems) {
  return problems.map((problem) => `${name}: ${problem}`);
}

function check(wordsPath) {
  const folder = dirname(wordsPath);
  const groupsPath = join(folder, "groups.csv");
  const linksPath = join(folder, "links.csv");
  const problems = [];

  const wordsText = readSheet(wordsPath);
  const groupsText = readSheet(groupsPath);
  const linksText = readSheet(linksPath);
  const wordsRead = wordsText === null ? null : readWords(wordsText);
  if (wordsRead === null) {
    problems.push(`${basename(wordsPath)}: cannot be read`);
  } else {
    problems.push(...named(basename(wordsPath), wordsRead.problems));
  }

  // Without a word list the groups and links have nothing to be checked against. A column problem
  // means no word was read, so every row would be "not in the word list": those are not checked.
  const canCheck =
    wordsRead !== null && wordsRead.problems.every((problem) => problem.startsWith("row "));
  let groups = null;
  let links = null;
  if (groupsText === null) {
    problems.push(`${basename(groupsPath)}: cannot be read`);
  } else if (canCheck) {
    groups = readGroups(groupsText, wordsRead.words);
    problems.push(...named(basename(groupsPath), groups.problems));
  }
  if (linksText === null) {
    problems.push(`${basename(linksPath)}: cannot be read`);
  } else if (canCheck) {
    links = readLinks(linksText, wordsRead.words);
    problems.push(...named(basename(linksPath), links.problems));
  }
  if (problems.length > 0) return { problems };
  const counts = [
    `${wordsRead.words.length} words`,
    `${groups.groups.length} groups`,
    `${links.links.length} links`,
  ];
  return { problems, counts: counts.join(", ") };
}

function main(args) {
  if (args.length === 0) {
    console.error(usage);
    process.exitCode = 1;
    return;
  }
  const { problems, counts } = check(args[0]);
  if (problems.length > 0) {
    for (const problem of problems) console.error(problem);
    process.exitCode = 1;
  } else {
    console.log(counts);
  }
}

main(process.argv.slice(2));
