# 决策程序核对（dsh-soe-decision-check）

面向国企、事业单位办公室与纪检审计人员的 DeepSeek Harness「三重一大」决策台账纯本地只读核对插件。读取 JSON 或 YAML 决策事项台账，依据随包的 8 条版本化规则（`SD-001`–`SD-008`），核对会前议题内容与依据、前置研究日期与会议审议日期先后、决议结论与表决记录、表头机构信息及议题序号唯一性，输出可定位到具体行与栏的差异清单与结构化 JSON。

## 核心亮点

- **三段程序留痕核对**：覆盖会前阶段（`SD-001`、`SD-002`）、会议审议先后（`SD-003`）与决议/表决记录（`SD-004`、`SD-005`）。
- **表头、类别与序号核对**：检查表头企业与决策机构（`SD-007`）、议题序号唯一性（`SD-008`），并支持按本机构实施办法配置事项类别枚举（`SD-006`，出厂留空记入 `skipped`）。
- **失败关闭与显式跳过**：缺材料、解析失败或规则路径无效直接报错；未配置或缺列规则显式进入 `skipped` 并说明原因。

## 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

默认样例 `samples/quickstart/input/SD-001-unsafe.json` 预期返回 `1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 1`（`SD-006` 未配置）。

## 安装与配置

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

常用配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（规则级参数含 `conditionValues`、`values`、`fields`）。详见 `docs/configuration.md`。

## 文件性质与安全边界

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网、不调用外部模型、不改动原台账；所有日期按墙上时钟字符串直接比较。
- **原则推导与封顶声明**：本规则库依据中办发〔2010〕17 号（属党内文件而非法律、行政法规或部门规章），全部 8 条规则均为 `derived-from-principle` 且严重级封顶 `warn` / `info`，不输出 `error`。插件不硬编码企业金额门槛或事项清单，不计算法定人数与表决通过比例，仅核对台账留痕是否存在。
