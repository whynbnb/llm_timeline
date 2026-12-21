# LLM 时间线

[English](README.md) | 中文

1986 年至今全球与中国 AI 关键事件的双语档案：**结构化 YAML 数据源 + Astro 静态站点**，构建为可离线阅读的静态 HTML 页面。

**在线站点：** https://whynbnb.github.io/llm_timeline/

| | 时间线 / 卡片 | 可缩放时间轴 |
| --- | --- | --- |
| 中文 | [/](https://whynbnb.github.io/llm_timeline/) | [/axis/](https://whynbnb.github.io/llm_timeline/axis/) |
| English | [/en/](https://whynbnb.github.io/llm_timeline/en/) | [/en/axis/](https://whynbnb.github.io/llm_timeline/en/axis/) |

## 数据概览

**923 条事件 · 1896 条来源链接 · 86% 为一手资料**（截至 2026-12-21）

- **年份：** 2023（104）· 2024（162）· 2025（241）· 2026（331）· 1986–2022 历史奠基（85）
- **分类：** 模型与产品 396 · 研究与论文 124 · 开源与工具 185 · 融资与商业 107 · 政策与安全 69 · 算力与硬件 42
- **地区：** 美国 527 · 中国 315 · 英国 37 · 欧盟 23 · 全球 10 · 加拿大 8 · 日本 1 · 印度 1 · 韩国 1
- **来源：** 官方博客/公告 1025 · 论文 209 · 代码仓库 278 · 媒体报道 269 · 政府与监管文件 78 · 交易所文件 37
- **重点覆盖：** Google / DeepMind、OpenAI、Anthropic、Meta、DeepSeek、xAI（Grok）、月之暗面（Kimi）、MiniMax、智谱（GLM）、小米（MiMo）、阿里（Qwen 通义千问）、腾讯（混元 Hy）、百度（文心 ERNIE），以及 Cohere、Perplexity、Thinking Machines Lab、Sakana AI、Sarvam AI、Scale AI 与视频和图像生成（Sora、Veo、Midjourney、FLUX、Runway、Seedance、Seedream、Kling、Wan、Vidu）—— 2023–2026 全部模型版本与关键事件
- **编码 Agent 与 IDE：** 官方里程碑覆盖 OpenAI、Anthropic、Google、GitHub、AWS、JetBrains 与 Replit（Operator、deep research、ChatGPT agent、Agents SDK、MCP、Claude Code 及网页版/Agent Teams、Codex CLI、Symphony、GitHub Copilot CLI / coding agent / Agent HQ、Cursor 2.0 / 3 / CLI、Kiro、Junie、Replit Agent 3、Antigravity 2.0 / CLI、A2A），第三方工具收录 Aider、LangChain、AutoGPT、Cline、OpenHands、Goose、Devin 2.0、Windsurf、Warp、Roo Code、Kilo Code、Continue、Conductor、Dify、Coze、OpenCode、Orca、T3 Code、Pi、Amp、Crush、Mistral Vibe、Herdr、Trae 2.0 / SOLO、Qoder、Kimi CLI / Kimi Code、Factory Droid 等，并覆盖 ACP 协议/注册表、编码 Agent 安全事件（Claude Code npm 源码泄漏、Cline CLI 与 Tensorlake npm 攻击）以及 ChatGPT / Claude 桌面端、Open WebUI、LobeChat、Cherry Studio、Chatbox 等 Chat 客户端
- **个人与办公 Agent：** 腾讯 WorkBuddy（上线、全球化、企业版、Buddy One 与 90 亿次任务）、QClaw（全量公测与停运）、Marvis（操作系统级助手与四大 AI 管家），阿里 QoderWork、千问办公 2.0 与千问 Personal Agent，字节跳动豆包工作（发布、日活 800 万 / 企业 ARR 20 亿元、日活 1200 万 / 飞书与豆包工作 ARR 65 亿元）、百度搭子，智谱 AutoGLM 1.0 / 2.0 / 开源，Kimi OK Computer 与 Kimi Work，以及扣子空间、OpenClaw 转入基金会与 Peter Steinberger 加入 OpenAI
- **手机与系统级 Agent：** 豆包手机助手与努比亚 M153 / NaviX Ultra（技术预览、微信与银行风控调整、消费者版与 SAEP、155 款应用拒绝 GUI 自动化、2026 年 12 月系统级智能体下线），微信与手机厂商的 A2A 合作，华为 HarmonyOS 7 / 小艺、荣耀 MagicOS 11 Agent Harness、阶跃 STEPX Neo，以及工信部智能体终端进网管理与应用调用声明规则
- **历史脉络（1986–2022，85 条）：** 反向传播、LSTM、LeNet、CUDA 与 GPU 通用计算、ImageNet、AlexNet、ResNet、Transformer（Attention Is All You Need）、BERT、GPT-1/2/3、Chinchilla、InstructGPT、ChatGPT、Stable Diffusion、LangChain 等，66 条来源为论文

数据原则：

1. **只收重要的**：不收录传闻与未证实爆料。
2. **精确、具体**：日期精确到日；摘要包含硬信息（版本、参数量、金额、估值、上下文长度、基准分数）。
3. **一手资料优先**：官方博客、论文、政府公告、监管/交易所文件、代码仓库；媒体仅作补充。
4. **国内外均衡**：中国、美国、欧洲及其他地区按同一标准收录。

完整字段规范见 [`docs/SCHEMA.md`](docs/SCHEMA.md)。

## 站点功能

- **时间线与卡片视图**（`/`、`/en/`）：年/月分组（1986–2026）、里程碑卡片横跨两列、详情弹层展示全部来源、全文搜索（标题、公司、标签与来源链接，支持 `/` 与 `⌘/Ctrl+K`）、多选筛选（分类、地区、年份、重要度、来源类型与“仅一手”）、热门主题与公司快捷筛选、可点击 `#标签` 与机构名、动态统计、深/浅色主题。
- **分享与导出**：详情支持 `#event-<id>` 深链与复制链接；时间线搜索、筛选、视图与排序状态写入 URL；提供 JSON/CSV 导出（`/data/events.json`、`/data/events.csv`）与中英文 RSS（`/feed.xml`、`/en/feed.xml`），并包含 favicon、Open Graph、sitemap 与 robots。
- **可缩放时间轴**（`/axis/`、`/en/axis/`）：Canvas 绘制 923 个事件点，默认打开最近十年（2017–2026）视野，支持平滑缩放/平移、自适应刻度（5 年 → 小时）、缩略图、悬停提示、支持深链与复制链接的详情面板、**分类泳道 / 混合**点位模式、简化筛选栏，以及 1986 → 2026 正序「快速定位」；「全览」可查看 1986 年以来的完整跨度。
- **全局“今天”**：在顶栏设定“今天”是哪一天，全站只显示该日期及之前的事件与事件点，之后的内容全部隐藏；时间轴会画出截止线并自动定位，统计与筛选计数同步更新。设置会记住并跨页面 / 语言保留（也可用 `?asof=YYYY-MM-DD` 打开归档快照）。
- **离线可用**：构建后直接双击 `dist/index.html` 即可打开 —— CSS 全部内联，站内链接均为相对路径。

## 技术栈

- [Astro](https://astro.build/) 静态构建，无 UI 框架，仅少量原生 JS 实现交互
- 手写 CSS（深/浅色主题、响应式、打印样式），零外部字体与请求
- `yaml` 包 + 自写脚本完成 Schema 校验与链接检查

## 快速开始

```bash
npm install
npm run dev            # 本地预览 http://localhost:4321
npm run build          # 生成静态站点到 dist/
npm run validate       # Schema 校验
npm run check-links    # 来源链接可达性检查（可选 --limit 20、--proxy <url>）
```

## 参与贡献

1. 按日期升序将事件插入 `src/data/events/<年份>.yaml`，遵循 [`docs/SCHEMA.md`](docs/SCHEMA.md)；早期奠基论文优先引用 Nature / Science / NeurIPS / arXiv 原始页面。
2. 实际打开确认**一手来源**；确实没有时才使用 `type: news`。
3. 写精确事实：主体 + 动作 + 版本号 / 参数量 / 金额 / 估值 / 基准分数。
4. 运行 `npm run validate && npm run build`，然后提交 PR。

## 部署

推送到 `main` 会触发 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，自动校验数据、构建站点并将 `dist/` 发布到 GitHub Pages（仓库 Settings → Pages 的 Source 选择 **GitHub Actions**）。站点地址配置在 `astro.config.mjs`。

## 目录结构

```
├── astro.config.mjs
├── docs/SCHEMA.md                 # 数据规范
├── scripts/
│   ├── validate.mjs               # Schema 校验
│   └── check-links.mjs            # 来源链接检查
├── src/
│   ├── components/TimelinePage.astro   # 时间线 + 卡片视图
│   ├── components/AxisPage.astro       # 可缩放时间轴界面
│   ├── data/events/1986–2026.yaml      # 数据源
│   ├── layouts/BaseLayout.astro
│   ├── lib/                            # schema / i18n / 数据加载
│   ├── pages/                          # /, /en/, /axis/, /en/axis/
│   └── styles/global.css
└── dist/                          # 构建产物（生成后）
```
