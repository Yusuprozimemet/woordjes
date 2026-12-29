// A note is what was written on a word: its id, the Dutch word it was written on, the text and the
// moment of its last change. A deleted note is a marker with the same id, word and moment and no
// text; nothing else is a note. It also merges two lists of notes, by id. The module reads no clock, no
// page and no storage.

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

// Whether note a wins over note b, two of one id: the later moment; with the same moment, the marker
// over a text, then the lesser text by <, then the lesser word. Moments are texts of one length, so
// the later is the greater text. Two notes equal in all of these are the same note.
function beats(a, b) {
  if (a.at !== b.at) return a.at > b.at;
  if (a.deleted !== b.deleted) return a.deleted === true;
  if (a.text !== b.text) return a.text < b.text;
  return a.word < b.word;
}

// The notes of the two lists together (the spec's "The merge"). A note only one list holds is kept as
// it is; of one both hold, the one that beats the other, whole: a text, or the marker. The result is
// sorted by id, and neither list handed in is changed.
export function mergeNotes(mine, theirs) {
  const byId = new Map(mine.map((note) => [note.id, note]));
  for (const note of theirs) {
    const ours = byId.get(note.id);
    if (ours === undefined || beats(note, ours)) byId.set(note.id, note);
  }
  return [...byId.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

// The three changes to a list of notes, each a new list: one more note; the note of an id with a new
// text and moment; the note of an id turned into a marker, which keeps its id, word and moment.
export function withNote(notes, note) {
  return [...notes, note];
}

export function withText(notes, id, text, at) {
  return notes.map((note) => (note.id === id ? { ...note, text, at } : note));
}

export function withMarker(notes, id, at) {
  return notes.map((note) => (note.id === id ? { id, word: note.word, at, deleted: true } : note));
}
