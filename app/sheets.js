// Reads the page's sheets: the text of a fetch, and the reading of one sheet into the problems named
// by the sheet, as app/check-words.js names them.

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
export function readAs(name, text, read, problems, canCheck = true) {
  if (text === null) {
    problems.push(`${name}: cannot be read`);
    return null;
  }
  if (!canCheck) return null;
  const result = read(text);
  problems.push(...result.problems.map((problem) => `${name}: ${problem}`));
  return result;
}
