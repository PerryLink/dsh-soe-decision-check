# Screenshot Storyboard — `dsh-soe-decision-check`

## Existing Verified Assets (Preserve Untouched)

- `docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png`: Tool result card for `soe_decision_check`.
- `docs/assets/quickstart.png`: Quickstart sample output on `samples/quickstart/input/SD-001-unsafe.json`.
- `docs/assets/dsh-soe-decision-check-flow-v5-light.svg`: Procedural-trail audit workflow diagram.

## Capture Plan for Future Refresh (1440x900, Sanitized)

1. **Quickstart Audit Card (`1440x900`)**: Run `soe_decision_check` on `samples/quickstart/input/SD-001-unsafe.json`; show `1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (`SD-006`), and row-level `locator`/`fix` fields.
2. **Chronology Inversion (`SD-003`)**: Show a sanitized agenda item where `consultedAt > meetingAt` flagged at `warn` level with wall-clock date comparison note.
3. **Custom Category Enum (`SD-006`)**: Show custom `rulesFile` populating enterprise categories so `SD-006` executes cleanly instead of reporting `skipped`.
