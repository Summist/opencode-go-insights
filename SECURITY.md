# Security policy

## Supported versions

The project is pre-release; no version is supported yet. After the first public release, security fixes target the latest `0.1.x` release unless stated otherwise.

## Reporting a vulnerability

Please do not open a public issue for a vulnerability, an exposed API key, or personal data.

- Once the repository is public, use **GitHub private vulnerability reporting** (Security → Report a vulnerability).
- If private reporting is not available, contact the maintainer through the repository owner profile and ask for a private channel. Include only a short description in the first message.

Do not include API keys, `Authorization` headers, email addresses, `user_id` values, local paths, or raw usage exports in the report. Redact them before sharing logs or screenshots.

## Scope

Security-sensitive areas of this plugin:

- OpenCode Go API key handling and credential resolution.
- Network requests and TLS verification.
- Snapshot, RPC, and log contents.
- Usage export parsing and PII handling.
- Documentation and screenshots that could expose account data.

The plugin must never send data anywhere except `opencode.ai`, and must never disable TLS verification.

## Response

This is a solo-maintained project. Reports are handled on a best-effort basis; a fix and disclosure timeline depends on severity and release timing.
