// What app/sync.js's exchange does (the spec's Day 10, "One exchange", criteria C10.8 and C10.9, and
// Day 12's C12.13 and C12.14), run against the faked table in tests/fake-table.js. The module is loaded
// inside each test, so that on a tree without it each test fails by an assertion and not by an import
// error that prints an absolute path. Every expected row, entry and list is written out here, never computed with the code under test.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { fakeTable, kinds } from "./fake-table.js";

async function load() {
  if (!existsSync(new URL("../app/sync.js", import.meta.url))) {
    assert.fail("app/sync.js does not exist");
  }
  return import("../app/sync.js");
}

async function exchangeOf() {
  const sync = await load();
  assert.equal(typeof sync.exchange, "function", "app/sync.js gives no exchange");
  return sync.exchange;
}

// A progress of version 2 with the given words and the settings and pairs a fresh device has.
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

// Asserts the table was asked only the six kinds of request it knows.
function sixOnly(table) {
  assert.equal(table.unknown.length, 0, "every request was one of the six");
}

// The login the device starts with, and the words of each entry used below. A later entry has a later at.
const LOGIN = { access: "access-1", refresh: "refresh-1" };

const huis09 = {
  box: 2,
  due: "2027-03-03",
  misses: 0,
  started: "2027-03-01",
  at: "2027-03-01T09:00:00.000Z",
};
const huis10 = {
  box: 2,
  due: "2027-03-03",
  misses: 0,
  started: "2027-03-01",
  at: "2027-03-01T10:00:00.000Z",
};
const huis12 = {
  box: 2,
  due: "2027-03-03",
  misses: 0,
  started: "2027-03-01",
  at: "2027-03-01T12:00:00.000Z",
};
const boom = {
  box: 1,
  due: "2027-03-02",
  misses: 1,
  started: "2027-03-01",
  at: "2027-03-01T10:00:00.000Z",
};
const kat08 = {
  box: 1,
  due: "2027-03-02",
  misses: 0,
  started: "2027-03-01",
  at: "2027-03-01T08:00:00.000Z",
};
const kat11 = {
  box: 1,
  due: "2027-03-02",
  misses: 0,
  started: "2027-03-01",
  at: "2027-03-01T11:00:00.000Z",
};
const vis9 = {
  box: 9,
  due: "2027-03-02",
  misses: 0,
  started: "2027-03-01",
  at: "2027-03-01T09:00:00.000Z",
};

// An answer hook that changes the table once, on the first request of the wanted kind, and lets the
// table answer every request as usual.
function onFirst(wanted, change) {
  let done = false;
  return (kind, request, table) => {
    if (kind === wanted && !done) {
      done = true;
      change(table);
    }
    return undefined;
  };
}

// What the hook records for a request: its kind, and its bearer token when it has one.
function eventOf(kind, request) {
  const auth = request.headers.Authorization;
  return auth === undefined ? kind : `${kind} ${auth}`;
}

test("C12.13: with no row, the first write makes row rev 1 and the known row holds the device's words", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable();
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09 })),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "firstWrite"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(got.words, { huis: huis09 }, "the words");
  assert.deepEqual(got.notes, [], "the notes");
  assert.deepEqual(
    table.row,
    { rev: 1, copy: { version: 3, words: { huis: huis09 }, notes: [] } },
    "the row in the table",
  );
  assert.deepEqual(got.known, { rev: 1, words: { huis: huis09 }, notes: [] }, "the known row");
});

test("C12.13: with a row at rev 3 holding boom, the next write makes rev 4 with huis and boom", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable({ row: { rev: 3, copy: { version: 2, words: { boom } } } });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09 })),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "nextWrite"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(got.words, { huis: huis09, boom }, "the words");
  assert.deepEqual(got.notes, [], "the notes");
  assert.deepEqual(
    table.row,
    { rev: 4, copy: { version: 3, words: { huis: huis09, boom }, notes: [] } },
    "the row in the table",
  );
  assert.deepEqual(
    got.known,
    { rev: 4, words: { huis: huis09, boom }, notes: [] },
    "the known row",
  );
});

test("C12.13: a row at rev 3 with huis and boom, merged with the same words in the other order, is not written", async () => {
  const exchange = await exchangeOf();
  const row = { rev: 3, copy: { version: 2, words: { huis: huis09, boom } } };
  const table = fakeTable({ row });
  const got = await exchange({
    progress: deepFreeze(progress({ boom, huis: huis09 })),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(got.words, { huis: huis09, boom }, "the words");
  assert.deepEqual(got.notes, [], "the notes");
  assert.deepEqual(table.row, row, "the row in the table");
  assert.deepEqual(
    got.known,
    { rev: 3, words: { huis: huis09, boom }, notes: [] },
    "the known row",
  );
});

test("C12.13: with no row and no words, nothing is written and the known row stays null", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable();
  const got = await exchange({
    progress: deepFreeze(progress({})),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(got.words, {}, "the words");
  assert.deepEqual(got.notes, [], "the notes");
  assert.equal(table.row, null);
  assert.equal(got.known, null);
});

test("C12.13: a second exchange with the known row writes only the new word, at rev 2", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable();
  const first = await exchange({
    progress: deepFreeze(progress({ huis: huis09 })),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: () => {},
  });
  const second = await exchange({
    progress: deepFreeze(progress({ huis: huis09, kat: kat11 })),
    login: LOGIN,
    known: first.known,
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "firstWrite", "nextWrite"], "the requests asked");
  assert.equal(second.result, "sent");
  assert.deepEqual(second.words, { huis: huis09, kat: kat11 });
  assert.deepEqual(second.notes, [], "the notes");
  assert.deepEqual(
    table.row,
    {
      rev: 2,
      copy: { version: 3, words: { huis: huis09, kat: kat11 }, notes: [] },
    },
    "the row in the table",
  );
  assert.deepEqual(second.known, { rev: 2, words: { huis: huis09, kat: kat11 }, notes: [] });
});

test("C10.8: a 409 on the first write reads the row again, and the later kat is kept", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable({
    answer: onFirst("firstWrite", (t) => {
      t.row = { rev: 1, copy: { version: 2, words: { huis: huis10, boom, kat: kat08 } } };
    }),
  });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09, kat: kat11 })),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(
    kinds(table),
    ["fetch", "firstWrite", "fetch", "nextWrite"],
    "the requests asked",
  );
  assert.equal(got.result, "sent");
  assert.deepEqual(
    table.row,
    {
      rev: 2,
      copy: { version: 3, words: { huis: huis10, boom, kat: kat11 }, notes: [] },
    },
    "the row in the table",
  );
  assert.deepEqual(
    got.known,
    { rev: 2, words: { huis: huis10, boom, kat: kat11 }, notes: [] },
    "the known row",
  );
});

test("C10.8: a write that loses to a newer row is sent again on that row, at its revision", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable({
    row: { rev: 1, copy: { version: 2, words: { huis: huis09 } } },
    answer: onFirst("nextWrite", (t) => {
      t.row = { rev: 2, copy: { version: 2, words: { huis: huis10 } } };
    }),
  });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09, kat: kat11 })),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(
    kinds(table),
    ["fetch", "nextWrite", "fetch", "nextWrite"],
    "the requests asked",
  );
  assert.equal(got.result, "sent");
  assert.deepEqual(
    table.row,
    {
      rev: 3,
      copy: { version: 3, words: { huis: huis10, kat: kat11 }, notes: [] },
    },
    "the row in the table",
  );
  assert.deepEqual(
    got.known,
    { rev: 3, words: { huis: huis10, kat: kat11 }, notes: [] },
    "the known row",
  );
});

test("C10.8: a known row that is out of date is written, and the newer row read again is the one kept", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable({ row: { rev: 5, copy: { version: 2, words: { huis: huis12 } } } });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis10 })),
    login: LOGIN,
    known: { rev: 2, words: { huis: huis09 } },
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["nextWrite", "fetch"], "the requests asked");
  assert.equal(got.result, "sent");
  assert.deepEqual(
    table.row,
    { rev: 5, copy: { version: 2, words: { huis: huis12 } } },
    "the row in the table",
  );
  assert.deepEqual(got.known, { rev: 5, words: { huis: huis12 }, notes: [] }, "the known row");
});

test("C10.8: when every write loses, the exchange stops after three writes and is unsent", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable({
    row: { rev: 1, copy: { version: 2, words: { boom } } },
    answer: (kind) => (kind === "nextWrite" ? { status: 200, body: [] } : undefined),
  });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09 })),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: () => {},
  });
  sixOnly(table);
  assert.deepEqual(
    kinds(table),
    ["fetch", "nextWrite", "fetch", "nextWrite", "fetch", "nextWrite"],
    "the requests asked",
  );
  assert.equal(got.result, "unsent");
  assert.deepEqual(got.words, { huis: huis09, boom }, "the words");
  assert.equal(got.known, null);
});

test("C10.8: two devices writing in turn, in either order, end with the same row: huis later, boom and kat", async () => {
  const exchange = await exchangeOf();
  const x = { huis: huis09, kat: kat11 };
  const y = { huis: huis10, boom };
  const endRow = {
    rev: 2,
    copy: { version: 3, words: { huis: huis10, boom, kat: kat11 }, notes: [] },
  };

  const first = fakeTable();
  const outcomes = [];
  for (const device of [x, y, x]) {
    outcomes.push(
      await exchange({
        progress: deepFreeze(progress(device)),
        login: LOGIN,
        known: null,
        ask: first.ask,
        keep: () => {},
      }),
    );
  }
  sixOnly(first);
  assert.deepEqual(
    outcomes.map((o) => o.result),
    ["sent", "sent", "sent"],
  );
  assert.deepEqual(first.row, endRow);

  const other = fakeTable();
  const later = [];
  for (const device of [y, x, y]) {
    later.push(
      await exchange({
        progress: deepFreeze(progress(device)),
        login: LOGIN,
        known: null,
        ask: other.ask,
        keep: () => {},
      }),
    );
  }
  sixOnly(other);
  assert.deepEqual(
    later.map((o) => o.result),
    ["sent", "sent", "sent"],
  );
  assert.deepEqual(other.row, endRow, "the row in the table");
});

// An answer hook that gives the wanted answer to every request of one kind, and lets the table answer the rest.
function answering(wanted, answer) {
  return (kind) => (kind === wanted ? answer : undefined);
}

test("C10.9: a 401 on the first read refreshes once, keeps the new pair, and sends again with it", async () => {
  const exchange = await exchangeOf();
  const events = [];
  const table = fakeTable({
    answer: (kind, request) => {
      events.push(eventOf(kind, request));
      return undefined;
    },
  });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09 })),
    login: { access: "access-0", refresh: "refresh-1" },
    known: null,
    ask: table.ask,
    keep: (pair) => events.push(`keep ${pair.access} ${pair.refresh}`),
  });
  sixOnly(table);
  assert.deepEqual(
    events,
    [
      "fetch Bearer access-0",
      "refresh",
      "keep access-2 refresh-2",
      "fetch Bearer access-2",
      "firstWrite Bearer access-2",
    ],
    "the requests and keeps, in order",
  );
  assert.equal(got.result, "sent");
});

test("C10.9: a 401 on the first write refreshes once, and the write is sent again with the new pair", async () => {
  const exchange = await exchangeOf();
  const events = [];
  let answered = false;
  const table = fakeTable({
    answer: (kind, request) => {
      events.push(eventOf(kind, request));
      if (kind === "firstWrite" && !answered) {
        answered = true;
        return { status: 401, body: {} };
      }
      return undefined;
    },
  });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09 })),
    login: LOGIN,
    known: null,
    ask: table.ask,
    keep: (pair) => events.push(`keep ${pair.access} ${pair.refresh}`),
  });
  sixOnly(table);
  assert.deepEqual(
    events,
    [
      "fetch Bearer access-1",
      "firstWrite Bearer access-1",
      "refresh",
      "keep access-2 refresh-2",
      "firstWrite Bearer access-2",
    ],
    "the requests and keeps, in order",
  );
  assert.equal(got.result, "sent");
});

test("C10.9: a refresh that ends the session ends the exchange, and any other failed refresh is unsent", async () => {
  const exchange = await exchangeOf();
  const cases = [
    { name: "400", answer: { status: 400, body: {} }, result: "ended" },
    { name: "401", answer: { status: 401, body: {} }, result: "ended" },
    { name: "403", answer: { status: 403, body: {} }, result: "ended" },
    { name: "500", answer: { status: 500, body: {} }, result: "unsent" },
    { name: "null", answer: null, result: "unsent" },
    { name: "200 {}", answer: { status: 200, body: {} }, result: "unsent" },
  ];
  for (const c of cases) {
    const events = [];
    const table = fakeTable({
      answer: (kind, request) => {
        events.push(eventOf(kind, request));
        return kind === "refresh" ? c.answer : undefined;
      },
    });
    const got = await exchange({
      progress: deepFreeze(progress({ huis: huis09 })),
      login: { access: "access-0", refresh: "refresh-1" },
      known: null,
      ask: table.ask,
      keep: (pair) => events.push(`keep ${pair.access} ${pair.refresh}`),
    });
    sixOnly(table);
    assert.deepEqual(kinds(table), ["fetch", "refresh"], `refresh answered ${c.name}`);
    assert.deepEqual(events, ["fetch Bearer access-0", "refresh"], `refresh answered ${c.name}`);
    assert.equal(got.result, c.result, `refresh answered ${c.name}`);
    assert.equal(got.known, null, `refresh answered ${c.name}`);
  }
});

test("C10.9: a fetch still answered 401 after the refresh is unsent, after one keep", async () => {
  const exchange = await exchangeOf();
  const kept = [];
  const table = fakeTable({ answer: answering("fetch", { status: 401, body: {} }) });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09 })),
    login: { access: "access-0", refresh: "refresh-1" },
    known: null,
    ask: table.ask,
    keep: (pair) => kept.push(pair),
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "refresh", "fetch"], "the requests asked");
  assert.deepEqual(kept, [{ access: "access-2", refresh: "refresh-2" }], "the logins kept");
  assert.equal(got.result, "unsent");
});

test("C10.9: a 401 on a write after the read was refreshed asks for no second refresh and is unsent", async () => {
  const exchange = await exchangeOf();
  const kept = [];
  const table = fakeTable({ answer: answering("firstWrite", { status: 401, body: {} }) });
  const got = await exchange({
    progress: deepFreeze(progress({ huis: huis09 })),
    login: { access: "access-0", refresh: "refresh-1" },
    known: null,
    ask: table.ask,
    keep: (pair) => kept.push(pair),
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "refresh", "fetch", "firstWrite"], "the requests asked");
  assert.deepEqual(kept, [{ access: "access-2", refresh: "refresh-2" }], "the logins kept");
  assert.equal(got.result, "unsent");
});

// The answers that are neither the table's nor usable: null, a refusal, a limit, a failure, and bodies
// of the wrong shape.
const BAD = [
  { name: "null", answer: null },
  { name: "403", answer: { status: 403, body: {} } },
  { name: "429", answer: { status: 429, body: {} } },
  { name: "500", answer: { status: 500, body: {} } },
  { name: "200 null", answer: { status: 200, body: null } },
  { name: "200 {}", answer: { status: 200, body: {} } },
];

// A copy that can be read, for the rows that fail on something else.
const COPY = { version: 2, words: {} };

// Each case of C12.14: the table's options, the words the device ends with, and what the exchange ends with.
const CASES = [
  ...BAD.concat([
    { name: "200 [{}]", answer: { status: 200, body: [{}] } },
    { name: "a row at rev 0", answer: { status: 200, body: [{ rev: 0, copy: COPY }] } },
    { name: "a row at rev 1.5", answer: { status: 200, body: [{ rev: 1.5, copy: COPY }] } },
    { name: "a row without copy", answer: { status: 200, body: [{ rev: 1 }] } },
    {
      name: "two rows",
      answer: {
        status: 200,
        body: [
          { rev: 1, copy: COPY },
          { rev: 2, copy: COPY },
        ],
      },
    },
  ]).map((bad) => ({
    name: `fetch answered ${bad.name}`,
    table: { answer: answering("fetch", bad.answer) },
    words: { huis: huis09 },
    result: "unsent",
    kinds: ["fetch"],
  })),
  ...BAD.map((bad) => ({
    name: `no row, firstWrite answered ${bad.name}`,
    table: { answer: answering("firstWrite", bad.answer) },
    words: { huis: huis09 },
    result: "unsent",
    kinds: ["fetch", "firstWrite"],
  })),
  ...BAD.map((bad) => ({
    name: `row rev 1 with boom, nextWrite answered ${bad.name}`,
    table: {
      row: { rev: 1, copy: { version: 2, words: { boom } } },
      answer: answering("nextWrite", bad.answer),
    },
    words: { huis: huis09, boom },
    result: "unsent",
    kinds: ["fetch", "nextWrite"],
  })),
  {
    name: "row copy of version 4",
    table: { row: { rev: 1, copy: { version: 4, words: {} } } },
    words: { huis: huis09 },
    result: "newer",
    kinds: ["fetch"],
  },
  {
    name: "row copy of version 3 whose notes is null",
    table: { row: { rev: 1, copy: { version: 3, words: {}, notes: null } } },
    words: { huis: huis09 },
    result: "unreadable",
    kinds: ["fetch"],
  },
  {
    name: "row with a word in box 9",
    table: { row: { rev: 1, copy: { version: 2, words: { vis: vis9 } } } },
    words: { huis: huis09 },
    result: "unreadable",
    kinds: ["fetch"],
  },
];

test("C12.14: each answer that is not the table's, and each row that cannot be used, ends as its case says", async () => {
  const exchange = await exchangeOf();
  for (const c of CASES) {
    const table = fakeTable(c.table);
    const device = deepFreeze(progress({ huis: huis09 }));
    const clone = structuredClone(device);
    const kept = [];
    const got = await exchange({
      progress: device,
      login: LOGIN,
      known: null,
      ask: table.ask,
      keep: (pair) => kept.push(pair),
    });
    assert.equal(table.unknown.length, 0, `${c.name}: every request was one of the six`);
    assert.deepEqual(kinds(table), c.kinds, c.name);
    assert.equal(got.result, c.result, c.name);
    assert.deepEqual(got.words, c.words, c.name);
    assert.equal(got.known, null, c.name);
    assert.deepEqual(kept, [], `${c.name}: no login was kept`);
    assert.deepEqual(device, clone, `${c.name}: the progress is unchanged`);
  }
  for (const c of CASES) {
    const got = await exchange({
      progress: deepFreeze(progress({ huis: huis09 })),
      login: LOGIN,
      known: null,
      ask: fakeTable(c.table).ask,
      keep: () => {},
    });
    assert.deepEqual(got.notes, [], `${c.name}: the notes`);
  }
});

test("C12.14: a keep that throws ends the exchange as unsent, and it never rejects", async () => {
  const exchange = await exchangeOf();
  const table = fakeTable({});
  const device = deepFreeze(progress({ huis: huis09 }));
  const got = await exchange({
    progress: device,
    login: { access: "access-0", refresh: "refresh-1" },
    known: null,
    ask: table.ask,
    keep: () => {
      throw new Error("the storage is full");
    },
  });
  sixOnly(table);
  assert.deepEqual(kinds(table), ["fetch", "refresh"], "the requests asked");
  assert.equal(got.result, "unsent");
  assert.equal(got.known, null);
});
