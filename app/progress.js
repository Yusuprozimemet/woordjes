// What the saved progress text is, and what the page may read from it. The text is one value under
// one key, checked before the page uses it: a text that cannot be read, or one saved by a newer
// version of the page, gives a problem and no progress, so the page never writes over it by mistake.
// The module reads no clock and no storage: the caller passes the text in and stores what comes back.

const cannotRead = "The saved progress cannot be read.";
const newer = "This progress was saved by a newer version of the page.";
const notBackup = "This is not a Woordjes backup.";
const newerBackup = "This backup was saved by a newer version of the page.";

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const isDay = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

// A word or a pair: its box is a whole number from 1 to 5 and its due day is a YYYY-MM-DD text.
function isCard(card) {
  return (
    isObject(card) &&
    Number.isInteger(card.box) &&
    card.box >= 1 &&
    card.box <= 5 &&
    typeof card.due === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(card.due)
  );
}

function isVersion1(value) {
  return (
    isObject(value.words) &&
    isObject(value.pairs) &&
    isObject(value.settings) &&
    Number.isInteger(value.settings.newPerDay) &&
    Object.values(value.words).every(isCard) &&
    Object.values(value.pairs).every(isCard)
  );
}

// The progress as it was saved, or the sentence that says why it cannot be used. Nothing is
// mended here: a field the page does not know is kept as it is.
export function readProgress(text) {
  if (text === null) {
    return {
      progress: { version: 1, words: {}, pairs: {}, settings: { newPerDay: 8, front: "English" } },
    };
  }
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return { problem: cannotRead };
  }
  if (!isObject(value)) {
    return { problem: cannotRead };
  }
  if (typeof value.version === "number" && value.version > 1) {
    return { problem: newer };
  }
  if (value.version !== 1 || !isVersion1(value)) {
    return { problem: cannotRead };
  }
  return { progress: value };
}

export function writeProgress(progress) {
  return JSON.stringify({ ...progress, version: 1 });
}

// The backup file of the progress on a day: its name and its text. The progress is written as
// writeProgress writes it, under the app's name and the day it was saved.
export function backupOf(progress, day) {
  const text = JSON.stringify({
    app: "woordjes",
    saved: day,
    progress: JSON.parse(writeProgress(progress)),
  });
  return { name: `woordjes-${day}.json`, text };
}

// What a backup file holds, or the sentence that says why it is refused. Its progress is held to
// what saved progress is held to, by readProgress, which refuses a missing one too.
export function readBackup(text) {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return { problem: notBackup };
  }
  if (!isObject(value) || value.app !== "woordjes" || !isDay(value.saved)) {
    return { problem: notBackup };
  }
  const read = readProgress(JSON.stringify(value.progress));
  if (read.problem === newer) return { problem: newerBackup };
  if (read.problem) return { problem: notBackup };
  return { saved: value.saved, progress: read.progress };
}

// The offer of the committed progress file: what readBackup reads from its text, when that progress
// has a word. A failed fetch (null), a text readBackup refuses and a file with no words are no offer.
export function offerOf(text) {
  const read = readBackup(text);
  if (read.problem || Object.keys(read.progress.words).length === 0) return null;
  return { saved: read.saved, progress: read.progress };
}

// The state the page opens on, from the saved text: the Today screen, with the progress, or with
// no progress and the sentence that says why it cannot be used. Today starts with no topic and no
// message, as the presses that come back to it leave them.
export function firstState(text) {
  const read = readProgress(text);
  if (read.problem) {
    return { screen: "today", topic: "", message: "", progress: null, problem: read.problem };
  }
  return { screen: "today", topic: "", message: "", progress: read.progress };
}
