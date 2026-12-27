// What app/views.js writes for the page (the spec's C01.14): the counts line and a problem line,
// as text. The module is loaded inside each test, so that on a tree without it each test fails by
// an assertion and not by an import error that prints an absolute path.
import assert from "node:assert/strict";
import { test } from "node:test";

async function load() {
  try {
    return await import("../app/views.js");
  } catch (error) {
    assert.fail(`app/views.js cannot be loaded: ${error.code ?? error.name}`);
  }
}

test("C01.14: countsView gives the three counts", async () => {
  const { countsView } = await load();
  assert.ok(
    countsView({ words: 636, groups: 70, links: 121 }).includes("636 words, 70 groups, 121 links"),
  );
  assert.ok(countsView({ words: 3, groups: 1, links: 2 }).includes("3 words, 1 groups, 2 links"));
});

test('C01.14: problemView gives the problem with <, >, & and " escaped', async () => {
  const { problemView } = await load();
  const shown = problemView('row 4: "a<b" & c');
  assert.ok(shown.includes("row 4: &quot;a&lt;b&quot; &amp; c"));
  assert.ok(!shown.includes("<b"));
  assert.ok(!shown.includes('"a'));
  assert.ok(problemView("<").includes("&lt;"));
  assert.ok(!problemView("<").includes("&amp;lt;"));
  assert.ok(problemView(">").includes("&gt;"));
});
