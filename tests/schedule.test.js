// What app/schedule.js does with a day and a box (the spec's "The rules, exactly", C02.1 to C02.4,
// and the moment of an answer, C09.3).
// The module is loaded inside each test, so that on a tree without it each test fails by an
// assertion and not by an import error that prints an absolute path.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

async function load() {
  if (!existsSync(new URL("../app/schedule.js", import.meta.url))) {
    assert.fail("app/schedule.js does not exist");
  }
  return import("../app/schedule.js");
}

test("C02.1: addDays gives the same day in Amsterdam, Los Angeles and Kiritimati", async () => {
  const { addDays } = await load();
  const cases = [
    ["2026-12-31", 1, "2027-01-01"],
    ["2027-03-27", 3, "2027-03-30"],
    ["2027-10-30", 3, "2027-11-02"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2027-01-31", 30, "2027-03-02"],
  ];
  const expected = cases.map(([day, n, want]) => {
    assert.equal(addDays(day, n), want, `addDays(${day}, ${n})`);
    return want;
  });

  const script = `
    import { addDays } from ${JSON.stringify(new URL("../app/schedule.js", import.meta.url).href)};
    const days = ${JSON.stringify(cases)}.map(([day, n]) => addDays(day, n));
    console.log(JSON.stringify({ zone: Intl.DateTimeFormat().resolvedOptions().timeZone, days }));
  `;
  for (const zone of ["Europe/Amsterdam", "America/Los_Angeles", "Pacific/Kiritimati"]) {
    const child = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
      env: { ...process.env, TZ: zone },
      encoding: "utf8",
      timeout: 10000,
    });
    assert.equal(child.signal, null, `${zone}: the child process did not finish`);
    assert.equal(child.status, 0, `${zone}: the child process failed`);
    assert.deepEqual(JSON.parse(child.stdout), { zone, days: expected });
  }
});

test("C02.2: knew it moves a word up one box, and due follows the box it is put in", async () => {
  const mod = existsSync(new URL("../app/schedule.js", import.meta.url))
    ? await import("../app/schedule.js")
    : {};
  assert.equal(typeof mod.answerWord, "function", "no answerWord");
  const { answerWord } = mod;
  const day = "2026-12-27";
  const started = (box) => ({ box, due: "2026-12-20", misses: box, started: "2026-12-01" });
  const progress = {
    version: 1,
    words: {
      box1: started(1),
      box2: started(2),
      box3: started(3),
      box4: started(4),
      box5: started(5),
    },
  };

  assert.deepEqual(answerWord(progress, "nieuw", true, day).words.nieuw, {
    box: 1,
    due: "2026-12-28",
    misses: 0,
    started: "2026-12-27",
  });
  assert.deepEqual(answerWord(progress, "box1", true, day).words.box1, {
    box: 2,
    due: "2026-12-30",
    misses: 1,
    started: "2026-12-01",
  });
  assert.deepEqual(answerWord(progress, "box2", true, day).words.box2, {
    box: 3,
    due: "2027-01-03",
    misses: 2,
    started: "2026-12-01",
  });
  assert.deepEqual(answerWord(progress, "box3", true, day).words.box3, {
    box: 4,
    due: "2027-01-10",
    misses: 3,
    started: "2026-12-01",
  });
  assert.deepEqual(answerWord(progress, "box4", true, day).words.box4, {
    box: 5,
    due: "2027-01-26",
    misses: 4,
    started: "2026-12-01",
  });
  assert.deepEqual(answerWord(progress, "box5", true, day).words.box5, {
    box: 5,
    due: "2027-01-26",
    misses: 5,
    started: "2026-12-01",
  });
});

test("C02.3: did not know it puts a word back in box 1 and counts one more miss", async () => {
  const mod = existsSync(new URL("../app/schedule.js", import.meta.url))
    ? await import("../app/schedule.js")
    : {};
  assert.equal(typeof mod.answerWord, "function", "no answerWord");
  const { answerWord } = mod;
  const day = "2026-12-27";

  assert.deepEqual(answerWord({ version: 1, words: {} }, "nieuw", false, day).words.nieuw, {
    box: 1,
    due: "2026-12-28",
    misses: 1,
    started: "2026-12-27",
  });
  assert.deepEqual(answerWord({ version: 1 }, "nieuw", false, day).words.nieuw, {
    box: 1,
    due: "2026-12-28",
    misses: 1,
    started: "2026-12-27",
  });
  const progress = {
    version: 1,
    words: { oud: { box: 4, due: "2027-01-01", misses: 2, started: "2026-12-01" } },
  };
  assert.deepEqual(answerWord(progress, "oud", false, day).words.oud, {
    box: 1,
    due: "2026-12-28",
    misses: 3,
    started: "2026-12-01",
  });
});

test("C02.4: an answer returns new progress and leaves the progress it was given as it was", async () => {
  const mod = existsSync(new URL("../app/schedule.js", import.meta.url))
    ? await import("../app/schedule.js")
    : {};
  assert.equal(typeof mod.answerWord, "function", "no answerWord");
  const { answerWord } = mod;
  const progress = {
    version: 1,
    settings: { newPerDay: 8 },
    extra: { kept: true },
    words: {
      huis: { box: 2, due: "2026-12-27", misses: 1, started: "2026-12-01", note: "x" },
      boom: { box: 3, due: "2027-01-02", misses: 0, started: "2026-12-01" },
    },
    pairs: { "a|b": { box: 2, due: "2026-12-30", misses: 0 } },
  };
  const before = structuredClone(progress);

  const knew = answerWord(progress, "huis", true, "2026-12-27");
  const missed = answerWord(progress, "fiets", false, "2026-12-27");
  assert.deepEqual(progress, before);

  for (const result of [knew, missed]) {
    assert.deepEqual({ ...result, words: undefined }, { ...progress, words: undefined });
    assert.deepEqual(result.words.boom, progress.words.boom);
  }
  assert.deepEqual(missed.words.huis, progress.words.huis);
  assert.equal(knew.words.huis.note, "x");
  assert.equal(missed.words.fiets.started, "2026-12-27");
  assert.equal(knew.words.huis.started, "2026-12-01");

  const laterKnew = answerWord(missed, "fiets", true, "2026-12-28");
  const laterMissed = answerWord(missed, "fiets", false, "2026-12-28");
  assert.equal(laterKnew.words.fiets.started, "2026-12-27");
  assert.equal(laterMissed.words.fiets.started, "2026-12-27");
  assert.equal(laterKnew.words.huis.started, "2026-12-01");
});

test("C09.3: answerWord saves the moment of the answer with the answered word only", async () => {
  const { answerWord } = await load();
  const day = "2027-03-01";
  const moment = "2027-03-01T10:01:30.000Z";
  const progress = {
    version: 1,
    words: {
      oud: {
        box: 2,
        due: "2027-03-01",
        misses: 1,
        started: "2027-02-01",
        at: "2027-02-01T08:00:00.000Z",
      },
      ander: {
        box: 1,
        due: "2027-03-01",
        misses: 0,
        started: "2027-02-02",
        at: "2027-02-02T09:00:00.000Z",
      },
    },
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  };
  const before = structuredClone(progress);
  for (const dutch of ["nieuw", "oud"]) {
    for (const knew of [true, false]) {
      const withAt = answerWord(progress, dutch, knew, day, moment);
      const without = answerWord(progress, dutch, knew, day);
      assert.equal(
        withAt.words[dutch].at,
        moment,
        "the answered word has the moment of the answer",
      );
      for (const field of ["box", "due", "misses", "started"]) {
        assert.deepEqual(
          withAt.words[dutch][field],
          without.words[dutch][field],
          `${dutch} keeps its ${field} with a moment`,
        );
      }
      for (const other of Object.keys(progress.words).filter((w) => w !== dutch)) {
        assert.deepEqual(
          withAt.words[other],
          progress.words[other],
          "every other word keeps its own moment",
        );
      }
      assert.deepEqual(progress, before, "the progress handed in is not changed");
    }
  }
  for (const knew of [true, false]) {
    const { words } = answerWord(progress, "oud", knew, day);
    assert.equal("at" in words.oud, false, "without a moment the answered word has no at");
    assert.deepEqual(words.ander, progress.words.ander, "every other word keeps its own moment");
  }
});
