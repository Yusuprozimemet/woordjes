// Reads the maintainer's sheet, a CSV file in the RFC 4180 form, into rows of named cells, and
// the words of words.csv out of them. It never throws: a bad row or column becomes a problem
// string, which the check and the page print, and the rows that are fine are still read.

// Reads any table: `needed` columns must be there, `known` columns are the ones kept.
export function readTable(text, needed, known) {
  const { records, problem } = parseRecords(text);
  const names = (records[0] ?? []).map((cell) => cell.trim());
  const problems = [];
  for (const name of needed) {
    if (!names.includes(name)) problems.push(`column ${name} is missing`);
  }
  for (const name of known) {
    if (names.filter((n) => n === name).length > 1) problems.push(`column ${name} is there twice`);
  }
  if (problems.length > 0) return { rows: [], problems };

  const rows = [];
  for (let i = 1; i < records.length; i++) {
    const row = i + 1;
    const cells = records[i];
    // A blank line is one empty cell: it is skipped, and its number still counts.
    if (cells.every((cell) => cell.trim() === "")) continue;
    if (cells.length !== names.length) {
      problems.push(`row ${row}: ${cells.length} cells, the header has ${names.length}`);
      continue;
    }
    rows.push({ row, cells: cellsByName(cells, names, known) });
  }
  if (problem) problems.push(problem);
  return { rows, problems };
}

// Words are the rows of words.csv with a Dutch and an English cell, and a Dutch no earlier row has.
export function readWords(text) {
  const table = readTable(
    text,
    ["Dutch", "English"],
    ["Dutch", "English", "Example", "Category", "Topic", "Grammar", "Notes", "Learned"],
  );
  const problems = [];
  const words = [];
  const firstRow = new Map();
  for (const { row, cells } of table.rows) {
    const before = problems.length;
    if (cells.Dutch === "") problems.push(`row ${row}: Dutch is empty`);
    if (cells.English === "") problems.push(`row ${row}: English is empty`);
    if (cells.Dutch !== "") {
      // The first row with a Dutch word counts, even when that row has a problem of its own.
      if (firstRow.has(cells.Dutch)) {
        problems.push(
          `row ${row}: "${cells.Dutch}" is already in row ${firstRow.get(cells.Dutch)}`,
        );
      } else {
        firstRow.set(cells.Dutch, row);
      }
    }
    if (problems.length === before) {
      words.push({
        row,
        dutch: cells.Dutch,
        english: cells.English,
        example: cells.Example,
        category: cells.Category,
        topic: cells.Topic,
        grammar: cells.Grammar,
        notes: cells.Notes,
        learned: cells.Learned,
      });
    }
  }
  // A column problem has no row and comes with no rows, so it sorts first and keeps its order.
  const sorted = [...table.problems, ...problems].sort((a, b) => rowOf(a) - rowOf(b));
  return { words, problems: sorted };
}

export function rowOf(problem) {
  return Number(/^row (\d+):/.exec(problem)?.[1] ?? 0);
}

function cellsByName(cells, names, known) {
  const named = {};
  for (const name of known) {
    const index = names.indexOf(name);
    named[name] = index === -1 ? "" : cells[index].trim();
  }
  return named;
}

// Splits the text into records of cells. A problem is returned, not thrown, when a quoted cell
// never closes; the records before it are kept.
function parseRecords(text) {
  const source = text.startsWith("\uFEFF") ? text.slice(1) : text;
  const records = [];
  let cells = [];
  let cell = "";
  let quoted = false;
  let quoteRow = 0;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];
    if (quoted) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else if (ch !== "\r" || next !== "\n") {
        // A CRLF inside quotes is kept as the \n that follows it.
        cell += ch;
      }
    } else if (ch === '"' && cell === "") {
      quoted = true;
      quoteRow = records.length + 1;
    } else if (ch === ",") {
      cells.push(cell);
      cell = "";
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      if (ch === "\r") i++;
      cells.push(cell);
      records.push(cells);
      cells = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (quoted) return { records, problem: `row ${quoteRow}: a quoted cell is not closed` };
  // The line break that ends the file has already closed the last record.
  if (cell !== "" || cells.length > 0) {
    cells.push(cell);
    records.push(cells);
  }
  return { records, problem: null };
}
