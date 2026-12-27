"""No label of the page is cut off or drawn over another mark: the gene's slanted names, graph 12's titles, graph 8's
total between the Days, graph 9's two columns, the ring's "start", and the file map's ring of files on no station.
Each is drawn from the example data, changed to the shape that once broke it. The page tests need node."""

import copy
import json
import math
import os
import re
import shutil
import subprocess
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "dashboard_page"))
from page_harness import SCRIPT, demo_data

from dashboard.tests.test_dashboard_files import FILES, files, table

# One figure drawn on a document that keeps every node: its viewBox, and each node as [tag, attributes, words].
DRAW = r"""
const fs = require("fs"), vm = require("vm"), els = {}, made = [];
const node = tag => { const n = { tag, attrs: {}, kids: [], style: {}, dataset: {}, textContent: "", hidden: false,
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k]; },
  appendChild(c) { this.kids.push(c); return c; }, append(...c) { this.kids.push(...c); }, replaceChildren(...c) { this.kids = c; },
  addEventListener() {}, querySelectorAll() { return []; }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) };
  Object.defineProperty(n, "className", { set(v) { n.attrs.class = v; }, get() { return n.attrs.class || ""; } });
  made.push(n); return n; };
const document = { createElementNS: (ns, tag) => node(tag), createElement: node, addEventListener() {}, getElementById: id => els[id] || null };
const $ = id => els[id] || (els[id] = node(id));
const ctx = vm.createContext({ DATA: JSON.parse(fs.readFileSync(0, "utf8")), document, $, node, made, window: {} });
console.log(JSON.stringify(vm.runInContext(fs.readFileSync(process.argv[1], "utf8") + `
  const M = model(DATA), keep = n => n, div = () => node("div");
  ({ gene: () => geneDraw(M.gene, div(), div(), keep), g12: () => planBar(M.g12, div(), div(), div(), keep, []),
     atp: () => atpDraw(M.atp, $, []), rng: () => rngDraw(M.rng, $, []), whr: () => ringDraw(M.whr, $, [], () => {}) })[DATA.draw]();
  const words = n => n === null || typeof n !== "object" ? String(n) : [n.textContent, ...n.kids.map(words)].join("");
  ({ box: made.map(n => n.attrs.viewBox).filter(v => v && +v.split(" ")[2] > 100).pop().split(" ").map(Number),
     nodes: made.map(n => [n.tag, n.attrs, words(n)]) })`, ctx)));
"""


def draw(which, data):
    out = subprocess.run(["node", "-e", DRAW, SCRIPT], input=json.dumps(dict(data, draw=which)),
                         capture_output=True, encoding="utf-8", check=True).stdout  # fmt: skip
    return json.loads(out)


def of(got, cls, tag="text"):
    return [(a, w) for t, a, w in got["nodes"] if t == tag and cls in a.get("class", "").split()]


def span(attrs, words, letter):
    """Where a text starts and ends along its line, at `letter` px a letter."""
    x, w = float(attrs["x"]), letter * len(words)
    x -= {"middle": w / 2, "end": w}.get(attrs.get("text-anchor"), 0)
    return x, x + w


@unittest.skipUnless(shutil.which("node"), "needs node to run the page's script")
class LayoutLabels(unittest.TestCase):
    def setUp(self):
        self.data = copy.deepcopy(demo_data())

    def test_a_section_name_at_the_genes_right_end_is_inside_the_picture(self):
        gene = self.data["gene"]
        gene["commitments"][-1]["section"] = "A chapter with a long name"
        gene["ring"] = []  # no criterion off the plan: no ring widens the picture
        gene["commitments"] = (gene["commitments"] * 60)[-60:]
        got = draw("gene", self.data)
        ends = [float(re.search(r"translate\(([\d.]+)", a["transform"])[1]) + 5 * len(w) * math.cos(math.radians(52))
                for a, w in of(got, "t-sec")]  # fmt: skip
        self.assertGreater(len(ends), 1)
        self.assertGreaterEqual(got["box"][2], max(ends))

    def test_graph_12s_titles_do_not_touch(self):
        got = draw("g12", self.data)
        rows = sorted(span(a, w, 5.8) for a, w in of(got, "strong") if a.get("y") == "14")
        self.assertGreater(len(rows), 2)
        touching = sum(b[0] < a[1] + 4 for a, b in zip(rows, rows[1:]))
        self.assertEqual(touching, 0)
        self.assertGreaterEqual(rows[0][0], got["box"][0])
        self.assertLessEqual(rows[-1][1], got["box"][0] + got["box"][2])

    def test_the_total_between_the_days_stands_over_every_bead_under_it(self):
        between = self.data["budget"]["cols"]["between"]
        for column, beads in zip(between, (2, 11, 14)):
            column["b"] = beads
        got = draw("atp", self.data)
        a, w = next((a, w) for a, w in of(got, "t-usd") if a.get("x") == "700")
        x0, x1 = span(a, w, 6)
        beads = [b for b, _ in of(got, "q", "rect") if x0 < float(b["x"]) + 6.6 and float(b["x"]) < x1]
        self.assertGreater(len(beads), 2)
        self.assertLess(float(a["y"]), min(float(b["y"]) for b in beads))

    def test_the_two_columns_of_graph_9_and_their_labels_stand_side_by_side(self):
        rings = self.data["rings"]
        k = [["prod", 2689, "21%", 0.21], ["test", 5986, "48%", 0.48], ["spec", 3462, "28%", 0.28],
             ["context", 170, "1.4%", 0.01], ["tooling", 265, "2.1%", 0.02]]  # fmt: skip
        out = [["prod", 0, "0%", 0], ["test", 180, "5.1%", 0.05], ["spec", 42, "1.2%", 0.01],
               ["context", 3125, "89%", 0.89], ["tooling", 153, "4.4%", 0.05]]  # fmt: skip
        rings["inside"].update(lines=12572, k=k)
        rings["out"].update(lines=3500, k=out)
        got = draw("rng", self.data)
        labels = [span(a, w, 5.5) for a, w in of(got, "t-kind")]
        self.assertEqual(len(labels), 9)
        second = next(a for a, w in of(got, "t-day") if w == "Outside any Day")
        self.assertLess(max(x1 for _, x1 in labels[:5]), float(second["x"]))
        self.assertLessEqual(max(x1 for _, x1 in labels), 1198)

    def test_a_column_of_very_few_lines_is_still_seen(self):
        rings = self.data["rings"]
        for part, lines, only in (("inside", 125720, "prod"), ("out", 300, "test")):
            k = [[kind, lines, "100%", 1] if kind == only else [kind, 0, "0%", 0]
                 for kind in ("prod", "test", "spec", "context", "tooling")]  # fmt: skip
            rings[part].update(lines=lines, k=k)
        got = draw("rng", self.data)
        x = float(next(a for a, w in of(got, "t-day") if w == "Outside any Day")["x"])
        self.assertEqual([float(a["width"]) for a, _ in of(got, "k-test", "rect") if float(a["x"]) == x], [2])

    def start_and_hand(self, **now):
        self.data["where_ring"]["now"].update(now)
        got = draw("whr", self.data)
        start = next(float(a["y"]) for a, w in of(got, "t-sub") if w == "start")
        turn = next(a["transform"] for t, a, _ in got["nodes"] if a.get("data-k") == "now")
        return start, float(re.search(r"rotate\((-?[\d.]+)", turn)[1])

    def test_start_gives_way_to_the_hand_at_the_top_of_the_ring(self):
        last = len(self.data["where_ring"]["slots"]) - 1
        for slot in (-1, last):  # before the first Day, and after the last
            y, turn = self.start_and_hand(day=None, slot=slot)
            self.assertLess(min(turn % 360, -turn % 360), 10)
            self.assertGreaterEqual(y - 8, 82)  # under the hand, which ends at y 70, and a stop's bar, at 81
        y, _ = self.start_and_hand(day=None, slot=last // 2)
        self.assertEqual(y, 13)


class TheRingOfFiles(unittest.TestCase):
    def ring_and_others(self, n):
        more = {f"dashboard/build/pipeline/m{i}.py": 300 for i in range(90)}
        more.update({f"elsewhere/{i}.txt": 700 if i < 6 else 40 for i in range(n)})
        m = files.file_map(dict(FILES, **more), table(), "abc1234")
        ring = next(g for g in m["groups"] if g["ring"])
        return m, ring, [d for g in m["groups"] if not g["ring"] for d in g["dots"]]

    def test_the_ring_touches_no_other_dot_and_stays_in_the_picture(self):
        for n in (3, 40, 90):
            m, ring, others = self.ring_and_others(n)
            c = m["geo"]["plasmid"]
            inside = [d for d in others if math.hypot(d[1] - c["x"], d[2] - c["cy"]) < c["r"] + d[3]]
            self.assertEqual((n, len(inside)), (n, 0))
            self.assertLessEqual(c["x"] + c["r"], 1236)
            self.assertEqual(ring["x"], c["x"])

    def test_the_ring_stands_beside_the_last_column_where_there_is_room(self):
        m, ring, _ = self.ring_and_others(40)
        last = next(g for g in m["groups"] if g["x"] == files.COLUMNS["s7"]["x"] and g["files"] > 80)
        self.assertLess(ring["y"], max(d[2] for d in last["dots"]))

    def test_the_rings_dots_do_not_run_into_each_other(self):
        _, ring, _ = self.ring_and_others(40)
        dots = ring["dots"]
        close = [1 for a, b in zip(dots, dots[1:] + dots[:1]) if math.hypot(a[1] - b[1], a[2] - b[2]) < a[3] + b[3]]
        self.assertEqual(len(close), 0)


if __name__ == "__main__":
    unittest.main()
