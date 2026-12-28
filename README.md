# Woordjes

A page on a phone that asks a few Dutch words every day and brings each word back just before it
would be forgotten. No server, no sign-in, no cost; it works without a connection.

The app is live at https://yusuprozimemet.github.io/woordjes/. [`plan.md`](plan.md) says what was
built and why, in three phases and seven Days, all closed on 27 Dec 2026; the day specs in
[`specs/`](specs/) say how, one Day at a time ([`specs/README.md`](specs/README.md) has the
workflow's rules). The next step is Phase 3, one Day that fits the app to the maintainer's own pace.
Beside it runs a week of use on the maintainer's phone. The checks by hand on a phone are part of
that week: none is recorded yet.

## Where its workflow comes from

The workflow files (`tooling/`, `dashboard/`, `specs/`, `docs/`, `.claude/`, `.github/`,
`CLAUDE.md`, `AGENTS.md`) are a copy of the [agentic-workflow-kit](https://github.com/Yusuprozimemet/agentic-workflow-kit) at its tag `kit-v3`
(`e05b993`), without its history and without its `kit/` folder. It replaced a first copy, of commit
`bddfbb7`, whose scripts were in `scripts/`.

The kit's set-up is done for a JavaScript project, from step 2 of
[Starting a project from it](https://github.com/Yusuprozimemet/agentic-workflow-kit/blob/kit-v3/README.md#starting-a-project-from-it):

- Its `PROJECT:` placeholders are filled.
- `.github/workflows/tests.yml` runs this project's tests in "Project tests, shard 1": `npm test`,
  Node's own test runner, on the Node that `.node-version` names. `tooling/gates/pre-push.py` runs
  the same command before a push.
- The style check is `npm run style` (ESLint and Prettier, check-only; `npm ci` first, for its
  tools). The kit's folders are left out of both.
- While `dashboard/config.json` has its `test_count` line, a pull request that leaves fewer tests in
  `tests/*.test.js` than it found fails "Frozen files stay unedited". A Day that removes tests on
  purpose takes the line out first, in a pull request of its own, and puts it back.

`python tooling/start/setup-check.py` reports what GitHub's settings still lack, one line per
item, `ok` or `FAIL`.

## The dashboard

The dashboard came with the kit, in `dashboard/`: `dashboard/build/spec-drift.py` reads git,
GitHub and the specs, `dashboard/page/` is the page, and `dashboard/config.json` is this project's
file. Every merge to `main` republishes the page at https://yusuprozimemet.github.io/woordjes/dashboard/.
What git and GitHub cannot give it, the sessions' counts, the session hooks push to the public
`dashboard-data` branch, which is never merged.
