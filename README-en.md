# dsh-soe-decision-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,594** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soe-decision-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-soe-decision-check` is a DeepSeek Harness plugin for state-owned enterprise (SOE) offices, governance teams, and audit staff to check "Three Majors and One Large" (三重一大) decision ledgers. It reads a JSON or YAML ledger (organization header plus one agenda item per row), evaluates 8 versioned rules (`SD-001` through `SD-008`), and pinpoints missing agenda proposals or bases, missing or inverted pre-consultation dates, missing resolutions or voting records, missing header metadata, and duplicate item IDs.

![dsh-soe-decision-check tool result card](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **Policy Nature & Boundary Notice**: The ruleset references General Office Document No. 17 [2010] (a Party/governance policy document rather than a statute or administrative regulation), so all 8 rules are classified as `derived-from-principle` and cap at `warn` or `info` (no `error` rules). Monetary thresholds and scope definitions vary by enterprise bylaws; this plugin **never hardcodes amount thresholds or scope catalogs** (`SD-006` ships with an empty category list and reports `skipped` until configured). It checks only whether procedural records exist in the ledger—not whether pre-consultation was substantive, voting quorums were met, or decisions were compliant.

## Quick Start

1. Install the plugin:

   ```sh
   dsh plugin --profile <name> add dsh-soe-decision-check
   ```

2. Enable it in your profile (defaults to `rules/soe-decision-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-soe-decision-check
         name: dsh-soe-decision-check
   ```

3. Verify installation and run the bundled sample:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-soe-decision-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Running the sample (`samples/quickstart/input/SD-001-unsafe.json`) outputs `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` and `skipped: 1` (`SD-006` unconfigured).

   **First-run chat prompt:** *"Run `soe_decision_check` on `samples/quickstart/input/SD-001-unsafe.json` to flag missing governance-record fields and skipped rules."*

![dsh-soe-decision-check quickstart output](docs/assets/quickstart.png)

To uninstall: `dsh plugin --profile <name> remove dsh-soe-decision-check`.

## Core Capabilities

- **Three-stage procedural trail checks**: Covers pre-meeting records (proposal or basis `SD-001`, pre-consultation date `SD-002`), deliberation chronology (`consultedAt <= meetingAt` `SD-003`), and resolution records (decision `SD-004`, voting result when decided `SD-005`).
- **Header, category & ID integrity**: Checks organization and decision-body headers (`SD-007`), unique `matterNo` identifiers (`SD-008`), and optional institutional category enums (`SD-006`, skipped by default).
- **Fail-closed & explicit skip reporting**: Throws on missing input, parse failure, or missing ruleset paths; unconfigured or non-applicable rules appear in `skipped` with explicit reasons.
- **Data-driven ruleset**: All 8 rules reside in `rules/soe-decision-check.yaml` with verification notes in `rules/evidence/`.

## How It Works

![dsh-soe-decision-check flow diagram](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` normalizes the JSON or YAML ledger in memory while preserving original column labels, validates the ruleset's citations and severity caps at load time, and outputs a Markdown report plus structured `reportJson` without modifying the source file.

## Commands, Tools & UI

This plugin registers 1 read-only tool and adds no slash commands, CLI subcommands, or web routes:

| Tool | Parameters | Description |
|---|---|---|
| `soe_decision_check` | `file` / `material` (one required), `rulesFile` (optional), `only` (optional) | Audits SOE decision ledger procedural trails and returns findings, skipped rules, and structured JSON |

## Configuration

Works out of the box with 5 optional keys in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: Using internal governance bylaws Article 12
```

See [docs/configuration.md](docs/configuration.md) for all configuration keys, rule-level parameters (`conditionValues`, `values`, `fields`), and all 8 rules.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []`; never makes network requests, invokes external models, or writes to disk.
- **No hardcoded thresholds**: Does not hardcode monetary thresholds or scope lists; configure `SD-006` `values` per enterprise bylaws.
- **No quorum/vote-ratio math**: `SD-005` verifies only that a vote result is recorded, not whether voting ratios met bylaws.
- **Wall-clock date comparisons**: Compares input date strings directly without timezone conversion.

## Compatibility

| Item | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Package manager | `pnpm@11.7.0` |
| Runtime | Cross-platform pure ESM, zero native bindings; supports `native` and `ptc` modes |

## Extensions & Advanced Usage

- **Configure enterprise category lists**: Copy `rules/soe-decision-check.yaml`, populate `SD-006` `values`, and point `rulesFile` to your custom file.
- **Customize pre-consultation flags**: Add your ledger's custom phrasing to `SD-002` `conditionValues`.

## FAQ

**Why is `SD-006` listed under `skipped` in the quickstart sample?**
Enterprise decision categories vary by organization, so `SD-006` ships with an empty `values` list and explicitly reports `skipped` until configured.

**What if the same topic is reviewed across multiple meetings?**
Include the meeting session in `matterNo` rather than reusing the same number, so `SD-008` does not flag duplicate IDs.

**Does a pre-consultation date on the same day as the meeting trigger `SD-003`?**
No. Same-day dates are treated as not later than the meeting date.

## Ecosystem & Interoperability

`dsh-soe-decision-check` injects only `tools`, registers a single tool (`soe_decision_check`), and adds no service keys, UI slots, or event listeners. See [docs/family.md](docs/family.md) for the full PerryLink plugin family catalog.

## Development & License

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/SD-001-unsafe.json`)*


Licensed under [Apache License 2.0](LICENSE).

<!-- automd:footer -->
