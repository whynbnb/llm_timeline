# 数据结构规范（Event Schema）

所有事件以 YAML 列表形式存放在 `src/data/events/<year>.yaml`，按日期升序排列，数据覆盖 1986 年至今（包含 1986–2022 的论文、算力与模型奠基事件）。
`npm run validate` 会在构建前校验字段完整性与格式。

## 单条事件字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 全局唯一，格式 `YYYY-MM-DD-slug`（小写字母、数字、连字符） |
| `date` | string | 是 | `YYYY-MM-DD`，事件首次官方公布/发生的日期，精确到日 |
| `category` | enum | 是 | `model` / `opensource` / `research` / `compute` / `policy` / `business` |
| `importance` | int | 是 | `1`–`10` 整数：`9–10` 里程碑 · `7–8` 重大 · `5–6` 进展 · `3–4` 记录 · `1–2` 补充 |
| `region` | enum | 是 | `cn` / `us` / `ca` / `eu` / `uk` / `jp` / `kr` / `in` / `global` |
| `org` | string | 是 | 主导机构/公司，多个用英文逗号分隔，如 `OpenAI, Microsoft` |
| `tags` | string[] | 是 | 1–4 个关键词标签（中文为主） |
| `title.zh` | string | 是 | 中文标题，简洁、含主体与动作（不超过 40 字） |
| `title.en` | string | 是 | 英文标题 |
| `summary.zh` | string | 是 | 1–3 句中文说明，精确具体：版本号、规模、金额、日期、排名等硬信息；若事件事后有结果性变化（生效延期、停运、API 下线等），可在末尾补充并注明新日期 |
| `summary.en` | string | 是 | 对应英文说明，与中文摘要信息一致 |
| `sources` | object[] | 是 | 至少 1 条，**优先一手资料**（见下） |
| `sources[].type` | enum | 是 | `official` 官方博客/公告 · `paper` 论文/技术报告 · `gov` 政府/监管文件 · `filing` 财报/招股书/交易所公告 · `repo` 代码仓库/模型卡 · `news` 权威媒体报道（仅在没有一手来源时使用） |
| `sources[].title` | string | 是 | 来源标题（中文备注可加在括号内） |
| `sources[].url` | string | 是 | 链接必须真实可访问，优先官方原文 |
| `sources[].verified` | string | 否 | 最近一次人工/脚本核验日期，`YYYY-MM-DD` |
| `sources[].archive` | string | 否 | Wayback 存档链接（如 `https://web.archive.org/web/2026/<url>`） |
| `sources[].status` | enum | 否 | `ok` 可访问 · `blocked` 站点限制/反爬 · `dead` 已失效 |
| `details` | object | 否 | 结构化信息（见下），所有子字段均可选，向后兼容 |

来源元数据会显示在事件详情弹层、时间轴面板与版本关系面板中：`status` 以彩色状态标签显示（时间线列表的已核验来源另有状态圆点），`verified` 显示核验日期，`archive` 显示存档链接；未填写 `archive` 的来源会自动生成 Wayback 查询链接 `https://web.archive.org/web/2026/<url>`。`scripts/check-links.mjs` 的 `--wayback` 选项可查询非 2xx/3xx 链接的最近 Wayback 快照。

### 结构化信息（`details`）

用于把关键事实从摘要自由文本中提取出来，供详情弹层、时间轴面板、搜索索引及 JSON/CSV 导出使用。只有能核实的数据才填写对应字段；未填写的字段不会显示。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `details.model` | object | 模型/产品规格 |
| `details.model.totalParameters` | string | 总参数，如 `671B`、`1.8T` |
| `details.model.activeParameters` | string | 激活参数，如 `37B` |
| `details.model.contextWindow` | int | 上下文窗口（token 数），必须为正整数 |
| `details.model.modalities` | enum[] | `text` / `image` / `audio` / `speech` / `video` / `code` / `protein-sequence` / `protein-structure` / `protein-function` / `music` |
| `details.model.license` | string | 许可证或授权方式，如 `MIT`、`Apache-2.0`、`Proprietary` |
| `details.model.openWeights` | boolean | 权重是否开放 |
| `details.model.apiPrice` | object | API 价格：`input` / `output` / `cachedInput` 为非负数值，`unit`（如 `per 1M tokens`）与 `note` 为可选说明 |
| `details.model.inferenceCost` | string | 推理成本说明（如每百万 token 成本、单次生成成本） |
| `details.model.trainingCost` | string | 训练成本说明（如 GPU 小时、费用） |
| `details.model.version` | object | 版本状态：`stage` 为 `preview` / `beta` / `ga` / `upgrade` / `successor`；可选 `previous`、`successor`、`note` |
| `details.model.note` | string | 其他模型说明 |
| `details.benchmarks` | object[] | 基准与关键指标：`{ name, score, setting? }`，`name` 与 `score` 必填字符串 |
| `details.business` | object | 融资与交易：`type` 为 `funding` / `acquisition` / `ipo` / `investment` / `valuation` / `deal` / `ppa` / `revenue`；可选 `round`；金额使用 `amount` + `currency`（`USD` / `CNY` / `HKD` / `EUR`）或 `amountUsd`；可选 `preMoneyUsd`、`postMoneyUsd`、`valuationUsd`、`stakePct`（0–100）、`counterparty`、`investors[]`、`note` |
| `details.policy` | object | 政策信息：`jurisdiction`（适用辖区）、`status`（`proposed` / `filed` / `adopted` / `enacted` / `in_force` / `guidelines` / `ruling` / `settlement` / `withdrawn` / `voluntary`）、`effectiveDate`（`YYYY-MM-DD`）、`note` |
| `details.revisions` | object[] | 更新/纠错日志：`{ date: YYYY-MM-DD, note }`，用于记录实质修改（如金额更正、来源替换、表述修正） |

示例：

```yaml
- id: 2026-02-05-claude-opus-4-6
  # ... 基本字段
  details:
    model:
      contextWindow: 1000000
      modalities: [text, image]
      license: Proprietary
      openWeights: false
      apiPrice: { input: 5, output: 25, unit: per 1M tokens }
      version: { stage: upgrade, previous: Claude Opus 4.5 }
    benchmarks:
      - { name: SWE-bench Verified, score: 80.8% }
      - { name: Terminal-Bench 2.0, score: 65.4% }
    revisions:
      - { date: 2026-12-22, note: 补充结构化字段 }
  sources:
    - type: official
      title: Claude Opus 4.6 (Anthropic)
      url: https://www.anthropic.com/news/claude-opus-4-6
      verified: 2026-12-22
      archive: https://web.archive.org/web/2026/https://www.anthropic.com/news/claude-opus-4-6
      status: ok
```

当前已有 114 条事件填写了 `details`，共 97 条来源带有 `verified` / `archive` / `status` 元数据；其余事件仍保持最小字段，后续可按同一规范逐步补齐。

## 版本关系（`src/data/lineage.yaml`）

用于版本关系图（`/lineage/`、`/en/lineage/`）以及事件详情内的前后版本导航。数据分三层：**家族（family）→ 分支（track）→ 版本节点（node）**。每个家族可以有主线与专项分支（如 GPT 主线 / Codex / Cyber，Claude Opus / Sonnet / Haiku / Fable，Gemini Pro / Flash / Deep Think / Nano Banana），同一分支内的节点按事件日期升序排列；同一次发布可以同时出现在同家族的不同分支中（例如 Claude 4 同时属于 Opus 与 Sonnet），但同一分支内不可重复。节点通过 `event` 引用事件 id；`npm run validate` 会校验事件引用存在、家族与分支 id 唯一、双语名称完整、标签非空且每个分支内节点日期升序。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 家族唯一标识（小写字母、数字、连字符） |
| `name.zh` / `name.en` | string | 是 | 家族显示名称 |
| `org` | string | 是 | 所属公司 / 机构，用于页面筛选 |
| `summary.zh` / `summary.en` | string | 否 | 家族说明，显示在家族标题下方 |
| `tracks` | object[] | 是 | 非空分支列表 |
| `tracks[].id` | string | 是 | 分支唯一标识（家族内唯一） |
| `tracks[].name.zh` / `.en` | string | 是 | 分支显示名称 |
| `tracks[].note.zh` / `.en` | string | 否 | 分支说明，例如并行分支或派生关系 |
| `tracks[].nodes` | object[] | 是 | 按事件日期升序排列的版本节点 |
| `tracks[].nodes[].event` | string | 是 | 对应事件 id（必须存在于 `src/data/events/`） |
| `tracks[].nodes[].label` | string | 是 | 版本短标签，如 `GPT-6.3 Astra`、`Qwen4-Max` |

示例：

```yaml
- id: alibaba-qwen
  name:
    zh: 阿里通义千问 Qwen
    en: Alibaba Qwen
  org: Alibaba Cloud
  summary:
    zh: 从通义千问到 Qwen4 的通用主线，并另列专项分支与图像生成分支。
    en: The general Qwen line plus specialised and image-generation branches.
  tracks:
    - id: main
      name: { zh: Qwen 主线, en: Qwen mainline }
      nodes:
        - { event: 2025-04-29-qwen3-open-source, label: Qwen3 }
        - { event: 2025-09-24-alibaba-qwen3-max, label: Qwen3-Max }
        - { event: 2026-02-16-alibaba-qwen-3-5-open-source, label: Qwen3.5 }
        - { event: 2026-11-16-alibaba-qwen4-max, label: Qwen4-Max }
    - id: specialised
      name: { zh: 专项与开源分支, en: Specialised & open branches }
      nodes:
        - { event: 2025-07-22-alibaba-qwen3-coder, label: Qwen3-Coder }
        - { event: 2026-03-30-alibaba-qwen-3-5-omni, label: Qwen3.5-Omni }
```

当前共 48 个家族、109 条分支、477 个版本节点（包含跨分支共享的发布事件）。页面按家族渲染垂直时间线，浏览器脚本只使用 `tracks` 数据；旧版扁平 `nodes` 结构仍可被 `src/lib/lineage.ts` 兼容读取，但校验与新数据统一使用 `tracks`。

## 数学成就（`src/data/math.yaml`）

用于数学成就页（`/math/`、`/en/math/`），独立于主时间线事件，按日期升序排列；每条通过可选的 `event` 字段引用主时间线事件 id，以便在页面中跳转查看。数据同时覆盖 AI 自主完成、人机协作与人类主导的 AI 辅助工作，以及工具、基准和生态条目。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 全局唯一，格式 `YYYY-MM-DD-slug`，且必须以 `YYYY-MM-DD-` 开头 |
| `date` | string | 是 | `YYYY-MM-DD`，官方公布/首次公开日期（预印本以首次提交日、竞赛以成绩公布日为准） |
| `type` | enum | 是 | `discovery` 研究突破 · `formalization` 形式化 · `competition` 竞赛 · `benchmark` 评测基准 · `system` 模型与系统 · `ecosystem` 生态 |
| `mode` | enum | 是 | `autonomous` AI 自主 · `collaborative` 人机协作 · `assisted` AI 辅助（人类主导）· `tool` 工具与评测 |
| `importance` | int | 是 | `1`–`10` 整数，分级同主时间线 |
| `verification` | enum | 是 | `journal` 同行评审 · `lean` Lean 验证 · `graded` 官方阅卷 · `expert` 专家复核 · `computer` 计算验证 · `preprint` 预印本/公告 · `announcement` 公告 |
| `title.zh` / `title.en` | string | 是 | 双语标题（中文不超过 60 字） |
| `summary.zh` / `summary.en` | string | 是 | 双语摘要，包含模型、数字、日期、机构或分数等硬信息 |
| `org` | string | 是 | 机构/作者，多个用英文逗号分隔 |
| `models` | string[] | 否 | 相关模型、系统或证明助手；未填写时页面不显示 |
| `sources` | object[] | 是 | 至少 1 条，字段同事件来源：`type` / `title` / `url`，优先官方公告、论文、仓库等一手来源 |
| `event` | string | 否 | 对应主时间线事件 id；必须存在于 `src/data/events/`，页面据此显示“主时间线详情”链接 |

当前共 82 条数学成就：按参与方式为 AI 自主 49、人机协作 10、AI 辅助 7、工具与评测 16；按验证方式其中 37 条带 Lean 验证。`npm run validate` 会校验 id/日期、枚举、双语字段、来源、`event` 引用与日期升序；所有条目均随全站“今天”设置按日期隐藏，并在页面实时重算统计与筛选计数。

## 分类说明

| category | 中文 | 收录范围 |
| --- | --- | --- |
| `model` | 模型与产品 | 闭源/商用模型发布、重大版本更新、旗舰 AI 产品上线（ChatGPT、Claude、Gemini、Grok、文心、豆包、Kimi 等） |
| `opensource` | 开源与开发者工具 | 开源权重模型（Llama、Qwen、DeepSeek、GLM、Mistral 等）、开源框架、AI 编程/Agent 工具 |
| `research` | 研究与论文 | 重要论文、技术报告、基准突破、科学应用（AlphaFold、IMO、数学/代码推理突破），以及 1986 年以来奠定范式的经典论文（反向传播、AlexNet、Transformer 等） |
| `compute` | 算力与硬件 | GPU/ASIC 芯片、数据中心、算力投资、出口管制相关的硬件/算力建设（政策法规归 `policy`） |
| `policy` | 政策、监管与安全 | 法律法规、行政令、诉讼判决、安全事件、AI 治理与对齐重大发布 |
| `business` | 融资与商业 | 融资、估值、并购、营收/IPO、重大商业合作、公司治理事件 |

## 重要度（importance）参考

重要度采用 **1–10 分**整数，用于卡片强调、时间轴点大小/配色、统计分布以及“不看低分”筛选：

- **10**：开创时代或改写范式的节点（如反向传播、AlexNet、Transformer、GPT-3、AlphaFold 2、ChatGPT、GPT-4、DeepSeek-R1 等）
- **9**：改变行业格局的里程碑（旗舰发布、关键政策/诉讼、重大算力与商业事件）
- **8**：具备结构化硬信息（`details`）或至少 4 条来源的重大事件
- **7**：重大事件（头部实验室旗舰、超大额融资/算力项目、重大监管落地等）
- **6**：带结构化信息或至少 3 条来源的重要进展
- **5**：有 2 条来源的重要版本迭代、研究与开源发布
- **4**：单一来源且无 `details` 的一般记录（当前收录事件的最低分）
- **1–3**：预留给补充/背景条目；当前未使用，低于所选阈值时会被“不看低分”隐藏

当前主时间线事件分布为 10 分 14 条、9 分 71 条、8 分 115 条、7 分 586 条、6 分 118 条、5 分 170 条、4 分 94 条；数学成就按验证强度与里程碑分级（10 分 10 条、9 分 17 条、8 分 18 条、7 分 13 条、6 分 8 条、5 分 14 条、4 分 2 条）。时间线、时间轴（含数学专题）与数学页均提供“不看低分”开关，可选隐藏不高于 4、5 或 6 分的事件，开关与阈值通过 `localStorage` 跨页面保留，时间线同时写入 URL 参数 `hidelow` 与筛选视图。

## 编写原则

1. **精确、具体**：标题和摘要写清楚主体 + 动作 + 关键数字（参数规模、金额、版本号、上下文长度、基准分数），避免“显著提升”“重大突破”这类空话。
2. **一手来源优先**：官方博客、论文（arXiv / Nature / Science / NeurIPS 等）、政府公告、SEC/交易所文件、GitHub 仓库；媒体报道只在没有一手来源时补充。
3. **日期准确**：使用官方公布日期（美东/北京时间以官方页面为准），不确定到日的事件不收录或换用已核实的日期。少数仅标注月份的早期期刊论文取该月 1 日并在摘要中注明期号，会议论文以会议首日或正式上线日为准。同一事件后续出现生效延期、产品停运、监管解除等结果时，保留原事件日期并在摘要中写明后续日期与结果，不另改原始日期。
4. **只收重要的**：按统一标准筛选对行业有实质影响的事件，不收录传闻、小道消息；当前规模为 1,168 条（2023–2026 年每年约 120–470 条），重点是模型、政策、算力与商业关键进展。
5. **国内外均衡**：中国（`region: cn`）与其他地区分别充分覆盖。

## 校验

```bash
npm run validate     # 字段完整性、枚举、id 唯一、日期升序与格式、中文标题 ≤40 字、details / 来源元数据 / lineage / 数学成就校验
npm run check-links  # 检查所有 source URL 可访问（需网络，可用代理）
node scripts/check-links.mjs --limit 20 --proxy http://192.168.31.101:19998 --wayback --json
```

`check-links.mjs` 将结果归类为 `ok`（2xx/3xx）、`blocked`（401/403/406/429/451）、`dead`（404/410）与 `unknown`（网络错误等）；`--wayback` 会为非 ok 链接查询最近的 Wayback 快照，`--json` 输出机器可读报告。

校验器还会对重复中文标题、仅媒体来源、摘要缺少数字信息给出警告；git push 触发的 CI 会完整输出这些警告。
