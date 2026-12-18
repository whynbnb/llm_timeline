# 数据结构规范（Event Schema）

所有事件以 YAML 列表形式存放在 `src/data/events/<year>.yaml`，按日期升序排列，数据覆盖 1986 年至今（包含 1986–2022 的论文、算力与模型奠基事件）。
`npm run validate` 会在构建前校验字段完整性与格式。

## 单条事件字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 全局唯一，格式 `YYYY-MM-DD-slug`（小写字母、数字、连字符） |
| `date` | string | 是 | `YYYY-MM-DD`，事件首次官方公布/发生的日期，精确到日 |
| `category` | enum | 是 | `model` / `opensource` / `research` / `compute` / `policy` / `business` |
| `importance` | int | 是 | `5` 时代里程碑 · `4` 行业重大 · `3` 重要进展 |
| `region` | enum | 是 | `cn` / `us` / `ca` / `eu` / `uk` / `jp` / `kr` / `in` / `global` |
| `org` | string | 是 | 主导机构/公司，多个用英文逗号分隔，如 `OpenAI, Microsoft` |
| `tags` | string[] | 是 | 1–4 个关键词标签（中文为主） |
| `title.zh` | string | 是 | 中文标题，简洁、含主体与动作（不超过 40 字） |
| `title.en` | string | 是 | 英文标题 |
| `summary.zh` | string | 是 | 1–2 句中文说明，精确具体：版本号、规模、金额、日期、排名等硬信息 |
| `summary.en` | string | 是 | 对应英文说明 |
| `sources` | object[] | 是 | 至少 1 条，**优先一手资料**（见下） |
| `sources[].type` | enum | 是 | `official` 官方博客/公告 · `paper` 论文/技术报告 · `gov` 政府/监管文件 · `filing` 财报/招股书/交易所公告 · `repo` 代码仓库/模型卡 · `news` 权威媒体报道（仅在没有一手来源时使用） |
| `sources[].title` | string | 是 | 来源标题（中文备注可加在括号内） |
| `sources[].url` | string | 是 | 链接必须真实可访问，优先官方原文 |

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

- **5**：改变行业格局的里程碑（如 GPT-4 发布、ChatGPT 上线、DeepSeek-R1、欧盟 AI 法案通过）
- **4**：头部实验室旗舰发布、超大额融资/算力项目、重大监管落地
- **3**：重要版本迭代、中型融资、有影响力的研究或开源发布

## 编写原则

1. **精确、具体**：标题和摘要写清楚主体 + 动作 + 关键数字（参数规模、金额、版本号、上下文长度、基准分数），避免“显著提升”“重大突破”这类空话。
2. **一手来源优先**：官方博客、论文（arXiv / Nature / Science / NeurIPS 等）、政府公告、SEC/交易所文件、GitHub 仓库；媒体报道只在没有一手来源时补充。
3. **日期准确**：使用官方公布日期（美东/北京时间以官方页面为准），不确定到日的事件不收录或换用已核实的日期。少数仅标注月份的早期期刊论文取该月 1 日并在摘要中注明期号，会议论文以会议首日或正式上线日为准。
4. **只收重要的**：每个季度约 8–15 条，全站控制在合理规模，不收录传闻、小道消息。
5. **国内外均衡**：中国（`region: cn`）与其他地区分别充分覆盖。

## 校验

```bash
npm run validate     # 字段完整性、枚举、id 唯一、日期升序与格式、中文标题 ≤40 字
npm run check-links  # 检查所有 source URL 可访问（需网络，可用代理）
```

校验器还会对重复中文标题、仅媒体来源、摘要缺少数字信息给出警告；git push 触发的 CI 会完整输出这些警告。
