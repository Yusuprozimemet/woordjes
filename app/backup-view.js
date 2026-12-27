// The Backup screen as text (the spec's C06.9 and C06.10), from the state alone: where the progress
// is, the button that saves it as a file, the field that picks one, and what a picked file holds
// beside what this phone holds, with the two buttons that replace or keep. With a saved progress
// that cannot be read, its sentence stands in for this phone's part. Pure, as app/views.js is.
// Every text written here is the page's own (a fixed sentence, a count, a YYYY-MM-DD day), so
// nothing needs escaping.

// A count of words: `1 word`, `0 words`, `2 words`.
function words(n) {
  return `${n} ${n === 1 ? "word" : "words"}`;
}

// The number of entries under `words`, retired words included: they are what a replace swaps.
function entries(progress) {
  return Object.keys(progress.words).length;
}

// What a picked file holds and the two buttons, or the sentence that refuses it.
function pickedView(picked, progress) {
  if (picked.problem) return `<p class="problem">${picked.problem}</p>`;
  const file = `<p class="in-file">In the file: ${words(entries(picked.progress))}, saved ${picked.saved}</p>`;
  const phone = progress
    ? `<p class="on-phone">On this phone: ${words(entries(progress))}</p>`
    : "";
  const buttons = `<button class="replace" data-to="replace">Replace my progress</button><button class="keep" data-to="keep">Keep what I have</button>`;
  return `<section class="panel">${file}${phone}${buttons}</section>`;
}

// The Backup screen: the message, then this phone's part or the problem, the file field and the
// picked file.
export function backupView(state) {
  const { problem, progress, message, picked } = state;
  const shown = message ? `<p class="message">${message}</p>` : "";
  const own = problem
    ? `<p class="problem">${problem}</p>`
    : `<p class="only-here">Your progress is only on this phone.</p><button class="save-backup" data-to="saveBackup">Save a backup file</button>`;
  const field = `<label class="pick-backup">Load a backup file <input type="file" accept=".json,application/json" data-to="pickBackup"></label>`;
  return shown + own + field + (picked ? pickedView(picked, progress) : "");
}
