"""spec-drift.py's tests: how many there are by what runs them, and which ones a criterion names."""

import ast
import re

from spec_drift_common import OWN_TESTS

# A Node test file, and a call in it that is a test: its title, in any quotes, on the call's line or the next.
# tooling/counts/pins.py has the same expression (TITLE); a test holds them equal.
NODE_FILE = re.compile(r"\.test\.[cm]?js$")
NODE_TEST = re.compile(r"""^[ \t]*(?:test|it)\(\s*(["'`])((?:\\.|(?!\1).)*)\1""", re.M)
# The criterion a title starts with: `C10.19: the copy holds every file`.
TITLE_ID = re.compile(r"(C\d+\.\d+):")

# What runs each test file, first match wins, as [key, pattern, label, when]: the project's own groups first
# (dashboard/config.json, `test_groups`; with none named, tests/ as one group), then the kit's three.
KIT_TESTS = (
    ("gap", r"^dashboard/tests/test_dashboard_gap\.py$", "The dashboard's gap numbers",
     "On every pull request (tests.yml)"),
    ("dashboard", r"^dashboard/tests/(dashboard_page/)?test_[^/]*\.py$", "The dashboard", "On every pull request (tests.yml)"),
    ("tooling", r"^(scripts/(tests/)?|tooling/(tests/)?([^/]+/)?)test_[^/]*\.py$", "Project tooling",
     "On pull requests that touch a script or a file its tests read (spec-drift-tests.yml)"),
)


def node_titles(source):
    """The titles of a Node test file's test(...) and it(...) calls, in order."""
    return [m.group(2) for m in NODE_TEST.finditer(source)]


def count_tests(source, path=""):
    """The test methods of a module's classes, as unittest finds them, or a Node test file's test calls; a Python
    module that does not parse is None."""
    if NODE_FILE.search(path):
        return len(node_titles(source))
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return None
    return sum(isinstance(f, (ast.FunctionDef, ast.AsyncFunctionDef)) and f.name.startswith("test")
               for c in ast.walk(tree) if isinstance(c, ast.ClassDef) for f in c.body)


def test_inventory(paths, read):
    """The tests on main by what runs them: each file counted once, in the first group that names it, the
    project's own before the kit's two. `read` gives a path's text; a module that does not parse is named, not
    counted. `own` marks the groups that test the project's product."""
    named = (*OWN_TESTS, *KIT_TESTS)
    groups = {key: dict(key=key, label=label, when=when, files=0, tests=0) for key, _, label, when in named}
    unreadable = []
    for path in sorted(paths):
        key = next((k for k, pattern, _, _ in named if re.search(pattern, path)), None)
        if key is None:
            continue
        count = count_tests(read(path), path)
        if count is None:
            unreadable.append(path)
            continue
        groups[key]["files"] += 1
        groups[key]["tests"] += count
    # In the order a reader meets them: what the project's product does first.
    ordered = [dict(groups[k], own=k in [g[0] for g in OWN_TESTS]) for k, *_ in named]
    return dict(groups=ordered, total=sum(g["tests"] for g in ordered), unreadable=unreadable)


def attach_titled_tests(index, paths, read):
    """Add to each criterion's `tests` the project's own Node tests whose title starts with its ID. A Python or Java
    test is named by the criterion's evidence instead (evidence_test_names), which is there already."""
    titled = {}
    for path in paths:
        if NODE_FILE.search(path) and any(re.search(pattern, path) for _, pattern, _, _ in OWN_TESTS):
            for title in node_titles(read(path)):
                if m := TITLE_ID.match(title):
                    titled.setdefault(m.group(1), set()).add(title)
    for row in index:
        row["tests"] = sorted({*row["tests"], *titled.get(row["id"], ())})
