#!/usr/bin/env python3
"""Tests that tooling/token-usage.py counts the sessions a driver ran on this project in its container.

    python tooling/tests/counts/test_driver_sessions.py
"""
import json
import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), os.pardir, os.pardir, "token-usage.py")


def line(n):
    message = dict(id=f"msg_{n}", role="assistant", model="claude-opus-5-5", content=[],
                   usage=dict(input_tokens=1, output_tokens=3, cache_read_input_tokens=0, cache_creation_input_tokens=0))
    return json.dumps(dict(type="assistant", timestamp="2026-12-27T10:00:00Z", requestId=f"req_{n}", sessionId=f"s{n}",
                           gitBranch="day-05/track-a-x", message=message)) + "\n"


class DriverSessionsTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root, self.out = tmp.name, os.path.join(tmp.name, "token-usage.json")

    def run_script(self, *more):
        return subprocess.run([sys.executable, SCRIPT, "--transcripts", self.root, "--out", self.out, *more],
                              capture_output=True, text=True)

    def test_the_steps_and_the_reviewers_sessions_are_counted(self):
        state = os.path.join(self.root, "state")
        for n, at in enumerate(("claude", os.path.join("reviews", "r1", "claude"))):
            folder = os.path.join(state, at, "projects", "-work")
            os.makedirs(folder)
            with open(os.path.join(folder, "s.jsonl"), "w", encoding="utf-8") as f:
                f.write(line(n))
        done = self.run_script("--container", os.path.join(state, "claude", "projects"))
        self.assertEqual(done.returncode, 0, done.stderr)
        with open(self.out, encoding="utf-8") as f:
            self.assertEqual([(r["day"], r["output"]) for r in json.load(f)], [(5, 6)])

    def test_with_no_session_at_all_the_exit_is_3_and_nothing_is_written(self):
        self.assertEqual((self.run_script().returncode, os.path.exists(self.out)), (3, False))


if __name__ == "__main__":
    unittest.main()
