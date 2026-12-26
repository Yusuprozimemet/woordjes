# Agent instructions

Read [CLAUDE.md](CLAUDE.md) for the working order and [the implementer rules](.claude/agents/implementer.md); both apply to every agent. Run the checks in its "Before pushing" section, including the style check.

The hooks in `.claude/settings.json` (`tooling/guards/auditor-guard.py`) run only in Claude Code. Under other agents nothing enforces read-only auditors; the maintainer's review does.

This is a JavaScript project with no build step: `npm test` runs the tests on Node's own runner, and `npm run style` is the style check (`npm ci` once first, for its tools).
