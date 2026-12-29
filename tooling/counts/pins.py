"""What replay-history.py leaves to the close: a break pinned to a commit whose line or named test later code lost.

A break retired with break.py --retire carries `at`, the commit the close's replay (evidence.py) runs it at. Later
code can say no more of it once its line is gone, or once a test it names by title was renamed: the pattern
then finds another test or none, and a pass says nothing.
"""
import json
import os
import re

TITLE = re.compile(r"""^[ \t]*(?:test|it)\(\s*(["'`])((?:\\.|(?!\1).)*)\1""", re.M)


def named_titles(sha, entry, text_at):
    """The titles at sha that a break's --test-name-pattern finds in the test files its command names."""
    command = entry["command"]
    if "--test-name-pattern" not in command[:-1]:
        return set()
    pattern = re.compile(command[command.index("--test-name-pattern") + 1])
    return {m.group(2) for arg in command if arg.endswith((".js", ".mjs", ".cjs"))
            for m in TITLE.finditer(text_at(sha, arg)) if pattern.search(m.group(2))}


def pinned_away(sha, entry, text_at):
    """Whether a recorded break is pinned to a commit (`at`), and its line or a test it names there is gone at sha."""
    if "at" not in entry:
        return False
    return (text_at(sha, entry["file"]).count(entry["find"]) != 1
            or bool(named_titles(entry["at"], entry, text_at) - named_titles(sha, entry, text_at)))


def pinned(specs):
    """Each recorded break pinned to a commit, by (day, what)."""
    folder, out = os.path.join(specs, "breaks"), {}
    for name in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        if m := re.fullmatch(r"day-(\d{2})\.json", name):
            with open(os.path.join(folder, name), encoding="utf-8") as f:
                out.update({(m.group(1), e["what"]): e for e in json.load(f) if "at" in e})
    return out


def no_failure(row, retired, text_at):
    """Whether a row an older run wrote as a failure is only a pinned break's lost line or renamed test."""
    entry = retired.get((row["day"], row["check"]))
    return entry is not None and (row.get("state") == "break no longer applies" or
                                  row.get("state") == "test weakened" and pinned_away(row["merge"], entry, text_at))
