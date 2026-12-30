// The box's presses: typing, adding, changing, saving, deleting and cancelling a note on a card's
// back or a word's page, and the save helpers app/schedule.js shares with them. This module reads no
// clock: the moment is passed in.

import { withMarker, withNote, withText } from "./notes.js";

// The message of a save the phone refused. The card stays up, so the same answer can be sent again.
export const NOT_SAVED = "Not saved. The phone refused to store it.";

// Whether `save` stored the progress `next`: a save that throws, or answers anything but true,
// did not. (`answer`, in app/schedule.js, keeps its own, which Day 4's breaks name.)
export function stored(save, next) {
  try {
    return save(next) === true;
  } catch {
    return false;
  }
}

// The notes the progress holds: none when it holds no list.
export const notesOf = (progress) => progress.notes ?? [];

// Whether a typed text is blank: not a text, or only spaces.
const isBlank = (text) => typeof text !== "string" || text.trim() === "";

// The state without the open note.
export function closed(state) {
  const rest = { ...state };
  delete rest.editing;
  return rest;
}

// The open note as the list holds it, when the list still holds it with a text.
const openNote = (state) =>
  notesOf(state.progress).find((n) => n.id === state.editing?.id && typeof n.text === "string");

// The notes saved with the progress: the state `after` with the new progress, or, refused, the state with the message.
function savedNotes(state, notes, save, after) {
  const next = { ...state.progress, notes };
  if (!stored(save, next)) return { ...state, message: NOT_SAVED };
  return { ...after, message: "", progress: next };
}

// The word the box is of: the page's on a word's page, the card's on a card's back.
const wordOf = (state) => (state.screen === "word" ? state.dutch : state.cards[state.at]);

// The note the typed text makes, of the box's word; null when the text is blank, the id is not
// a text, or a note or marker of the list has it.
function typedNote(state, id, at) {
  const taken = notesOf(state.progress).some((n) => n.id === id);
  if (isBlank(state.typed) || typeof id !== "string" || id === "" || taken) return null;
  return { id, word: wordOf(state), text: state.typed.trim(), at };
}

// The progress with what the fields hold kept: a typed text becomes a note of the box's word,
// and an open note's new text is kept. Nothing kept gives the progress handed in, as it is.
export function keep(state, id, at) {
  let progress = state.progress;
  const note = typedNote(state, id, at);
  if (note) progress = { ...progress, notes: withNote(notesOf(progress), note) };
  const text = state.editing?.text.trim();
  if (openNote(state) && !isBlank(text) && text !== state.editing.was.trim()) {
    progress = { ...progress, notes: withText(notesOf(progress), state.editing.id, text, at) };
  }
  return progress;
}

// The text typed into the box, or into the open note when `note` names it. Nothing is saved.
function typeNote(state, action) {
  const text = String(action.text ?? "");
  if (action.note === undefined) return { ...state, typed: text };
  if (!state.editing || action.note !== state.editing.id) return state;
  return { ...state, editing: { ...state.editing, text } };
}

// Adds the typed text as a note of the box's word, when it is not blank and no note or marker
// of the list has the id.
function addNote(state, id, save, at) {
  const note = typedNote(state, id, at);
  if (!note) return state;
  return savedNotes(state, withNote(notesOf(state.progress), note), save, { ...state, typed: "" });
}

// Opens a text of the box's word for changing. A marker, a note of another word and an id the
// list does not hold leave the state as it is; an open note is replaced, its typed text dropped.
function changeNote(state, id) {
  const note = notesOf(state.progress).find((n) => n.id === id);
  if (!note || note.word !== wordOf(state) || typeof note.text !== "string") return state;
  return { ...state, editing: { id, text: note.text, was: note.text } };
}

// Saves the open note's trimmed text; a blank one leaves the state, an unchanged one closes it.
function saveNote(state, save, at) {
  if (!state.editing) return state;
  if (!openNote(state)) return closed(state);
  const text = state.editing.text.trim();
  if (text === "") return state;
  if (text === state.editing.was.trim()) return closed(state);
  const notes = withText(notesOf(state.progress), state.editing.id, text, at);
  return savedNotes(state, notes, save, closed(state));
}

// Turns the open note into a marker, which is saved; a note the list does not hold is only closed.
function deleteNote(state, save, at) {
  if (!state.editing) return state;
  if (!openNote(state)) return closed(state);
  const notes = withMarker(notesOf(state.progress), state.editing.id, at);
  return savedNotes(state, notes, save, closed(state));
}

// Closes the open note, if there is one, without a save.
function cancelNote(state) {
  return state.editing ? closed(state) : state;
}

export function box(state, action, save, at) {
  if (action.to === "typeNote") return typeNote(state, action);
  if (action.to === "addNote") return addNote(state, action.id, save, at);
  if (action.to === "changeNote") return changeNote(state, action.note);
  if (action.to === "saveNote") return saveNote(state, save, at);
  if (action.to === "deleteNote") return deleteNote(state, save, at);
  return cancelNote(state);
}
