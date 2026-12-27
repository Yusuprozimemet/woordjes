// The colours and lines of index.html's style (the spec's C03.12): each category's fill and
// border as "Looks" gives them, each kind's line, and the page's root in English. The page is
// read as text, so that no test loads it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const categories = [
  ["verb", "#DBEAFE", "#2563EB"],
  ["noun", "#DCFCE7", "#16A34A"],
  ["adj", "#FFEDD5", "#EA580C"],
  ["adv", "#F3E8FF", "#9333EA"],
  ["expr", "#F1F5F9", "#64748B"],
  ["link", "#FCE7F3", "#DB2777"],
  ["sent", "#FEF9C3", "#CA8A04"],
];

test("C03.12: index.html's style colours each category and lines each kind, and its root is English", () => {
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
});
