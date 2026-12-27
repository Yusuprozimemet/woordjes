// The driver (agentic-workflow-driver) starts two of the kit's scripts by the path they had before
// kit-v3. The files in scripts/ must behave as the kit's own: same exit code, output and last error line.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const python = process.platform === "win32" ? "python" : "python3";

function run(script, args) {
  const env = {
    ...process.env,
    PR_BRANCH: "nowhere/x",
    PR_TITLE: "x",
    PR_BODY: "",
    PYTHONUTF8: "1",
  };
  const done = spawnSync(python, [script, ...args], { cwd: root, env, encoding: "utf8" });
  assert.equal(done.error, undefined);
  return { status: done.status, out: done.stdout, error: done.stderr.trim().split(/\r?\n/).at(-1) };
}

test("scripts/pr-names.py refuses a branch as the kit's own does", () => {
  const kit = run("tooling/gates/pr-names.py", ["HEAD", "HEAD"]);
  assert.equal(kit.status, 1);
  assert.match(kit.out, /nowhere\/x/);
  assert.deepEqual(run("scripts/pr-names.py", ["HEAD", "HEAD"]), kit);
});

// CI's runner for these tests has no numpy: there both stop on the same missing module, so CI sees
// only that the kit's file is found and started. Lost arguments are seen where numpy is installed.
test("scripts/spec-drift.py answers as the kit's own does", () => {
  const kit = run("dashboard/build/spec-drift.py", ["--help"]);
  assert.match(kit.out + kit.error, /--cache|numpy/);
  assert.deepEqual(run("scripts/spec-drift.py", ["--help"]), kit);
});
