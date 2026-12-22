# dsh-soe-decision-check 配置与规则参考

本文档收录 `dsh-soe-decision-check` 的全部配置键、规则级参数、输入台账格式及 8 条随包规则（`SD-001` 至 `SD-008`）的详细说明。

## 插件配置（`cordis.yml`）

以下 5 个配置键在 `src/config.ts` 中通过 Schemastery 声明，可在 profile patch 中按需覆盖：

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/soe-decision-check.yaml` | 规则库文件路径（相对插件包根目录或绝对路径） |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用的规则会写入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注（如本机构实施细则说明） |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### 规则级参数（位于 `rules/soe-decision-check.yaml`）

| 规则 | 参数 | 默认值 | 说明 |
|---|---|---|---|
| `SD-002` | `conditionValues` | `[是, Y, yes, true, 已研究, √]` | 台账「前置研究」栏视为「已研究」的取值列表 |
| `SD-005` | `conditionField` / `requiredFields` | 决议结论触发、要求表决结果 | 决定哪些行需要记录表决结果 |
| `SD-006` | `values` | `[]`（出厂空） | 本机构事项类别枚举（如 `[重大决策, 重要人事任免, 重大项目安排, 大额度资金运作]`）；留空则记入 `skipped` |
| `SD-007` | `fields` | 企业与决策机构 | 表头必填字段；如需核对会议届次可加入 `meetingNo` |

## 输入台账格式（JSON / YAML）

支持表头（`company`、`body`、`meetingNo`）加 `rows[]` 数组（每议题一行：序号、决策事项、事项类别、议题内容、决策依据、涉及金额、前置研究、前置研究日期、会议日期、决议结论、表决结果、承办部门）。列名匹配忽略大小写、空格、下划线与连字符；日期支持 `YYYY-MM-DD` 与 `YYYY-MM-DD HH:mm`。

## 随包规则清单（`rules/soe-decision-check.yaml`）

依据《关于进一步推进国有企业贯彻落实"三重一大"决策制度的意见》（中办发〔2010〕17 号，党内文件，全文分三部分按（一）至（二十三）编号），全部 8 条均为 `derived-from-principle`，严重级封顶 `warn` / `info`：

| 规则 | 核对内容 | 严重级 | 依据类型 |
|---|---|---|---|
| `SD-001` | 每个议题记录议题内容或决策依据 | `warn` | `derived-from-principle` |
| `SD-002` | 标注经前置研究的议题记录前置研究日期 | `warn` | `derived-from-principle` |
| `SD-003` | 前置研究日期不晚于会议审议日期 | `warn` | `derived-from-principle` |
| `SD-004` | 记录决议结论 | `warn` | `derived-from-principle` |
| `SD-005` | 已决议的议题记录表决结果 | `warn` | `derived-from-principle` |
| `SD-006` | 事项类别出自本机构配置的取值口径（默认 `skipped`） | `info` | `derived-from-principle` |
| `SD-007` | 表头声明企业与决策机构 | `warn` | `derived-from-principle` |
| `SD-008` | 议题序号在台账内唯一 | `warn` | `derived-from-principle` |
