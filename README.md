# Woordjes

A page on a phone that asks a few Dutch words every day and brings each word back just before it
would be forgotten. No server of our own and no cost; it works without a connection, and
signing in is needed only to have the same progress on two devices.

The app is live at https://woordjes.yusup.dev/. [`plan.md`](plan.md) says what was
built and why, in four phases (0 to 3) and eight Days, all closed by 28 Dec 2026; the day specs in
[`specs/`](specs/) say how, one Day at a time. What is left is a week of use on the maintainer's
phone, with the checks by hand: none is recorded yet. Built since: Phase 4,
the same progress on the phone and the computer, with a login, and Phase 5, the look of
[yusup.dev](https://yusup.dev). Planned next, and not built, is Phase 6: the maintainer's own notes
on a word, and later a better word list from them.

## How it was built

The eight Days were built by AI coding agents, run by
[agentic-workflow-driver](https://github.com/Yusuprozimemet/agentic-workflow-driver) with a loop
around it, much of it while the maintainer slept.

<div align="center">

https://github.com/user-attachments/assets/b875da8f-24e1-4c6d-a9b2-569e296c4ca9

</div>

![The driver starts a session for each step; CI and a reviewer check the pull request; the driver merges it and takes the next step. When a decision is not the driver's to make, a stand-in agent answers and the loop starts the driver again, or stops for the maintainer.](docs/images/how-it-was-built.svg)

- **The maintainer** decided what to build (`plan.md`) and what the loop was allowed to decide.
- **The driver** took the next step of the plan, started a new Claude Code session for it, waited
  for CI on its pull request, had a second session review it, and merged it when both passed.
- **The loop** stepped in when the driver stopped to ask. An agent briefed to answer as the
  maintainer would chose among a few allowed answers, such as merge or stop; the loop carried the
  answer out and started the driver again.

| | Days 1 to 7 | Day 8 |
|---|---|---|
| Ran (Dutch time) | 27 Dec 2026, 01:35 to 18:37 | 28 Dec 2026, 01:38 to 06:28 |
| Pull requests merged in the run | 41 | 9 |
| by the driver itself | 35 | 4 |
| by the loop, on the agent's answer | 6 | 5 |

It was not hands-off from end to end. The loop stopped six times on something it could not settle,
such as a GitHub token without the right to change a workflow file, and was started again
afterwards. Other pull requests were made outside these runs: the set-up, the plan changes, some
fixes to the tooling and the look of the app, and a few pieces of the Days themselves (corrections
to the specs of Days 1, 2, 4 and 8, and the tests that open Day 8).

### What the checks caught

Every mistake found on the way was written down with the check that found it: 352 over the eight
Days. 70 were caught while the specs were checked, and most of the rest by an agent that reads each
brief before the code is written and each change after it. 33 of the 352 had been made on an earlier Day and were found on a later one.

![352 defects as dots, beside the check that caught each: the track-reviewer 221, the auditors 67, the main session 36, the driver's reviewer 9, noticed in the work 9, CI 5, the spec-change pull request 3, a break on purpose 1, the close 1.](docs/images/defects-caught.svg)

## The workflow files

The rules and checks the driver runs on (`tooling/`, `dashboard/`, `specs/`, `docs/`, `.claude/`,
`.github/`, `CLAUDE.md`, `AGENTS.md`) started as a copy of the
[agentic-workflow-kit](https://github.com/Yusuprozimemet/agentic-workflow-kit) at its tag `kit-v3`,
set up here for JavaScript. [`specs/README.md`](specs/README.md) has the workflow's rules.

- **Tests:** `npm test`, Node's own test runner, on the Node that `.node-version` names. CI runs the
  same command.
- **Style:** `npm run style` (ESLint and Prettier, check-only; `npm ci` first, for its tools).
- **Test count:** while `dashboard/config.json` has its `test_count` line, a pull request that leaves
  fewer tests in `tests/*.test.js` than it found fails "Frozen files stay unedited". A Day that
  removes tests on purpose takes the line out first, in a pull request of its own, and puts it back.
- **GitHub's settings:** `python tooling/start/setup-check.py` reports what they still lack, one line
  per item, `ok` or `FAIL`.

## The dashboard

The dashboard is in `dashboard/`: `dashboard/build/spec-drift.py` reads git,
GitHub and the specs, `dashboard/page/` is the page, and `dashboard/config.json` is this project's
file. Every merge to `main` republishes the page at https://woordjes.yusup.dev/dashboard/.
What git and GitHub cannot give it, the sessions' counts, the session hooks push to the public
`dashboard-data` branch, which is never merged.
