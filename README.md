# dsh-soe-decision-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,594**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soe-decision-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-soe-decision-check` 是面向国企、事业单位办公室与纪检审计人员的 DeepSeek Harness「三重一大」决策台账核对插件。它读取一份 JSON 或 YAML 决策事项台账（企业表头加每个议题一行），套用随包的 8 条版本化规则（`SD-001` 至 `SD-008`），核对议题内容与依据、前置研究日期与会议审议日期先后、决议结论与表决记录、表头机构信息及议题序号唯一性，输出可定位到具体行与栏的 Markdown 差异清单与结构化 JSON。

![dsh-soe-decision-check 工具结果卡片](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **文件性质与核对边界声明**：本规则库依据《关于进一步推进国有企业贯彻落实"三重一大"决策制度的意见》（中办发〔2010〕17 号，属党内文件而非法律、行政法规或部门规章），全部 8 条规则均为原则推导（`derived-from-principle`），严重级封顶 `warn` / `info`，不输出 `error`。什么事项属于「三重一大」、金额达到多少属于「大额度资金运作」由各企业实施办法规定，本插件**不硬编码任何金额阈值或事项清单**（`SD-006` 类别清单出厂留空并进入 `skipped`）。本插件仅核对台账**留痕是否存在**，不判断前置研究是否实质开展、表决票数是否达到法定通过比例或决策是否合规。

## 快速上手

1. 安装插件：

   ```sh
   dsh plugin --profile <name> add dsh-soe-decision-check
   ```

2. 在 profile 中启用（默认使用随包规则库 `rules/soe-decision-check.yaml`）：

   ```yaml
   - insert:
       - id: dsh-soe-decision-check
         name: dsh-soe-decision-check
   ```

3. 验证安装并运行自带样例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-soe-decision-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   自带样例（`samples/quickstart/input/SD-001-unsafe.json`）会返回 `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 1`（未配置类别枚举的 `SD-006`）。

   **首跑对话示例**：*「用 `soe_decision_check` 核验 `samples/quickstart/input/SD-001-unsafe.json`，检查“三重一大”台账留痕缺失与跳过项。」*

![dsh-soe-decision-check 快速样例运行结果](docs/assets/quickstart.png)

卸载命令：`dsh plugin --profile <name> remove dsh-soe-decision-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **三段程序留痕核对**：覆盖会前阶段（议题内容或决策依据 `SD-001`、前置研究日期 `SD-002`）、会议审议阶段（前置研究日期不晚于会议审议日期 `SD-003`）与决议记录阶段（决议结论 `SD-004`、已决议行表决结果 `SD-005`）。
- **表头、类别与序号核对**：核对表头是否声明企业与决策机构（`SD-007`）、议题序号是否唯一（`SD-008`），并支持按本机构实施办法配置事项类别枚举（`SD-006`，出厂留空记入 `skipped`）。
- **失败关闭与显式跳过**：缺材料、解析失败或规则库路径无效时直接报错不拼空报告；未配置、缺列或无匹配行的规则写入 `skipped` 并写明原因。
- **规则与代码分离**：全部 8 条规则定义在 `rules/soe-decision-check.yaml`，完整引文核验记录收录于 `rules/evidence/`。

## 工作原理

![dsh-soe-decision-check 核对流程图](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` 在本地内存中将台账归一化为表头与 `rows[]`，保留台账原始栏名，随后按 `rules/soe-decision-check.yaml` 逐行核对程序留痕并校验引文与严重级上限，输出带 `locator`、`found`、`expected`、`fix` 的 Markdown 报告与结构化 `reportJson`，全程只读不改原件。

## 命令、工具与界面

本插件仅向 DeepSeek Harness 注册 1 个只读工具，不新增斜杠命令、CLI 子命令或 Web 路由：

| 工具名 | 参数 | 说明 |
|---|---|---|
| `soe_decision_check` | `file` / `material`（二选一）、`rulesFile`（可选）、`only`（可选） | 核对「三重一大」决策台账程序留痕并返回差异清单与结构化 JSON |

## 配置

默认即可使用，可在 `cordis.yml` 中按需覆盖 5 个配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: 本机构按实施细则第 12 条口径
```

完整的配置参数、规则级参数（`conditionValues`、`values`、`fields`）与 8 条规则明细见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网、不调用外部模型、不落盘保存副本、不改写原台账。
- **不硬编码企业金额门槛或事项范围**：是否属于「三重一大」及金额标准取决于各企业实施办法。
- **不计算法定人数与通过比例**：`SD-005` 仅核对已决议行是否填写表决结果，不核验赞成票比例。
- **墙上时钟运算**：所有日期比较直接基于输入字符串进行，不做时区换算。

## 兼容性

| 项目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 包管理器 | `pnpm@11.7.0` |
| 运行环境 | 全平台纯 ESM，无原生依赖；支持 `native` 与 `ptc` 工具模式 |

## 扩展与进阶

- **启用本机构事项类别核对**：复制 `rules/soe-decision-check.yaml`，在 `SD-006` 的 `values` 中填入本企业事项类别列表，并通过 `rulesFile` 指定路径。
- **适配前置研究用语**：如台账「前置研究」栏使用自定义标注词，可在 `SD-002` 的 `conditionValues` 中追加对应取值。

## FAQ

**为什么自带样例的 `SD-006` 会进入 `skipped`？**
因为事项类别口径由各企业自行规定，`SD-006` 的 `values` 出厂默认留空；未配置时它会显式记入 `skipped` 而不会静默通过。

**同一议题在多次会议中上会审议，会被 `SD-008` 报重复吗？**
如果直接复用相同序号会被报重复；建议结合会议届次区分议题序号，确保单份台账内 `matterNo` 唯一。

**前置研究日期与会议日期是同一天会被 `SD-003` 报错吗？**
不会。`SD-003` 仅在研究日期晚于会议日期时触发，同一天视为不晚于。

## 生态与互操作

`dsh-soe-decision-check` 仅注入 `tools` 服务并注册单一工具 `soe_decision_check`，不占用服务键、客户端 slot 或事件监听。完整的 PerryLink 插件家族清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本项目基于 [Apache License 2.0](LICENSE) 开源。

<!-- automd:footer -->
<!-- /automd:footer -->
