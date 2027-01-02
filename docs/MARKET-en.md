# SOE Decision Check (`dsh-soe-decision-check`)

An offline, read-only DeepSeek Harness plugin for state-owned enterprise (SOE) offices, governance teams, and audit staff to audit "Three Majors and One Large" (三重一大) decision ledgers. It reads a JSON or YAML ledger, applies 8 versioned rules (`SD-001`–`SD-008`), and pinpoints missing agenda proposals or bases, missing or inverted pre-consultation dates, missing resolutions or voting records, missing header metadata, and duplicate item IDs.

## Highlights

- **Three-stage procedural trail checks**: Covers pre-meeting records (`SD-001`, `SD-002`), deliberation chronology (`consultedAt <= meetingAt`, `SD-003`), and resolution/voting records (`SD-004`, `SD-005`).
- **Header, category & ID integrity**: Checks organization and decision-body headers (`SD-007`), unique `matterNo` identifiers (`SD-008`), and optional institutional category lists (`SD-006`, empty and reported under `skipped` by default).
- **Fail-closed & explicit skips**: Fails fast on missing input or invalid ruleset paths; unconfigured or missing-column rules appear explicitly in `skipped`.

## Try This First After Install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

The bundled sample `samples/quickstart/input/SD-001-unsafe.json` outputs `1 issue(s) — error 0, warn 1, info 0` and `skipped: 1` (`SD-006` unconfigured).

## Install & Configure

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

Optional config keys: `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` (rule-level parameters include `conditionValues`, `values`, and `fields`). See `docs/configuration.md` for full details.

## Policy Nature & Security Boundaries

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []` with zero outbound requests or file writes; dates use wall-clock string comparison.
- **Derived-from-principle cap**: References General Office Document No. 17 [2010] (a Party/governance policy document, not a statute or regulation). All 8 rules are `derived-from-principle` and cap at `warn` or `info` (no `error` rules). Never hardcodes enterprise monetary thresholds or scope lists, never computes quorums or voting ratios, and checks only whether procedural records exist.
