# Contributing

<!-- Agent: public contributor doc. Read only for contributor/PR tasks; do not load linked internal docs unless the task requires them. -->

Thanks for taking a look at `opencode-go-insights`.

## Status

The project is in pre-release. Implementation has not started; the current repository is a specification and documentation scaffold. Issues and design feedback are welcome once the repository is public.

## Requirements

- Node.js 22.19+ and npm 11+
- OpenCode 2.4.4+ for manual TUI checks
- Git

Bun is not required for development.

## Setup

These commands become available after the package scaffold (Phase 2); the repository is pre-release today.

```powershell
npm.cmd ci
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run verify
```

`verify` runs typecheck, lint, and tests. Use `npm.cmd` in PowerShell because the execution policy may block `npm.ps1`.

Tests use the built-in Node test runner and must not require an OpenCode host, API key, or network access.

## Workflow

1. Read `AGENTS.md`, `PROGRESS.md`, and the relevant part of `SPEC.md`.
2. Take one phase gate or one logical task.
3. Keep changes small and focused.
4. Run `npm.cmd run verify` before committing.
5. Update `PROGRESS.md` when a gate moves.
6. Update the English and Russian README/CHANGELOG together when user-facing behavior changes.

Internal design documents (`SPEC.md`, `AGENTS.md`, `PROGRESS.md`, `docs/design/*`) are written in Russian. Code, commits, and public docs are in English unless stated otherwise.

## Commits

Use Conventional Commits:

```text
feat(data): normalize caps and compute binding window
fix(server): treat export 403 as history-unavailable
docs: update installation guide
```

- Subject in English, imperative mood, 72 characters or fewer.
- One logical change per commit.
- Add tests with implementation changes.
- Do not commit API keys, tokens, personal data, or exported usage CSV files.

## Pull requests

- Keep the PR focused on one change.
- Describe what changed and how it was verified.
- Include before/after screenshots for UI changes when practical.
- Do not include secrets, email addresses, or `user_id` values.

## Security

Please do not open a public issue for a vulnerability or an exposed key. See `SECURITY.md`.

## License

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
