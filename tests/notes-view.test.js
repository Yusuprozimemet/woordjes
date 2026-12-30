// What app/views.js writes in the box of a card's back (the spec's "The box", C12.23): the word's
// notes with a text in the order of their id, the open note as its field, and the field of a new
// note. Markers and other words' notes stay out, and the front has no box.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cardView } from "../app/views.js";

const word = (dutch, english, extra = {}) => ({
  dutch,
  english,
  example: "",
  category: "Noun",
  topic: "Werk",
  grammar: "",
  notes: "",
  ...extra,
});

const data = {
  words: [
    word("de kat", "the cat", {
      example: "De kat slaapt.",
      grammar: "de-woord",
      notes: "vaak gebruikt",
    }),
    word("de hond", "the dog"),
    word("het huis", "the house"),
  ],
  groups: [],
  links: [
    { from: "de kat", to: "de hond", kind: "opposite" },
    { from: "het huis", to: "de kat", kind: "similar" },
  ],
};

const cards = ["de kat", "het huis"];

function cardState(progress, extra = {}) {
  return {
    screen: "card",
    cards,
    at: 0,
    due: 2,
    side: "back",
    message: "",
    progress: {
      version: 3,
      words: {},
      pairs: {},
      settings: { newPerDay: 8, front: "English" },
      notes: [],
      ...progress,
    },
    ...extra,
  };
}

const AT = "2027-03-01T09:00:00.000Z";
const N_A = { id: "a1", word: "de kat", text: "eerste", at: AT };
const N_C = { id: "c3", word: "de kat", text: "derde", at: AT };
const M_B = { id: "b2", word: "de kat", at: AT, deleted: true };
const N_D = { id: "d4", word: "het huis", text: "ander woord", at: AT };

const BOX_START = '<section class="my-notes">';

// The box, from its opening tag to the first closing tag after it.
function boxOf(view) {
  const start = view.indexOf(BOX_START);
  const end = view.indexOf("</section>", start);
  return view.slice(start, end + "</section>".length);
}

test("C12.23: the back shows the box after the cells and before Linked words, with the word's notes in id order", () => {
  const view = cardView(cardState({ notes: [N_C, N_D, M_B, N_A] }, { typed: "half" }), data);
  assert.ok(view.includes(BOX_START), "the back holds no my-notes");
  assert.ok(
    view.indexOf('<p class="notes">') < view.indexOf(BOX_START),
    "the box is not after the cells",
  );
  assert.ok(
    view.indexOf(BOX_START) < view.indexOf("<h3>Linked words</h3>"),
    "the box is not before Linked words",
  );
  assert.equal(
    boxOf(view),
    '<section class="my-notes"><h3>My notes</h3><ul class="my-list"><li><p class="my-note">eerste</p><button data-to="changeNote" data-note="a1">Change</button></li><li><p class="my-note">derde</p><button data-to="changeNote" data-note="c3">Change</button></li></ul><textarea data-to="typeNote" aria-label="A new note">half</textarea><button data-to="addNote">Add note</button></section>',
    "the box is not the word's notes in id order, then the new note's field",
  );

  const empty = cardView(cardState({ notes: [N_C, N_D, M_B, N_A] }), data);
  assert.ok(
    empty.includes('<textarea data-to="typeNote" aria-label="A new note"></textarea>'),
    "with no typed text the new note's field is not empty",
  );

  const house = cardView(cardState({ notes: [M_B, N_A] }, { at: 1 }), data);
  const houseBox = boxOf(house);
  assert.ok(
    houseBox.includes(BOX_START),
    "the box is not on the back of a word with no note of its own",
  );
  assert.ok(!houseBox.includes("<ul"), "a box with no note of its word has a list");
  assert.ok(
    house.indexOf(BOX_START) < house.indexOf("<h3>Linked words</h3>"),
    "the box is not before Linked words",
  );

  const editing = cardView(
    cardState(
      { notes: [N_C, N_D, M_B, N_A] },
      { editing: { id: "c3", text: "veranderd", was: "derde" } },
    ),
    data,
  );
  assert.ok(
    editing.includes(
      '<li><textarea data-to="typeNote" data-note="c3" aria-label="This note">veranderd</textarea><button data-to="saveNote">Save</button><button data-to="deleteNote">Delete</button><button data-to="cancelNote">Cancel</button></li>',
    ),
    "the open note is not its field with Save, Delete and Cancel",
  );
  assert.ok(
    boxOf(editing).includes(
      '<li><p class="my-note">eerste</p><button data-to="changeNote" data-note="a1">Change</button></li>',
    ),
    "the other note is not as it was",
  );
  assert.ok(!editing.includes("derde"), "the open note's old text is still in the view");

  const escaped = cardView(
    cardState(
      { notes: [{ id: '"><i>', word: "de kat", text: '<b>&"', at: AT }] },
      { typed: "<x>" },
    ),
    data,
  );
  assert.ok(
    escaped.includes('<p class="my-note">&lt;b&gt;&amp;&quot;</p>'),
    "a note's text is not escaped",
  );
  assert.ok(escaped.includes('data-note="&quot;&gt;&lt;i&gt;"'), "a note's id is not escaped");
  assert.ok(escaped.includes(">&lt;x&gt;</textarea>"), "the typed text is not escaped");
  assert.ok(
    !escaped.includes("<b>") && !escaped.includes("<i>") && !escaped.includes("<x>"),
    "a tag is in the view",
  );

  for (const front of ["English", "Dutch"]) {
    const shown = cardView(
      cardState(
        { notes: [N_C, N_D, M_B, N_A], settings: { newPerDay: 8, front } },
        { side: "front" },
      ),
      data,
    );
    assert.ok(
      !shown.includes("my-notes") && !shown.includes("eerste") && !shown.includes("derde"),
      `the front (${front}) shows the box`,
    );
  }
});
