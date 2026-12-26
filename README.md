# Woordjes

A page on a phone that asks a few Dutch words every day and brings each word back just before it
would be forgotten. No server, no sign-in, no cost; it works without a connection.

Nothing is built yet. [`plan.md`](plan.md) says what will be built and why, in three phases and
six Days; the day specs in [`specs/`](specs/) will say how, one Day at a time
([`specs/README.md`](specs/README.md) has the workflow's rules).

## Where its workflow comes from

The workflow files (`scripts/`, `specs/`, `docs/`, `.claude/`, `.github/`, `CLAUDE.md`,
`AGENTS.md`) are a copy of the
[agentic-workflow-kit](https://github.com/Yusuprozimemet/agentic-workflow-kit) at commit
`bddfbb7`, without its history and without its `kit/` folder.

The kit's set-up is not done yet: its `PROJECT:` placeholders are unfilled, there is no workflow
for this project's own tests, and no check is required on `main`. The steps are in the kit's
README, under
[Starting a project from it](https://github.com/Yusuprozimemet/agentic-workflow-kit/blob/bddfbb7/README.md#starting-a-project-from-it),
from step 2. Until they are done, the kit's own checks may fail on this repository.

## The dashboard

The kit's dashboard is in `docs/dashboard/`. At the stop after Day 1 it is replaced by the
dashboard of
[agentic-workflow-driver](https://github.com/Yusuprozimemet/agentic-workflow-driver)
(`plan.md`, "The dashboard").
