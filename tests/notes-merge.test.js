// What app/notes.js's mergeNotes does (the spec's "The notes, exactly" merge table: C12.8 to C12.10).
// The module is loaded inside each test, so that on a tree without mergeNotes each test fails by an
// assertion and not by an import error. Every expected note is written out as text here, never
// computed with the code under test.
import assert from "node:assert/strict";
import { test } from "node:test";

async function load() {
  const mod = await import("../app/notes.js");
  assert.equal(typeof mod.mergeNotes, "function", "app/notes.js exports no mergeNotes");
  return mod;
}

// Freezes the value and everything in it, so that a change to it throws in strict mode.
function deepFreeze(value) {
  if (typeof value === "object" && value !== null) {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

const T1 = "2026-12-27T08:00:00.000Z";
const T2 = "2026-12-28T08:00:00.000Z";

test("C12.8: a note only one list holds is kept, and of a note both hold the later change wins, a text or the marker", async () => {
  const { mergeNotes } = await load();
  const A = { id: "n1", word: "huis", text: "aap", at: T1 };
  const M = { id: "n2", word: "boom", at: T1, deleted: true };
  assert.deepEqual(
    mergeNotes(deepFreeze([A]), deepFreeze([])),
    [A],
    "a text only mine holds is lost",
  );
  assert.deepEqual(
    mergeNotes(deepFreeze([]), deepFreeze([A])),
    [A],
    "a text only theirs holds is lost",
  );
  assert.deepEqual(
    mergeNotes(deepFreeze([M]), deepFreeze([])),
    [M],
    "a marker only mine holds is lost",
  );
  assert.deepEqual(
    mergeNotes(deepFreeze([]), deepFreeze([M])),
    [M],
    "a marker only theirs holds is lost",
  );

  const oldText = { id: "n1", word: "huis", text: "aap", at: T1 };
  const newText = { id: "n1", word: "huis", text: "noot", at: T2 };
  assert.deepEqual(
    mergeNotes(deepFreeze([oldText]), deepFreeze([newText])),
    [{ id: "n1", word: "huis", text: "noot", at: T2 }],
    "the later text is not kept when theirs is later",
  );
  assert.deepEqual(
    mergeNotes(deepFreeze([newText]), deepFreeze([oldText])),
    [{ id: "n1", word: "huis", text: "noot", at: T2 }],
    "the later text is not kept when mine is later",
  );

  const laterMarker = { id: "n1", word: "huis", at: T2, deleted: true };
  let result = mergeNotes(deepFreeze([oldText]), deepFreeze([laterMarker]));
  assert.deepEqual(
    result,
    [{ id: "n1", word: "huis", at: T2, deleted: true }],
    "the later marker does not win over an earlier text, theirs later",
  );
  assert.ok(!Object.hasOwn(result[0], "text"), "the marker kept a text, theirs later");
  result = mergeNotes(deepFreeze([laterMarker]), deepFreeze([oldText]));
  assert.deepEqual(
    result,
    [{ id: "n1", word: "huis", at: T2, deleted: true }],
    "the later marker does not win over an earlier text, mine later",
  );
  assert.ok(!Object.hasOwn(result[0], "text"), "the marker kept a text, mine later");

  const earlierMarker = { id: "n1", word: "huis", at: T1, deleted: true };
  assert.deepEqual(
    mergeNotes(deepFreeze([earlierMarker]), deepFreeze([newText])),
    [{ id: "n1", word: "huis", text: "noot", at: T2 }],
    "the later text does not win over an earlier marker, theirs later",
  );
  assert.deepEqual(
    mergeNotes(deepFreeze([newText]), deepFreeze([earlierMarker])),
    [{ id: "n1", word: "huis", text: "noot", at: T2 }],
    "the later text does not win over an earlier marker, mine later",
  );
});

test("C12.9: of two with the same moment the marker wins, then the lesser text, then the lesser word", async () => {
  const { mergeNotes } = await load();
  const text = { id: "n1", word: "huis", text: "aap", at: T1 };
  const marker = { id: "n1", word: "huis", at: T1, deleted: true };
  let result = mergeNotes(deepFreeze([text]), deepFreeze([marker]));
  assert.deepEqual(result, [marker], "the marker does not win over a text, mine first");
  assert.ok(!Object.hasOwn(result[0], "text"), "the marker kept a text, mine first");
  result = mergeNotes(deepFreeze([marker]), deepFreeze([text]));
  assert.deepEqual(result, [marker], "the marker does not win over a text, theirs first");
  assert.ok(!Object.hasOwn(result[0], "text"), "the marker kept a text, theirs first");

  const aap = { id: "n1", word: "huis", text: "aap", at: T1 };
  const noot = { id: "n1", word: "huis", text: "noot", at: T1 };
  assert.deepEqual(
    mergeNotes(deepFreeze([aap]), deepFreeze([noot])),
    [aap],
    "the greater text wins, mine first",
  );
  assert.deepEqual(
    mergeNotes(deepFreeze([noot]), deepFreeze([aap])),
    [aap],
    "the greater text wins, theirs first",
  );

  const boomAap = { id: "n1", word: "boom", text: "aap", at: T1 };
  const huisAap = { id: "n1", word: "huis", text: "aap", at: T1 };
  assert.deepEqual(
    mergeNotes(deepFreeze([huisAap]), deepFreeze([boomAap])),
    [boomAap],
    "the greater word wins, mine first",
  );
  assert.deepEqual(
    mergeNotes(deepFreeze([boomAap]), deepFreeze([huisAap])),
    [boomAap],
    "the greater word wins, theirs first",
  );

  const boomMarker = { id: "n1", word: "boom", at: T1, deleted: true };
  const huisMarker = { id: "n1", word: "huis", at: T1, deleted: true };
  assert.deepEqual(
    mergeNotes(deepFreeze([huisMarker]), deepFreeze([boomMarker])),
    [boomMarker],
    "the greater word wins between markers, mine first",
  );
  assert.deepEqual(
    mergeNotes(deepFreeze([boomMarker]), deepFreeze([huisMarker])),
    [boomMarker],
    "the greater word wins between markers, theirs first",
  );
});

test("C12.10: mergeNotes gives the same in either order and either grouping, sorted by id, and changes no list", async () => {
  const { mergeNotes } = await load();
  const lists = deepFreeze(
    structuredClone({
      none: [],
      one: [{ id: "n1", word: "huis", text: "aap", at: T1 }],
      changed: [{ id: "n1", word: "huis", text: "noot", at: T2 }],
      deleted: [{ id: "n1", word: "huis", at: T2, deleted: true }],
      sameMoment: [{ id: "n1", word: "huis", text: "mies", at: T1 }],
      other: [{ id: "n2", word: "boom", text: "vuur", at: T1 }],
      both: [
        { id: "n2", word: "boom", text: "vuur", at: T1 },
        { id: "n1", word: "huis", text: "aap", at: T1 },
      ],
    }),
  );
  const clone = structuredClone(lists);
  const names = Object.keys(lists);
  const byId = (p, q) => (p.id < q.id ? -1 : p.id > q.id ? 1 : 0);

  for (const x of names) {
    for (const y of names) {
      const merged = mergeNotes(lists[x], lists[y]);
      assert.deepEqual(
        merged,
        mergeNotes(lists[y], lists[x]),
        `${x} and ${y}: not the same in either order`,
      );
      const ids = merged.map((note) => note.id);
      assert.deepEqual(ids, [...ids].sort(), `${x} and ${y}: not sorted by id`);
    }
    assert.deepEqual(
      mergeNotes(lists[x], lists[x]),
      [...lists[x]].sort(byId),
      `${x} with itself does not hold what it holds`,
    );
  }
  assert.deepEqual(
    mergeNotes(lists.both, lists.both),
    [
      { id: "n1", word: "huis", text: "aap", at: T1 },
      { id: "n2", word: "boom", text: "vuur", at: T1 },
    ],
    "both with itself is not the two notes, sorted by id",
  );

  for (const x of names) {
    for (const y of names) {
      for (const z of names) {
        assert.deepEqual(
          mergeNotes(deepFreeze(mergeNotes(lists[x], lists[y])), lists[z]),
          mergeNotes(lists[x], deepFreeze(mergeNotes(lists[y], lists[z]))),
          `${x}, ${y}, ${z}: the grouping changes the result`,
        );
      }
    }
  }
  assert.deepEqual(lists, clone, "a list handed in was changed");
});
