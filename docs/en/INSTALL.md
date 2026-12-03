# Installation

> **Status: pre-release.** The plugin is not published yet. This page describes the planned installation paths for v0.1.0+.

## What gets installed

`opencode-go-insights` is an OpenCode plugin, not a standalone application. It has a server part, a TUI part, and an RPC contract. OpenCode loads it; there is no separate binary to run.

## Requirements

- OpenCode 2.4.4 or newer.
- Windows 11 + Windows Terminal recommended (the plugin targets this environment first).
- An OpenCode Go connection or an `oc_...` Console API key.
- For usage history, the key needs **Usage › Read**. Without it, limits still work and history is shown as unavailable.

## Install from npm

After the first public release:

```text
opencode plugin add opencode-go-insights
```

Or add it to `opencode.json`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["opencode-go-insights"]
}
```

npm package page: `https://www.npmjs.com/package/opencode-go-insights` (after release).

## Install from GitHub

For a release tag or `main`:

```text
opencode plugin add github:Summist/opencode-go-insights
```

Use a tag for a stable version:

```text
opencode plugin add github:Summist/opencode-go-insights#v0.1.0
```

## Install from a local checkout

Point `plugins` at the local plugin directory:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["./plugins/opencode-go-insights"]
}
```

This is the development path; it requires the repository and its dependencies.

## Verify

1. Restart or reload OpenCode if needed.
2. Open a session.
3. The `Go usage` card should appear in the sidebar under MCP content.
4. Click the card; the dashboard panel should open.
5. `/usage` should open the same panel.

## Uninstall

Remove the package from `plugins` in `opencode.json`, or use the plugin removal command provided by your OpenCode version. The plugin stores only settings; a snapshot without PII may be persisted in v0.1.1.

## Troubleshooting

- **No card:** check that the plugin is listed in `opencode.json` and that OpenCode started without plugin errors.
- **No key:** connect OpenCode Go or set `OPENCODE_API_KEY`.
- **History unavailable:** the key lacks Usage Read; limits should still work.
- **TLS error:** corporate TLS inspection may require a system CA; do not disable TLS verification.
- **Duplicate blocks:** do not install another Go usage plugin at the same time.
