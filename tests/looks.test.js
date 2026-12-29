// The colours and lines of index.html's style (the spec's C11.7, Day 11): each category's fill and
// border on black, each kind's line in white, and the page's root in English. The page is read
// as text, so that no test loads it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const categories = [
  ["verb", "#0c1a33", "#6ea3ff"],
  ["noun", "#0a2214", "#4fcf80"],
  ["adj", "#2b1507", "#ff9a57"],
  ["adv", "#210f33", "#c792ff"],
  ["expr", "#171b21", "#94a3b8"],
  ["link", "#2d0f1f", "#ff7ab8"],
  ["sent", "#261e05", "#e6c04a"],
];

test("C11.7: index.html's style fills and lines each category on black, lines each kind in white, and its root is English", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const style = html.match(/<style>([\s\S]*?)<\/style>/);
  assert.ok(style !== null, "no style");
  // Each rule of the style as its selectors and its body.
  const rules = [...style[1].matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => ({
    selectors: m[1].split(",").map((s) => s.trim()),
    body: m[2],
  }));
  const bodiesOf = (cls) =>
    rules.filter((rule) => rule.selectors.includes(`.${cls}`)).map((rule) => rule.body);
  for (const [cls, fill, edge] of categories) {
    const bodies = bodiesOf(cls);
    assert.ok(bodies.length > 0, `no rule for .${cls}`);
    assert.ok(
      bodies.some((body) => new RegExp(`background(-color)?:\\s*${fill}`, "i").test(body)),
      `.${cls} has not its fill`,
    );
    assert.ok(
      bodies.some((body) => new RegExp(`border(-color)?:[^;]*${edge}`, "i").test(body)),
      `.${cls} has not its border`,
    );
  }
  for (const cls of ["same-root", "confuse"]) {
    assert.ok(
      bodiesOf(cls).some((body) => /dotted/.test(body)),
      `.${cls} is not dotted`,
    );
  }
  for (const cls of ["opposite", "similar"]) {
    const bodies = bodiesOf(cls);
    assert.ok(
      bodies.some((body) => /solid/.test(body)),
      `.${cls} is not solid`,
    );
    assert.ok(!bodies.some((body) => /dotted/.test(body)), `.${cls} is dotted`);
  }
  assert.ok(html.includes('<html lang="en">'), 'the root is not lang="en"');
  // Every kind's span is "line <kind>", so one check on .line covers all four.
  assert.ok(
    bodiesOf("line").some((body) => /border-bottom:[^;]*#ffffff/i.test(body)),
    "the kinds' line is not white",
  );
  for (const cls of ["opposite", "similar", "same-root", "confuse"]) {
    assert.ok(
      !bodiesOf(cls).some((body) => /border[^:;]*:[^;]*#|border[^:;]*color/i.test(body)),
      `.${cls} has a line colour of its own`,
    );
  }
});
