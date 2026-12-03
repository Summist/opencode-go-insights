# opencode-go-insights

<!-- Agent: user-facing doc. Read only for documentation/localization tasks; do not load linked internal docs unless the task requires them. -->

**English** · [Русский](README.RU.md)

A terminal-native dashboard for OpenCode Go (OpenCode's subscription plan for model usage) that shows which limit binds, how much monthly allowance is really left, and what daily pace is safe until reset.

> **Status: design phase (updated 2026-12-03).** The specification and design documents are complete; implementation has not started. The public repository is [Summist/opencode-go-insights](https://github.com/Summist/opencode-go-insights); there is no installable package yet.

## Why this

OpenCode Go enforces three windows with different caps: 5-hour = 20%, weekly = 50%, monthly = 100% of the monthly limit. Comparing their raw percentages is misleading: 86% of the month and 42% of the week are not the same thing.

This plugin focuses on the decision, not another bar: it normalizes the three windows into effective monthly-equivalent headroom, names the binding window, and turns the remaining allowance into a safe daily pace and the required cut until reset.

Adjacent plugins already cover parts of this: [opencode-limits-go](https://www.npmjs.com/package/opencode-limits-go) shows the three windows in TUI and Desktop, [opencode-go-meter](https://www.npmjs.com/package/opencode-go-meter) forecasts the current pace, [@aberigle/opencode-go-usage](https://www.npmjs.com/package/@aberigle/opencode-go-usage) breaks usage down by model, [opencode-usage-gui](https://www.npmjs.com/package/opencode-usage-gui) targets Desktop, and [opencode-go-pool](https://www.npmjs.com/package/opencode-go-pool) pools multiple accounts. `opencode-go-meter` already forecasts the pace; here the forecast is an input to the binding-window and required-cut answer, not the headline.

If you need a Desktop panel, multi-account pooling, or a wider model report, those are the better fit. This project is deliberately TUI-first and narrow: no Desktop GUI, no Teams or multi-account, no budget or Extra Usage management, no telemetry.

## What it will show

The compact sidebar card, planned layout:

```text
Go usage · 14% left · monthly   ›
M  █████████████████░  86%  · 5d
W  ████████░░░░░░░░░░  42%  · 4d
5h ░░░░░░░░░░░░░░░░░░   1%  · 4h
Today 0.8% · $0.83
```

Rows show the raw percentage used in each window; the header shows the effective monthly-equivalent left. The dollar figure is the API's usage value for the day, not your subscription price or a card charge. Raw percentages have different caps: 1% used in the 5-hour window leaves 19.8% of the monthly limit, so monthly (14% left) still binds in this example.

Click the card to open a panel with the verdict, limits table, cumulative chart, forecast, model breakdown, and the daily action. The panel follows the selected OpenCode theme, works at 80×24 and 120×40, and has an ASCII fallback.

## Planned for v0.1

- Sidebar card with monthly, weekly, and 5-hour limits; click-through panel.
- Effective headroom and the binding window.
- Safe daily pace and required cut until reset.
- Daily history, cumulative chart, and forecast.
- Model breakdown by allowance cost, including free models.
- Russian and English UI; four settings (language, sidebar, footer, ASCII); OpenCode theme tokens; ASCII fallback.
- No required commands; optional `/usage`.
- Target environment: Windows 11 + Windows Terminal, OpenCode 2.4.4+.

The cumulative/daily chart toggle arrives in v0.1.1.

Not in v0.1: Desktop GUI, Teams or multi-account, budgets and Extra Usage management, agent tools, telemetry.

## How to read the numbers

- Usage will be shown as **allowance-equivalent**, not money charged to a card.
- The three windows have different caps: 5h = 20%, weekly = 50%, monthly = 100% of the monthly limit.
- Official monthly percent from the API always wins over derived numbers.
- Export history is UTC; “today” is labeled UTC when it can differ from local time.
- If history export is unavailable, limits still work and the UI explains why.

## Install

Not installable yet. The first public package will be `opencode-go-insights` on npm; see the [installation guide](docs/en/INSTALL.md) for the planned paths and verification steps.

After the first release:

```text
opencode plugin add opencode-go-insights
```

## Documentation

- [Installation](docs/en/INSTALL.md)
- [Changelog](CHANGELOG.md) · [Русский](CHANGELOG.RU.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

This README is the English summary. The internal specification and design notes are in Russian: [`SPEC.md`](SPEC.md), [`docs/design/`](docs/design/).

## License

MIT. See [LICENSE](LICENSE). Copyright (c) 2026 Summist.
