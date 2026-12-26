// What plan.md decided about package.json ("Decisions made before the work"), and what the
// kit's "Track tests seen red" needs from it: `npm test -- <file>` must run that file alone.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("nothing the phone loads comes from a package: package.json has no dependencies", () => {
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), []);
});

test("npm test is Node's own test runner, with no file named", () => {
  assert.equal(pkg.scripts.test, "node --test");
});
