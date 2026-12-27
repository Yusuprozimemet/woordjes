// What the dashboard's workflow builds and where (the spec's C01.16): the app is copied to site/
// and the dashboard is built under site/dashboard/, after the copy.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const text = readFileSync(new URL("../.github/workflows/dashboard.yml", import.meta.url), "utf8");

test("C01.16: the workflow copies the app to site and builds the dashboard under site/dashboard", () => {
  assert.ok(!text.includes("site/index.html"), "dashboard.yml builds to site/index.html");
  assert.ok(text.includes("node scripts/site.js site"));
  assert.ok(text.includes("--build site/dashboard/index.html"));
  const copy = text.indexOf("node scripts/site.js site");
  const build = text.indexOf("--build site/dashboard/index.html");
  const folder = text.indexOf("mkdir -p site/dashboard");
  assert.ok(folder >= 0, "nothing makes site/dashboard, and the build does not");
  assert.ok(copy < folder && folder < build, "the copy, the folder, then the dashboard");
});
