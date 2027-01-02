# dsh-soe-decision-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 軸1 執行隔離：Plugin Local-Only · 軸2 端到端資料邊界：`Egress: Unknown (Host-Managed)`

## 簡介

`dsh-soe-decision-check` 是面向國企、事業單位辦公室與紀檢審計人員的 DeepSeek Harness「三重一大」決策台帳核對外掛。它讀取一份 JSON 或 YAML 決策事項台帳（企業表頭加每個議題一行），套用隨包的 8 條版本化規則（`SD-001` 至 `SD-008`），核對議題內容與依據、前置研究日期與會議審議日期先後、決議結論與表決紀錄、表頭機構資訊及議題序號唯一性，輸出可定位到具體行與欄的 Markdown 差異清單與結構化 JSON。

![dsh-soe-decision-check 工具結果卡片](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **文件性質與核對邊界聲明**：本規則庫依據《關於進一步推進國有企業貫徹落實「三重一大」決策制度的意見》（中辦發〔2010〕17 號，屬黨內文件而非法律、行政法規或部門規章），全部 8 條規則均為原則推導（`derived-from-principle`），嚴重級封頂 `warn` / `info`，不輸出 `error`。本外掛**不硬編碼任何金額閾值或事項清單**（`SD-006` 類別清單出廠留空並進入 `skipped`），僅核對台帳**留痕是否存在**，不判斷前置研究是否實質開展、表決票數是否達法定比例或決策是否合規。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

2. 在 profile 中啟用（預設使用隨包規則庫 `rules/soe-decision-check.yaml`）：

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
```

3. 驗證安裝並執行自帶範例：

```sh
dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

自帶範例（`samples/quickstart/input/SD-001-unsafe.json`）會回傳 `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` 與 `skipped: 1`（未設定類別枚舉的 `SD-006`）。

![dsh-soe-decision-check 快速範例執行結果](docs/assets/quickstart.png)

解除安裝命令：`dsh plugin --profile <name> remove dsh-soe-decision-check`。

## 核心能力

- **三段程序留痕核對**：涵蓋會前階段（議題內容或決策依據 `SD-001`、前置研究日期 `SD-002`）、會議審議階段（前置研究日期不晚於會議審議日期 `SD-003`）與決議紀錄階段（決議結論 `SD-004`、已決議行表決結果 `SD-005`）。
- **表頭、類別與序號核對**：核對表頭是否聲明企業與決策機構（`SD-007`）、議題序號是否唯一（`SD-008`），並支援按本機構實施辦法設定事項類別枚舉（`SD-006`，出廠留空記入 `skipped`）。
- **失敗關閉與顯式跳過**：缺材料、解析失敗或規則庫路徑無效時直接報錯不拼空報告；未設定、缺欄或無符合行的規則寫入 `skipped` 並說明原因。
- **規則與程式碼分離**：全部 8 條規則定義於 `rules/soe-decision-check.yaml`，完整引文核驗紀錄收錄於 `rules/evidence/`。

## 工作原理

![dsh-soe-decision-check 核對流程圖](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` 在本地記憶體中將台帳正規化為表頭與 `rows[]`，保留台帳原始欄名，依 `rules/soe-decision-check.yaml` 逐行核對程序留痕並校驗引文與嚴重級上限，輸出帶 `locator`、`found`、`expected`、`fix` 的 Markdown 報告與結構化 `reportJson`，全程唯讀不改原件。

## 命令、工具與介面

本外掛僅向 DeepSeek Harness 註冊 1 個唯讀工具，不新增斜線命令、CLI 子命令或 Web 路由：

| 工具名 | 參數 | 說明 |
|---|---|---|
| `soe_decision_check` | `file` / `material`（二選一）、`rulesFile`（可選）、`only`（可選） | 核對「三重一大」決策台帳程序留痕並回傳差異清單與結構化 JSON |

## 配置

預設即可使用，可在 `cordis.yml` 中按需覆寫 5 個設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: 本機構按實施細則第 12 條口徑
```

完整設定參數、規則級參數（`conditionValues`、`values`、`fields`）與 8 條規則明細見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線唯讀**：`network: false`、`writes: []`、`external: []`，不連網、不呼叫外部模型、不寫入磁碟、不改寫原台帳。
- **不硬編碼企業金額門檻或事項範圍**：是否屬於「三重一大」及金額標準取決於各企業實施辦法。
- **不計算法定人數與通過比例**：`SD-005` 僅核對已決議行是否填寫表決結果，不核驗贊成票比例。
- **牆上時鐘運算**：所有日期比較直接基於輸入字串進行，不做時區換算。

## 相容性

| 項目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 套件管理器 | `pnpm@11.28.5` |
| 執行環境 | 全平台純 ESM，無原生依賴；支援 `native` 與 `ptc` 模式 |

## 擴展與進階

- **啟用本機構事項類別核對**：複製 `rules/soe-decision-check.yaml`，在 `SD-006` 的 `values` 中填入本企業事項類別清單，並透過 `rulesFile` 指定路徑。
- **適配前置研究用語**：如台帳「前置研究」欄使用自訂標註詞，可在 `SD-002` 的 `conditionValues` 中追加對應取值。

## FAQ

**為什麼自帶範例的 `SD-006` 會進入 `skipped`？**
因為事項類別口徑由各企業自行規定，`SD-006` 的 `values` 出廠預設留空；未設定時會顯式記入 `skipped` 而不會靜默通過。

**同一議題在多次會議中上會審議，會被 `SD-008` 報重複嗎？**
若直接複用相同序號會被報重複；建議結合會議屆次區分議題序號，確保單份台帳內 `matterNo` 唯一。

**前置研究日期與會議日期是同一天會被 `SD-003` 報錯嗎？**
不會。`SD-003` 僅在研究日期晚於會議日期時觸發，同一天視為不晚於。

## 生態與互操作

`dsh-soe-decision-check` 僅注入 `tools` 服務並註冊單一工具 `soe_decision_check`，不佔用服務鍵、用戶端 slot 或事件監聽。完整 PerryLink 外掛家族清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check
pnpm run build
```

本專案基於 [Apache License 2.0](LICENSE) 開源。
