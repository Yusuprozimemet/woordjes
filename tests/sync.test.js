// What app/sync.js's mergeProgress does (the spec's "The merge": C09.12 to C09.16, and C12.11 for the
// notes). The module is loaded inside each test, so that on a tree without it each test fails by an
// assertion and not by an import error that prints an absolute path. Every expected entry is written
// out as text here, never computed with the code under test.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

async function load() {
  if (!existsSync(new URL("../app/sync.js", import.meta.url))) {
    assert.fail("app/sync.js does not exist");
  }
  return import("../app/sync.js");
}

// A progress of version 2 with the given words and, unless the rest say otherwise, the settings and
// pairs a fresh device has.
function progress(words, rest = {}) {
  return { version: 2, words, pairs: {}, settings: { newPerDay: 8, front: "English" }, ...rest };
}

// Freezes the value and everything in it, so that a change to it throws in strict mode.
function deepFreeze(value) {
  if (typeof value === "object" && value !== null) {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

test("C09.12: a word only one side has is kept, and of a word both have the later answer is kept whole", async () => {
  const { mergeProgress } = await load();
  const late = {
    box: 1,
    due: "2027-03-11",
    misses: 0,
    started: "2027-03-05",
    at: "2027-03-10T08:00:00.000Z",
  };
  const early = {
    box: 3,
    due: "2027-03-16",
    misses: 2,
    started: "2027-02-01",
    at: "2027-03-09T08:00:00.000Z",
  };
  const H = {
    box: 2,
    due: "2027-03-13",
    misses: 1,
    started: "2027-03-01",
    at: "2027-03-08T08:00:00.000Z",
  };
  const B = {
    box: 1,
    due: "2027-03-11",
    misses: 0,
    started: "2027-03-10",
    at: "2027-03-09T10:00:00.000Z",
  };
  const merged1 = mergeProgress(
    progress({ huis: H, kat: early }),
    progress({ boom: B, kat: late }),
  );
  assert.deepEqual(
    merged1.words,
    { huis: H, kat: late, boom: B },
    "the later answer on theirs side",
  );
  const merged2 = mergeProgress(
    progress({ huis: H, kat: late }),
    progress({ boom: B, kat: early }),
  );
  assert.deepEqual(merged2.words, { huis: H, kat: late, boom: B }, "the later answer on mine side");
  const later2 = {
    box: 4,
    due: "2027-03-24",
    misses: 0,
    started: "2027-03-05",
    at: "2027-03-10T08:00:00.000Z",
  };
  const mineWins = mergeProgress(progress({ kat: later2 }), progress({ kat: early }));
  assert.deepEqual(mineWins.words.kat, later2, "the later answer in the higher box, mine side");
  const theirsWins = mergeProgress(progress({ kat: early }), progress({ kat: later2 }));
  assert.deepEqual(theirsWins.words.kat, later2, "the later answer in the higher box, theirs side");
  // A word spelled as a name every object has is a word like any other, on either side.
  const odd = JSON.parse(
    '{"constructor":{"box":1,"due":"2027-03-11"},"__proto__":{"box":2,"due":"2027-03-12"}}',
  );
  for (const [order, mine, theirs] of [
    ["mine side", progress(odd), progress({})],
    ["theirs side", progress({}), progress(odd)],
  ]) {
    const words = mergeProgress(mine, theirs).words;
    assert.deepEqual(
      Object.entries(words),
      Object.entries(odd),
      `a word named constructor or __proto__ only on ${order} is kept`,
    );
  }
});

test("C09.13: of two entries with the same moment the lower box, then more misses, then the earlier due day, then the earlier start wins, in both orders", async () => {
  const { mergeProgress } = await load();
  const at = "2027-03-10T08:00:00.000Z";
  const cases = [
    {
      name: "lower box",
      x: { box: 2, due: "2027-03-13", misses: 0, started: "2027-03-01", at },
      y: { box: 3, due: "2027-03-17", misses: 3, started: "2027-03-01", at },
      winner: { box: 2, due: "2027-03-13", misses: 0, started: "2027-03-01", at },
    },
    {
      name: "more misses",
      x: { box: 2, due: "2027-03-13", misses: 4, started: "2027-03-01", at },
      y: { box: 2, due: "2027-03-12", misses: 1, started: "2027-03-01", at },
      winner: { box: 2, due: "2027-03-13", misses: 4, started: "2027-03-01", at },
    },
    {
      name: "earlier due day",
      x: { box: 2, due: "2027-03-12", misses: 1, started: "2027-03-02", at },
      y: { box: 2, due: "2027-03-13", misses: 1, started: "2027-03-01", at },
      winner: { box: 2, due: "2027-03-12", misses: 1, started: "2027-03-02", at },
    },
    {
      name: "earlier start",
      x: { box: 2, due: "2027-03-12", misses: 1, started: "2027-03-02", at },
      y: { box: 2, due: "2027-03-12", misses: 1, started: "2027-03-01", at },
      winner: { box: 2, due: "2027-03-12", misses: 1, started: "2027-03-01", at },
    },
  ];
  for (const { name, x, y, winner } of cases) {
    const xy = mergeProgress(progress({ kat: x }), progress({ kat: y }));
    assert.deepEqual(xy.words.kat, winner, `${name}, first argument is mine`);
    const yx = mergeProgress(progress({ kat: y }), progress({ kat: x }));
    assert.deepEqual(yx.words.kat, winner, `${name}, first argument is theirs`);
  }
});

test("C09.14: the merge of any two or three of a list of progresses does not depend on the order or the grouping", async () => {
  const { mergeProgress: m } = await load();
  const none = progress({});
  const one = progress({
    huis: {
      box: 2,
      due: "2027-03-13",
      misses: 1,
      started: "2027-03-01",
      at: "2027-03-10T08:00:00.000Z",
    },
  });
  const earlier = progress({
    huis: {
      box: 4,
      due: "2027-03-20",
      misses: 0,
      started: "2027-02-01",
      at: "2027-03-06T08:00:00.000Z",
    },
  });
  const later = progress({
    huis: {
      box: 1,
      due: "2027-03-12",
      misses: 2,
      started: "2027-03-02",
      at: "2027-03-11T08:00:00.000Z",
    },
  });
  const sameMoment = progress({
    huis: {
      box: 3,
      due: "2027-03-17",
      misses: 1,
      started: "2027-03-01",
      at: "2027-03-10T08:00:00.000Z",
    },
  });
  const others = progress({
    boom: {
      box: 1,
      due: "2027-03-11",
      misses: 0,
      started: "2027-03-10",
      at: "2027-03-10T09:00:00.000Z",
    },
    kat: {
      box: 5,
      due: "2027-04-09",
      misses: 0,
      started: "2027-01-01",
      at: "2027-03-10T10:00:00.000Z",
    },
  });
  const list = [
    ["none", none],
    ["one", one],
    ["earlier", earlier],
    ["later", later],
    ["sameMoment", sameMoment],
    ["others", others],
  ];

  assert.deepEqual(
    m(one, sameMoment).words.huis,
    one.words.huis,
    "box 2 beats box 3 at the same moment",
  );
  assert.deepEqual(m(none, others).words, others.words, "a list with no words merges the other");

  for (const [an, a] of list) {
    for (const [bn, b] of list) {
      assert.deepEqual(m(a, b).words, m(b, a).words, `${an} and ${bn} in both orders`);
      assert.deepEqual(
        m(m(a, b), a).words,
        m(a, b).words,
        `${an} and ${bn} merged again with ${an}`,
      );
      assert.deepEqual(
        m(m(a, b), b).words,
        m(a, b).words,
        `${an} and ${bn} merged again with ${bn}`,
      );
    }
  }
  for (const [an, a] of list) {
    for (const [bn, b] of list) {
      for (const [cn, c] of list) {
        assert.deepEqual(
          m(m(a, b), c).words,
          m(a, m(b, c)).words,
          `${an}, ${bn} and ${cn} grouped both ways`,
        );
      }
    }
  }
});

test("C12.11: the notes are mergeNotes of the two, the settings and pairs are mine's, the version is 3, and neither progress handed in is changed", async () => {
  const { mergeProgress } = await load();
  const rawMine = progress(
    {
      huis: {
        box: 2,
        due: "2027-03-12",
        misses: 0,
        started: "2027-03-01",
        at: "2027-03-10T08:00:00.000Z",
      },
    },
    {
      version: 1,
      pairs: { "de|huis": { box: 2, due: "2027-03-12" } },
      settings: { newPerDay: 5, front: "Dutch" },
      notes: [{ id: "n1", word: "huis", text: "mijn", at: "2027-03-10T10:00:00.000Z" }],
    },
  );
  const rawTheirs = progress(
    {
      boom: {
        box: 1,
        due: "2027-03-11",
        misses: 0,
        started: "2027-03-10",
        at: "2027-03-10T09:00:00.000Z",
      },
      huis: {
        box: 3,
        due: "2027-03-12",
        misses: 0,
        started: "2027-03-01",
        at: "2027-03-10T11:00:00.000Z",
      },
    },
    {
      pairs: { "het|boek": { box: 1, due: "2027-03-11" } },
      settings: { newPerDay: 12, front: "English" },
      notes: [
        { id: "n2", word: "kat", text: "van hen", at: "2027-03-09T10:00:00.000Z" },
        { id: "n1", word: "huis", text: "ouder", at: "2027-03-09T10:00:00.000Z" },
      ],
    },
  );
  const cloneMine = structuredClone(rawMine);
  const cloneTheirs = structuredClone(rawTheirs);
  const mine = deepFreeze(rawMine);
  const theirs = deepFreeze(rawTheirs);
  const notesOfBoth = [
    { id: "n1", word: "huis", text: "mijn", at: "2027-03-10T10:00:00.000Z" },
    { id: "n2", word: "kat", text: "van hen", at: "2027-03-09T10:00:00.000Z" },
  ];

  let merged;
  assert.doesNotThrow(() => {
    merged = mergeProgress(mine, theirs);
  }, "mergeProgress changes neither frozen progress handed in");
  assert.deepEqual(merged.notes, notesOfBoth, "the notes are not those of both, merged");
  assert.deepEqual(
    merged.words.huis,
    {
      box: 3,
      due: "2027-03-12",
      misses: 0,
      started: "2027-03-01",
      at: "2027-03-10T11:00:00.000Z",
    },
    "huis is not theirs' later entry",
  );
  assert.deepEqual(
    merged.words.boom,
    {
      box: 1,
      due: "2027-03-11",
      misses: 0,
      started: "2027-03-10",
      at: "2027-03-10T09:00:00.000Z",
    },
    "boom is not kept",
  );
  assert.deepEqual(merged.settings, { newPerDay: 5, front: "Dutch" }, "the settings are mine's");
  assert.deepEqual(
    merged.pairs,
    { "de|huis": { box: 2, due: "2027-03-12" } },
    "the pairs are mine's",
  );
  assert.equal(merged.version, 3, "the version is 3, though mine was version 1");
  assert.deepEqual(mine, cloneMine, "mine is unchanged");
  assert.deepEqual(theirs, cloneTheirs, "theirs is unchanged");

  const swapped = mergeProgress(theirs, mine);
  assert.deepEqual(
    swapped.settings,
    { newPerDay: 12, front: "English" },
    "the settings follow the first argument",
  );
  assert.deepEqual(
    swapped.notes,
    notesOfBoth,
    "the notes do not follow the merge in the other order",
  );
  assert.deepEqual(
    mergeProgress(progress({}), theirs).notes,
    [
      { id: "n1", word: "huis", text: "ouder", at: "2027-03-09T10:00:00.000Z" },
      { id: "n2", word: "kat", text: "van hen", at: "2027-03-09T10:00:00.000Z" },
    ],
    "a first side without notes does not count as none",
  );
  assert.deepEqual(
    mergeProgress(mine, progress({})).notes,
    [{ id: "n1", word: "huis", text: "mijn", at: "2027-03-10T10:00:00.000Z" }],
    "a second side without notes does not count as none",
  );
});

test("C09.16: a version 1 and a version 2 text, read, merged, written and read again, give the words written out", async () => {
  const { mergeProgress } = await load();
  const { readProgress, writeProgress } = await import("../app/progress.js");
  const first = JSON.stringify({
    version: 1,
    words: {
      kat: { box: 3, due: "2027-03-31", misses: 1, started: "2027-03-01" },
      huis: { box: 1, due: "2027-03-20", misses: 0, started: "2027-03-15" },
    },
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  });
  const second = (at) =>
    JSON.stringify({
      version: 2,
      words: {
        kat: { box: 1, due: "2027-03-25", misses: 2, started: "2027-03-02", at },
        boom: {
          box: 2,
          due: "2027-03-26",
          misses: 0,
          started: "2027-03-20",
          at: "2027-03-23T12:00:00.000Z",
        },
      },
      pairs: {},
      settings: { newPerDay: 8, front: "English" },
    });

  const cases = [
    {
      name: "answered a millisecond after the first's moment",
      at: "2027-03-24T00:00:00.001Z",
      kat: {
        box: 1,
        due: "2027-03-25",
        misses: 2,
        started: "2027-03-02",
        at: "2027-03-24T00:00:00.001Z",
      },
    },
    {
      name: "answered a millisecond before the first's moment",
      at: "2027-03-23T23:59:59.999Z",
      kat: {
        box: 3,
        due: "2027-03-31",
        misses: 1,
        started: "2027-03-01",
        at: "2027-03-24T00:00:00.000Z",
      },
    },
  ];
  for (const { name, at, kat } of cases) {
    const merged = mergeProgress(readProgress(first).progress, readProgress(second(at)).progress);
    const back = readProgress(writeProgress(merged)).progress;
    assert.deepEqual(back, merged, `${name}: what mergeProgress gave comes back unchanged`);
    assert.deepEqual(
      back.words,
      {
        kat,
        huis: {
          box: 1,
          due: "2027-03-20",
          misses: 0,
          started: "2027-03-15",
          at: "2027-03-19T00:00:00.000Z",
        },
        boom: {
          box: 2,
          due: "2027-03-26",
          misses: 0,
          started: "2027-03-20",
          at: "2027-03-23T12:00:00.000Z",
        },
      },
      `${name}: the words`,
    );
  }
});

test("C10.4: the six requests carry their method, whole URL, headers and body, and the password is in the sign-in alone", async () => {
  const sync = await load();
  for (const name of [
    "signInRequest",
    "refreshRequest",
    "signOutRequest",
    "fetchRequest",
    "firstWriteRequest",
    "nextWriteRequest",
  ]) {
    assert.equal(typeof sync[name], "function", `app/sync.js gives no ${name}`);
  }
  const key = "sb_publishable_XxpwSQdWDXuNUwoJueewCg_3ns3jOHw";
  const copy = { version: 2, words: {} };
  const cases = [
    {
      name: "signInRequest",
      request: sync.signInRequest('a"b&é@example.com', 'p"w&é'),
      method: "POST",
      url: "https://swwnhnszqvpeswtuxiif.supabase.co/auth/v1/token?grant_type=password",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: { email: 'a"b&é@example.com', password: 'p"w&é' },
    },
    {
      name: "refreshRequest",
      request: sync.refreshRequest("refresh-1"),
      method: "POST",
      url: "https://swwnhnszqvpeswtuxiif.supabase.co/auth/v1/token?grant_type=refresh_token",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: { refresh_token: "refresh-1" },
    },
    {
      name: "signOutRequest",
      request: sync.signOutRequest("access-1"),
      method: "POST",
      url: "https://swwnhnszqvpeswtuxiif.supabase.co/auth/v1/logout?scope=local",
      headers: { apikey: key, Authorization: "Bearer access-1" },
      body: undefined,
    },
    {
      name: "fetchRequest",
      request: sync.fetchRequest("access-1"),
      method: "GET",
      url: "https://swwnhnszqvpeswtuxiif.supabase.co/rest/v1/progress?select=rev,copy",
      headers: { apikey: key, Authorization: "Bearer access-1" },
      body: undefined,
    },
    {
      name: "firstWriteRequest",
      request: sync.firstWriteRequest("access-1", copy),
      method: "POST",
      url: "https://swwnhnszqvpeswtuxiif.supabase.co/rest/v1/progress",
      headers: {
        apikey: key,
        Authorization: "Bearer access-1",
        Prefer: "return=minimal",
        "Content-Type": "application/json",
      },
      body: { rev: 1, copy: { version: 2, words: {} } },
    },
    {
      name: "nextWriteRequest",
      request: sync.nextWriteRequest("access-1", 4, copy),
      method: "PATCH",
      url: "https://swwnhnszqvpeswtuxiif.supabase.co/rest/v1/progress?rev=eq.4&select=rev",
      headers: {
        apikey: key,
        Authorization: "Bearer access-1",
        Prefer: "return=representation",
        "Content-Type": "application/json",
      },
      body: { rev: 5, copy: { version: 2, words: {} } },
    },
  ];
  for (const c of cases) {
    const r = c.request;
    assert.equal(r.method, c.method, `${c.name}: method`);
    assert.equal(r.url, c.url, `${c.name}: url`);
    assert.deepEqual(r.headers, c.headers, `${c.name}: headers`);
    assert.deepEqual(
      r.body === undefined ? undefined : JSON.parse(r.body),
      c.body,
      `${c.name}: body`,
    );
  }
  const holds = cases.map((c) =>
    [c.request.url, JSON.stringify(c.request.headers), c.request.body ?? ""].some((t) =>
      t.includes("w&é"),
    ),
  );
  assert.deepEqual(
    holds,
    [true, false, false, false, false, false],
    "the password is in the sign-in alone",
  );
  const signIn = JSON.parse(cases[0].request.body);
  assert.equal(signIn.password, 'p"w&é', "the password is written as it was typed");
  assert.equal(signIn.email, 'a"b&é@example.com', "the e-mail address is written as it was typed");
});

test("C12.12: copyOf and readCopy carry the notes beside the words, and readCopy says why it cannot read a copy", async () => {
  const sync = await load();
  assert.equal(typeof sync.copyOf, "function", "app/sync.js gives no copyOf");
  assert.equal(typeof sync.readCopy, "function", "app/sync.js gives no readCopy");
  const n1 = {
    id: "2027-03-01T09:00:00.000Z-a",
    word: "huis",
    text: "het huis",
    at: "2027-03-01T09:00:00.000Z",
  };
  const m3 = {
    id: "2027-03-01T08:00:00.000Z-c",
    word: "kat",
    at: "2027-03-01T08:00:00.000Z",
    deleted: true,
  };
  const words = {
    huis: {
      box: 2,
      due: "2027-03-03",
      misses: 0,
      started: "2027-03-01",
      at: "2027-03-01T10:00:00.000Z",
    },
    kat: {
      box: 1,
      due: "2027-03-02",
      misses: 1,
      started: "2027-03-01",
      at: "2027-03-01T11:00:00.000Z",
    },
  };
  const full = progress(words, {
    pairs: {
      huis: {
        box: 1,
        due: "2027-03-02",
        misses: 0,
        started: "2027-03-01",
        at: "2027-03-01T09:00:00.000Z",
      },
    },
    settings: { newPerDay: 12, front: "Dutch" },
    notes: [n1, m3],
  });
  const copy = sync.copyOf(full);
  assert.deepEqual(
    copy,
    { version: 3, words, notes: [n1, m3] },
    "copyOf gives no version 3 copy with the words and notes alone",
  );
  assert.deepEqual(
    sync.readCopy(JSON.parse(JSON.stringify(copy))),
    { words, notes: [n1, m3] },
    "the copy reads back to its words and notes",
  );
  assert.deepEqual(
    sync.readCopy({ version: 2, words }),
    { words, notes: [] },
    "a copy of version 2 reads with no notes",
  );
  assert.deepEqual(
    sync.readCopy({ version: 4, words }),
    { problem: "newer" },
    "a copy of version 4 is newer",
  );
  assert.deepEqual(
    sync.readCopy({ version: 3, words, notes: null }),
    { problem: "unreadable" },
    "a copy whose notes are not a list is unreadable",
  );
  const boxNine = {
    kat: {
      box: 9,
      due: "2027-03-02",
      misses: 0,
      started: "2027-03-01",
      at: "2027-03-01T11:00:00.000Z",
    },
  };
  for (const bad of [null, [], { version: 2 }, { version: 2, words: boxNine }]) {
    assert.deepEqual(
      sync.readCopy(bad),
      { problem: "unreadable" },
      `${JSON.stringify(bad)} is unreadable`,
    );
  }
});
