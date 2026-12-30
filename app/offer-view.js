// What Today draws for the offer of the committed progress, and for saved progress that cannot be
// read: the offer on a panel under a grey line, and Today with a problem and the buttons it leaves. Pure: it
// reads no clock and no storage, and the page writes what these return.

// The two sentences app/progress.js gives as a problem; Today names them, so they are kept here as
// they are there.
const CANNOT_READ = "The saved progress cannot be read.";
const NEWER = "This progress was saved by a newer version of the page.";

// The text of a cell from a file, escaped so that it cannot open a tag or end an attribute: & first,
// so that the escapes of the others are not escaped again.
function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// A count with its noun: `1 word`, `0 words`, `2 words`.
function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

// The offer of the committed progress, on a panel under a grey line: what it holds, who should load it, and
// the button that loads it. `offer` is what offerOf gives: { saved, progress }.
export function offerView(offer) {
  const count = plural(Object.keys(offer.progress.words).length, "word", "words");
  return `<section class="panel"><p class="offer">The owner of this site keeps a copy of their own progress here: ${count}, saved ${escape(offer.saved)}.</p><p class="offer">Load it only if you are the owner. If you are a visitor, leave it: your own progress is kept on your phone.</p><button class="load wide" data-to="loadOffer">I am the owner: load this progress</button></section>`;
}

// Today with a problem: the sentence, the message, and what the problem leaves to do. Unreadable
// progress offers the download, a warning, the offer and a restart; a newer version's progress
// offers only the download, since the page must be opened again to read it.
export function unreadableView(state, data) {
  const parts = [`<p class="problem">${escape(state.problem)}</p>`];
  if (state.message !== "") parts.push(`<p class="message">${escape(state.message)}</p>`);
  if (state.problem === CANNOT_READ) {
    parts.push(
      `<button class="save-unreadable wide" data-to="saveUnreadable">Download what is saved</button>`,
      `<p class="warning">Loading a copy or starting again removes what is saved on this phone. Download it first if you want to keep it.</p>`,
    );
    if (data?.offer) parts.push(offerView(data.offer));
    parts.push(`<button class="restart wide" data-to="restart">Remove it and start again</button>`);
  }
  if (state.problem === NEWER) {
    parts.push(
      `<p class="newer">Close the page and open it again to get the newer version.</p>`,
      `<button class="save-unreadable wide" data-to="saveUnreadable">Download what is saved</button>`,
    );
  }
  return parts.join("");
}
