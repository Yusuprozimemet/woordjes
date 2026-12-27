// What app/backup-view.js writes for the Backup screen (the spec's C06.9 and C06.10): where the
// progress is, the save button, the file field, a picked file's counts or its refusal, and the
// screen with a saved progress that cannot be read. Each test loads the module inside itself, so
// that on a tree without the file each test fails by an assertion and not by an import error that
// prints an absolute path. States are made by `act`, as the page makes them; picked files by
// `backupOf`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { backupOf, firstState, writeProgress } from "../app/progress.js";
import { act } from "../app/schedule.js";

const DAY = "2026-12-27";
const DATA = { words: [], groups: [], links: [] };
const ONLY_HERE = "Your progress is only on this phone.";
const CANNOT_READ = "The saved progress cannot be read.";
const NOT_BACKUP = "This is not a Woordjes backup.";
const NOT_SAVED = "Not saved. The phone refused to store it.";

async function load() {
  let mod;
  try {
    mod = await import("../app/backup-view.js");
  } catch (error) {
    assert.fail(`no app/backup-view.js (${error.code ?? error.name})`);
  }
  assert.equal(typeof mod.backupView, "function", "no backupView");
  return mod.backupView;
}

const card = { box: 2, due: "2027-01-03", misses: 0, started: "2026-12-20" };

// This phone: two words, `weg` retired from the word file (DATA holds no word: every one is).
function phone() {
  return {
    version: 1,
    words: { huis: card, weg: card },
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  };
}

// The file: three words, saved on 2026-12-20.
function fileText() {
  const progress = { ...phone(), words: { boom: card, kat: card, vis: card } };
  return backupOf(progress, "2026-12-20").text;
}

const noSave = () => assert.fail("save called");

// The Backup screen opened from Today on a phone whose saved text is `saved`.
function opened(saved) {
  return act(firstState(saved), { to: "backup" }, DATA, DAY, noSave);
}

function pick(state, text) {
  return act(state, { to: "pickBackup", text }, DATA, DAY, noSave);
}

// What the screen shows, one entry per check, so that a failure names each difference.
function shows(html) {
  return {
    onlyHere: html.includes(ONLY_HERE),
    save: /<button[^>]*data-to="saveBackup"[^>]*>Save a backup file<\/button>/.test(html),
    field: /<input type="file"[^>]*data-to="pickBackup"/.test(html),
    inFile: html.match(/In the file: [^<]*/)?.[0] ?? null,
    onPhone: html.match(/On this phone: [^<]*/)?.[0] ?? null,
    replace: /<button[^>]*data-to="replace"[^>]*>Replace my progress<\/button>/.test(html),
    keep: /<button[^>]*data-to="keep"[^>]*>Keep what I have<\/button>/.test(html),
    problems: [...html.matchAll(/<p class="problem">([^<]*)<\/p>/g)].map((m) => m[1]),
    message: html.match(/<p class="message">([^<]*)<\/p>/)?.[1] ?? null,
  };
}

test("C06.9: the Backup screen says where the progress is, saves it, picks a file and shows a good one's counts or a refused one's sentence", async () => {
  const backupView = await load();
  const state = opened(writeProgress(phone()));
  const own = { onlyHere: true, save: true, field: true, message: null };
  const none = { inFile: null, onPhone: null, replace: false, keep: false, problems: [] };
  assert.deepEqual(shows(backupView(state)), { ...own, ...none });
  assert.deepEqual(shows(backupView(pick(state, fileText()))), {
    ...own,
    inFile: "In the file: 3 words, saved 2026-12-20",
    onPhone: "On this phone: 2 words",
    replace: true,
    keep: true,
    problems: [],
  });
  assert.deepEqual(shows(backupView(pick(state, "not a backup"))), {
    ...own,
    ...none,
    problems: [NOT_BACKUP],
  });
  // One word on each side reads `1 word`; a replace the phone refused shows C04.6's message.
  const one = { ...phone(), words: { huis: card } };
  const single = pick(opened(writeProgress(one)), backupOf(one, "2026-12-21").text);
  const refused = act(single, { to: "replace" }, DATA, DAY, () => false);
  assert.deepEqual(shows(backupView(refused)), {
    ...own,
    inFile: "In the file: 1 word, saved 2026-12-21",
    onPhone: "On this phone: 1 word",
    replace: true,
    keep: true,
    problems: [],
    message: NOT_SAVED,
  });
});

test("C06.10: with a saved progress that cannot be read, the Backup screen shows its sentence, no save, the file field and the file's count alone", async () => {
  const backupView = await load();
  const state = opened("{not json");
  assert.equal(state.problem, CANNOT_READ, "the phone's progress was read");
  const own = { onlyHere: false, save: false, field: true, message: null };
  assert.deepEqual(shows(backupView(state)), {
    ...own,
    inFile: null,
    onPhone: null,
    replace: false,
    keep: false,
    problems: [CANNOT_READ],
  });
  assert.deepEqual(shows(backupView(pick(state, fileText()))), {
    ...own,
    inFile: "In the file: 3 words, saved 2026-12-20",
    onPhone: null,
    replace: true,
    keep: true,
    problems: [CANNOT_READ],
  });
});
