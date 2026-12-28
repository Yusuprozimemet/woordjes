// The three sheets of the words, read as app/check-words.js reads them: each text is read, or its
// problem is named. Pure: it reads no clock, no page and no storage, and the page fetches the texts.
import { readGroups, readLinks } from "./links.js";
import { readWords } from "./words.js";

// The text of a response, or null when the sheet cannot be read: a failed request or a bad status.
export async function textOf(request) {
  try {
    const response = await request;
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}

// Reads one sheet, or records that it cannot be read. Its problems are named by the sheet, as
// app/check-words.js prints them. A sheet that can be read but not checked is not read.
function readAs(name, text, read, problems, canCheck = true) {
  if (text === null) {
    problems.push(`${name}: cannot be read`);
    return null;
  }
  if (!canCheck) return null;
  const result = read(text);
  problems.push(...result.problems.map((problem) => `${name}: ${problem}`));
  return result;
}

// The words, groups and links the three texts hold, and every problem they have; data is null when
// there is a problem.
export function readSheets({ words, groups, links }) {
  const problems = [];
  const wordsRead = readAs("words.csv", words, readWords, problems);
  // As app/check-words.js: a sheet that cannot be read is always said; a column problem means no
  // word was read, so the groups and links are not checked against them.
  const canCheck = wordsRead !== null && wordsRead.problems.every((p) => p.startsWith("row "));
  const groupsRead = readAs(
    "groups.csv",
    groups,
    (text) => readGroups(text, wordsRead.words),
    problems,
    canCheck,
  );
  const linksRead = readAs(
    "links.csv",
    links,
    (text) => readLinks(text, wordsRead.words),
    problems,
    canCheck,
  );
  if (problems.length > 0) return { problems, data: null };
  return {
    problems,
    data: { words: wordsRead.words, groups: groupsRead.groups, links: linksRead.links },
  };
}
