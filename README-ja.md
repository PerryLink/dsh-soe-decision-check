# dsh-soe-decision-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用ローカルプラグイン

## 概要

`dsh-soe-decision-check` は、国有企業・公的機関の事務局や監査担当者向けの DeepSeek Harness「三重一大」意思決定台帳監査プラグインです。JSON または YAML 形式の意思決定台帳を読み込み、同梱の 8 ルール（`SD-001`–`SD-008`）により議題内容・根拠、事前検討日と会議審議日の前後関係、決議・採決記録、ヘッダー組織情報、議題番号の一意性を検査し、行・列単位の差分リストと構造化 JSON を出力します。

![dsh-soe-decision-check ツール結果カード](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **文書性質および検査境界の声明**：本ルールセットは中辦発〔2010〕17 号（党内政策文書であり法律・行政法規ではない）に基づく原則導出（`derived-from-principle`）であり、全 8 ルールの重大度上限は `warn` / `info`（`error` なし）です。金額基準や対象事項リストはハードコードせず（`SD-006` は初期状態で空のため `skipped`）、台帳上の記録有無のみを検査します。

## クイックスタート

1. プラグインをインストールします。

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

2. プロファイルで有効化します（既定ルールセット `rules/soe-decision-check.yaml` を使用）。

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
```

3. インストールを確認し、同梱サンプルを実行します。

```sh
dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

サンプル（`samples/quickstart/input/SD-001-unsafe.json`）の出力は `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` および `skipped: 1`（未設定の `SD-006`）です。

![dsh-soe-decision-check クイックスタート結果](docs/assets/quickstart.png)

アンインストール：`dsh plugin --profile <name> remove dsh-soe-decision-check`。

## 主な機能

- **3 段階の手続記録チェック**：会議前（議題内容/根拠 `SD-001`、事前検討日 `SD-002`）、審議順（`consultedAt <= meetingAt` `SD-003`）、決議記録（決議結論 `SD-004`、採決結果 `SD-005`）を網羅します。
- **ヘッダー・分類・番号整合性**：組織・決定機関ヘッダー（`SD-007`）、`matterNo` の一意性（`SD-008`）、および機関別カテゴリ一覧（`SD-006`、既定では `skipped`）を検査します。
- **フェイルクローズと明示的スキップ**：入力欠損やルールパス不正時は即エラーとし、未設定・欠損列ルールは理由付きで `skipped` に記録します。
- **ルールとコードの分離**：全 8 ルールを `rules/soe-decision-check.yaml` に定義し、引用検証記録を `rules/evidence/` に収録しています。

## 動作の仕組み

![dsh-soe-decision-check フロー図](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` は元ファイルと列名を保持したままメモリ上で台帳を正規化し、引用と重大度上限を検証して Markdown レポートと構造化 `reportJson` を出力します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 つ登録します（スラッシュコマンド・CLI サブコマンド・Web ルートなし）：

| ツール名 | パラメータ | 説明 |
|---|---|---|
| `soe_decision_check` | `file` / `material`（いずれか必須）、`rulesFile`（任意）、`only`（任意） | 「三重一大」意思決定台帳の手続記録を検査し、差分リストと構造化 JSON を返却 |

## 設定

`cordis.yml` で 5 つの設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）を上書きできます。

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: 社内実施細則第12条基準
```

全設定項目とルール別パラメータ（`conditionValues`、`values`、`fields`）および 8 ルール詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・制限事項

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []`。外部通信やファイル改変を行いません。
- **金額閾値や対象範囲の非ハードコード**：企業ごとの実施規則に委ね、`SD-006` の `values` で設定します。
- **定足数・賛成比率の非計算**：`SD-005` は採決結果の記載有無のみを検査します。
- **ウォールクロック比較**：日付文字列をタイムゾーン変換せず直接比較します。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| パッケージマネージャ | `pnpm@11.28.5` |
| ランタイム | クロスプラットフォーム純 ESM、`native` / `ptc` モード対応 |

## 拡張と応用

- **機関別カテゴリ一覧の有効化**：`rules/soe-decision-check.yaml` を複製して `SD-006` の `values` を設定し、`rulesFile` で指定します。
- **事前検討表記の調整**：台帳固有の表記語は `SD-002` の `conditionValues` に追加できます。

## FAQ

**同梱サンプルで `SD-006` が `skipped` になる理由は？**
事項分類は各機関の規程で異なるため、`SD-006` の `values` は初期状態で空となっており、未設定時は明示的に `skipped` となります。

**同一議題が複数回の会議で審議される場合、`SD-008` で重複扱いになりますか？**
同じ番号を再利用すると重複と判定されます。会議回次を含めて単一台帳内で `matterNo` を一意にしてください。

**事前検討日と会議日が同日の場合、`SD-003` は警告を出しますか？**
いいえ。検討日が会議日より後の場合のみ警告します。

## エコシステムと相互運用

`dsh-soe-decision-check` は `tools` サービスのみに注入して `soe_decision_check` を登録します。PerryLink プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
pnpm run build
```

[Apache License 2.0](LICENSE) の下で公開されています。
