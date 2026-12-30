// C13.1 of Day 13: the room made in `app/schedule.js`. The box's presses and the save helpers
// they share move to `app/note-presses.js`, and `app/schedule.js` imports `box` from it.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("C13.1: app/note-presses.js holds the box's presses, and app/schedule.js imports box from it", async () => {
  assert.ok(
    existsSync(new URL("../app/note-presses.js", import.meta.url)),
    "there is no app/note-presses.js",
  );
  const mod = await import("../app/note-presses.js");
  assert.equal(typeof mod.box, "function", "app/note-presses.js exports no box");
  const schedule = readFileSync(new URL("../app/schedule.js", import.meta.url), "utf8");
  assert.match(
    schedule,
    /import\s*\{[^}]*\bbox\b[^}]*\}\s*from\s*"\.\/note-presses\.js"/,
    "app/schedule.js does not import box from ./note-presses.js",
  );
  for (const name of [
    "box",
    "typeNote",
    "addNote",
    "changeNote",
    "saveNote",
    "deleteNote",
    "cancelNote",
  ]) {
    const declared = new RegExp(
      `^(export\\s+)?(async\\s+)?(function|const|let|var|class)\\s+${name}\\b`,
      "m",
    );
    assert.ok(!declared.test(schedule), `app/schedule.js declares ${name}`);
  }
});
