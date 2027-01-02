# Changelog

## [Unreleased]

## [0.2.32] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.31] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.30] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.29] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.28] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.27] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.26] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.25] - 2026-12-15

### Fixed

- Docs: the Spanish, Portuguese and Hindi READMEs now carry the "current version" line (`0.2.24`), matching the Chinese and English editions and `package.json`. No code/API change.

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.24] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `soe_decision_check` output on the committed `samples/quickstart/input/SD-001-unsafe.json` material (1 warn: row 1 has both proposal and basis empty, with its clause source and review suggestion; 1 check SD-006 not executed because the rule pack does not configure the category value domain). `capture.json` and `screenshots.json` now record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256, plus the input construction. README version lines synced to 0.2.24. The generated hero/flow/demo images stay in docs/assets as illustrative mockups. No code/API change.

## [0.2.23] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.22] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.21] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.20] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.19] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.18] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.17] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.14] - 2026-10-20

### Fixed

- 规则包的 8 处 `note` 引用了不存在的证据文件名；证据本身在，文件名是旧的。
- `LICENSE` 只有 682 字节的 Apache 附录通知，不是许可证正文；已换为全文。
- 五语 README 都嵌 `docs/assets/*.svg`，而 `docs/` 不在 `files`，npm 页面上是破图。
- 英文 README 称「每个 `excerpt` 都写明条款原文未取得」，与规则包相反（全部是逐字引文）；四语同样。
- 那张工作流图被写成「真实输出」，`Platforms: All` 也未经验证。
- SD-004 的建议文案原为「补填决议结论；本条只核对是否记录，不判断决议是否合规」，而 `_shared/src/render.ts` 的措辞守卫是子串扫描，分不出「否认」与「断言」，`renderMarkdown()` 会抛 `forbidden adjudicating wording: 合规`。（说明：插件运行路径用的是 `buildView()`，不经过 `renderMarkdown()`，所以插件里不会真的崩；守卫由测试与单文件 CLI 直接调用。文案本身仍然是错的，因为它把一个推论写成了对裁决性用语的否认，而这类句子迟早会被接进渲染路径。）改为「不评价决议内容」。
- 同步引擎侧修复：`disabledRules` / `onlyRules` 现在真正阻止未选中的规则执行，而不是只把它们写进「未执行的检查」。共享测试套件新增两条回归测试。


## [0.2.13] - 2026-10-18

### Fixed

- Same dependency change as 0.2.12, published directly after npm staged the prior patch; no code change.

## [0.2.12] - 2026-10-18

### Fixed

- 0.2.11/0.2.10 landed in npm's staging area and could not be approved without 2FA in this environment. This patch is the same dependency change, published directly from a clean tree so the install-size fix is actually available.

## [0.2.11] - 2026-10-18

### Changed

- Move `tsdown` and `typescript` from runtime dependencies to devDependencies; a published checker no longer pulls a build chain into the profile. Same rollout as the 0.2.11 pilot.

## [0.2.10] - 2026-10-18

### Changed

- Move the Install section to the first screen in all five READMEs.

## [0.2.9] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the checker’s own output; `screenshots.json` is an object array and `capture.json` records the storyboard.

## 0.2.8 - 2026-10-18

- Fix: a rule that executed and found no difference is no longer placed in `skipped`. The report view labels only genuinely unexecuted rules as “未执行的检查”; `skippedCount` no longer counts executed-clean rules.


## 0.2.7 - 2026-10-17

- Compatibility: declare `engines.dsh` `>=0.2.1-0 <0.3.0`; move `@deepseek-ai/dsh-*` devDependencies to `0.2.1-rc.2`; add `@deepseek-ai/dsh-working-directory`.
- Docs: the compatibility table no longer claims `engines.dsh` is undeclared; drop the retired `both` tool mode.


## 0.2.6

- Add a demo card to the README: one terminal shot of this plugin's real output
  over its own test fixture, plus the DSH Market badge.

  The card is generated by running this repository's check core over a committed
  fixture and rendering the report it returned, so the findings, rule ids, cited
  documents and "not obtained" notes are the plugin's own output rather than an
  artist's impression. In a family whose claim is that it never fabricates a
  citation, a hand-drawn screenshot would undercut the thing being demonstrated.

  Added to all five READMEs together, which `check:readmes` requires.


## 0.2.5

- Correct SD-006's basis kind back to `derived-from-principle`. The rule's own
  note, added 2026-10-07, says explicitly that the text was verified but that the
  instrument is a party and State Council document rather than a law,
  administrative regulation or national standard, and that the rule therefore
  stays `derived-from-principle`. The table had been left showing the older
  institutional-configuration label.

## 0.2.4

- Correct the severity and basis-kind cells in `## What it does` so they
  match the rule pack. The upgrade pass of 2026-10-07 changed the packs and
  left this table showing the previous basis kind, so the README disagreed
  with the plugin about what a rule does.

## 0.2.3

- Rework the README first screen. The H1 now names what the plugin checks rather
  than repeating the package name, and a question-and-answer table and a standards
  table come before the boundary paragraph.

  The substance is unchanged and the boundary paragraph is verbatim: in a
  compliance tool that paragraph is what stops a wrong "pass" being read as
  approval, so it moved rather than shrank. What changed is the order - a reader
  or an extractor previously met eleven badges, an install command and a
  disclaimer before learning what the plugin does. The Q&A rows are derived from
  each plugin's own rules and the standards table from the rule pack's
  `document`/`number` fields, so no answer and no standard is hand-typed.

  All five languages were restructured together; `check:readmes` holds them to the
  same section count, install command and configuration keys.

## 0.2.2

- Ship `CHANGELOG.md` and `SECURITY.md` inside the package. `files` is an
  allowlist and neither was on it, so no release note had ever reached anyone
  who installed this package, and npm had no changelog section to show.
## 0.2.1

- Citation pass: every `excerpt` was checked against this repository's own
  `rules/evidence/` record, and the record was completed for the clauses the
  rules quote.
- Adds `rules/citations-baseline.json`, which the `check:citations` gate reads:
  it lists any excerpt not yet traceable to the evidence, and that list can
  only shrink.
## 0.2.0

- Release infrastructure brought to the family standard: `verify:self-contained`,
  `check:lockfile`, `check:readmes` and `check:citations` gates, a `prepublishOnly` that
  re-runs the whole chain, SECURITY.md, dependabot, and the OpenSSF Scorecard workflow.
- `check:citations` enforces the rule this pack's own header states: every `excerpt`
  must be a verbatim quotation, findable in `rules/evidence/`. Rules that are not
  traceable yet are listed in `rules/citations-baseline.json`, and that file can only
  shrink - anything new has to be sourced before it can land.
- The README install command now names the published package instead of a local tarball.
- Five-language READMEs hold the same section count and the same configuration keys.
- Rule pack: 8 rules across SD-001..SD-008.
- Licensed Apache-2.0.


