"""What replay-history.py leaves to the close: a break pinned to a commit whose line or named test later code lost.

A break retired with break.py --retire carries `at`, the commit the close's replay (evidence.py) runs it at. Later
code can say no more of it once its line is gone, or once the test it names by title was renamed and the same
break recorded again under the new title: the old pattern then finds another test or none, and a pass says nothing.
"""
import json
import os
import re

# The same as NODE_TEST in dashboard/build/pipeline/build/spec_drift_tests.py; a test holds them equal.
TITLE = re.compile(r"""^[ \t]*(?:test|it)\(\s*(["'`])((?:\\.|(?!\1).)*)\1""", re.M)


def named_titles(sha, entry, text_at):
    """The titles at sha that a break's --test-name-pattern finds in the test files its command names."""
    command = entry["command"]
    if "--test-name-pattern" not in command[:-1]:
        return set()
    pattern = re.compile(command[command.index("--test-name-pattern") + 1])
    return {m.group(2) for arg in command if arg.endswith((".js", ".mjs", ".cjs"))
            for m in TITLE.finditer(text_at(sha, arg)) if pattern.search(m.group(2))}


def edit(entry):
    return entry["file"], entry["find"], entry["replace"]


def moved_on(sha, entry, text_at, again):
    """Whether a pinned break lost a test it names by title, and the same edit is recorded again (`again`), under the
    test that took over. With no such record the test may only be weaker: skipped, deleted, reworded."""
    return ("at" in entry and edit(entry) in again and bool(text_at(sha, entry["file"]))
            and bool(named_titles(entry["at"], entry, text_at) - named_titles(sha, entry, text_at)))


def pinned_away(sha, entry, text_at, again=()):
    """Whether a recorded break is pinned to a commit (`at`), and its line is gone at sha or its test moved on."""
    return "at" in entry and (text_at(sha, entry["file"]).count(entry["find"]) != 1
                              or moved_on(sha, entry, text_at, again))


def recorded(specs):
    """Every recorded break, by (day, what)."""
    folder, out = os.path.join(specs, "breaks"), {}
    for name in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        if m := re.fullmatch(r"day-(\d{2})\.json", name):
            with open(os.path.join(folder, name), encoding="utf-8") as f:
                out.update({(m.group(1), e["what"]): e for e in json.load(f)})
    return out


def recorded_again(entries):
    """The edits of the breaks that are not pinned: what a pinned one may have been recorded again as."""
    return {edit(e) for e in entries.values() if "at" not in e}


def no_failure(row, entries, text_at, again):
    """Whether a row an older run wrote as a failure is only a pinned break's lost line, or its test that moved on."""
    entry = entries.get((row["day"], row["check"]))
    return entry is not None and "at" in entry and (
        row.get("state") == "break no longer applies"
        or row.get("state") == "test weakened" and moved_on(row["merge"], entry, text_at, again))
