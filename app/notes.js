// A note is what was written on a word: its id, the Dutch word it was written on, the text and the
// moment of its last change. A deleted note is a marker with the same id, word and moment and no
// text; nothing else is a note. The module reads no clock, no page and no storage.

const isText = (value) => typeof value === "string" && value !== "";

const isMoment = (value) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value);

// A note has an id and a word that are texts, and a moment: null, a number, a text or a list has no
// id, so it is no note. Then a text and no deleted field, or no text and deleted true. The fields
// it does not name are not looked at.
function isNote(note) {
  if (note === null || !isText(note.id) || !isText(note.word) || !isMoment(note.at)) return false;
  if (Object.hasOwn(note, "text")) return isText(note.text) && !Object.hasOwn(note, "deleted");
  return note.deleted === true;
}

// A list of notes: every item is a note, and no two items have the same id.
export function isNotes(value) {
  if (!Array.isArray(value) || !value.every(isNote)) return false;
  const ids = value.map((note) => note.id);
  return new Set(ids).size === ids.length;
}
