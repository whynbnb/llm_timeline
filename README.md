# AI 时间线 · AI Timeline

2023 年至今全球与中国 AI 关键事件的双语档案：**结构化 YAML 数据源 + Astro 静态站点**，构建为精美的静态 HTML 文档，离线可读、易于维护。

- 中文文档：`/`（构建后为 `dist/index.html`）
- 英文文档：`/en/`（构建后为 `dist/en/index.html`）

## 收录范围

只收录有明确官方发布或权威一手资料的重要事件，覆盖六个分类，国内外均衡：

| 分类 | 说明 | 示例 |
| --- | --- | --- |
| `model` 模型与产品 | 闭源/商用模型发布、旗舰产品更新 | GPT-4、Claude、Gemini、DeepSeek-R1、豆包 |
| `opensource` 开源与工具 | 开源权重模型、框架、AI 编程/Agent 工具 | Llama 3、Qwen、DeepSeek-V3、MCP、Claude Code |
| `research` 研究与论文 | 重要论文、技术报告、基准与科学突破 | AlphaFold 3、o1 技术报告、IMO 金牌 |
| `compute` 算力与硬件 | GPU/ASIC、数据中心、算力投资与芯片管制 | NVIDIA 市值、Stargate、华为昇腾、大基金三期 |
| `policy` 政策与安全 | 法律法规、行政令、诉讼、安全与治理 | 欧盟 AI 法案、生成式 AI 管理暂行办法 |
| `business` 融资与商业 | 融资、估值、并购、IPO、重大合作 | OpenAI 融资、Anthropic、月之暗面 |

每条事件包含：精确到日的日期、重要度（3–5）、地区、主导机构、标签、中英文标题与摘要（含版本号/金额/规模等硬信息）、以及优先一手来源的链接（官方博客、论文、政府公告、公告文件、代码仓库）。

完整字段规范见 [`docs/SCHEMA.md`](docs/SCHEMA.md)。

## 当前数据概览（2026-12-17）

| 年份 | 事件数 |
| --- | ---: |
| 2023 | 93 |
| 2024 | 138 |
| 2025 | 154 |
| 2026（截至 12 月 17 日） | 215 |
| **合计** | **600** |

- 来源链接 **1208 条**，其中 **87%** 为一手资料（官方博客/公告 691、代码仓库 146、论文 121、政府与监管文件 71、交易所文件 25；媒体报道 154 仅作补充）。
- 分类分布：模型与产品 289 · 开源与工具 96 · 研究与论文 57 · 算力与硬件 35 · 政策与安全 61 · 融资与商业 62。
- 地区分布：美国 396 · 中国 161 · 英国 23 · 欧盟 16 · 全球 3 · 韩国 1。
- **主流公司专题强化**（均覆盖 2023–2026 全部模型版本与关键事件）：
  - **Google / Google DeepMind**：Bard、PaLM 2、Gemini 1.0/1.5/2.0/2.5/3/3.1/3.5/4 系列、Gemma 1–4、Veo、Imagen、Nano Banana、Lyria、Genie 等（相关事件 116 条）
  - **OpenAI**：GPT-4/GPT-4o/GPT-4.1/4.5/GPT-5.x/GPT-6.x 全系、o1/o3/o4、Sora、DALL·E、gpt-image、gpt-oss、实时语音系列等（107 条）
  - **Meta**：LLaMA/Llama 2/3/3.1/3.2/3.3/4、Code Llama、Llama Guard、Emu、Movie Gen、SAM 系列、Muse 系列等（68 条）
  - **Anthropic**：Claude 2/2.1/3/3.5/3.7/4/4.5/4.6/Sonnet 5/Opus 5/Fable & Mythos 5 等（62 条）
  - **DeepSeek**：V2/V3/R1/V3.1/V3.2/V4/V4.1、开源周、3FS、DSA 等（61 条）
  - **xAI / Grok**：Grok-1/1.5/1.5V/2/3/4/4.1/4.2–4.7、Grok Imagine、Grok Voice 等（38 条）
- 页面顶部工具栏提供「热门」快捷筛选（OpenAI · Anthropic · Google · Grok · DeepSeek · NVIDIA · Meta · Qwen），也可点击任意事件卡片上的 `#标签` 按标签筛选。

## 技术栈

- **数据源**：`src/data/events/<year>.yaml`（2023–2026 各一个文件），纯文本、可 diff、可 review。
- **站点**： [Astro](https://astro.build/) 静态构建（无客户端框架，仅少量原生 JS 实现筛选/搜索/排序/主题切换）。
- **样式**：手写 CSS（深/浅色主题、响应式、打印样式），零外部字体/请求。
- **校验**：`yaml` 包 + 自写脚本做 Schema 校验与链接可达性检查。

## 快速开始

```bash
npm install
npm run dev        # http://localhost:4321 本地预览
npm run build      # 生成静态站点到 dist/
npm run preview    # 预览构建结果
```

构建产物 `dist/` 可直接部署到 GitHub Pages、Vercel、Netlify、Cloudflare Pages 或任意静态文件服务器。
部署前把 `astro.config.mjs` 中的 `site` 改成实际域名即可。

也可以**不启动任何服务器，直接双击 `dist/index.html` 在浏览器本地打开**（`file://` 协议）：CSS 已全部内联进 HTML，站内链接均为相对路径，中英文切换、筛选、搜索、主题切换均可正常使用。

## 维护流程

### 新增 / 修改事件

1. 在 `src/data/events/<年份>.yaml` 中按日期升序插入条目，遵循 [`docs/SCHEMA.md`](docs/SCHEMA.md)。
2. 为事件找到**一手来源**并实际打开确认：官方博客/公告、arXiv/期刊论文、政府网站、SEC/交易所文件、GitHub 仓库。媒体报道只在没有一手来源时使用（`type: news`）。
3. 标题与摘要写精确事实：主体 + 动作 + 版本号/参数量/金额/估值/基准分数。
4. 运行校验：

```bash
npm run validate      # 字段、枚举、日期、id 唯一性、排序检查
npm run check-links   # 检查所有来源链接可访问（可选 --limit 20 先抽查）
npm run build         # 重新生成 HTML
```

### 链接检查与代理

```bash
npm run check-links
# 网络受限时使用代理（任选其一）：
node scripts/check-links.mjs --proxy http://192.168.31.101:19998
CHECK_PROXY=http://192.168.31.101:19998 npm run check-links
```

> 部分网站对 `curl` 反爬会返回 403，但浏览器可正常访问；脚本会把非 2xx/3xx 全部列出，需人工确认。

### 数据文件一览

```
src/data/events/
├── 2023.yaml   # 2023 年事件
├── 2024.yaml   # 2024 年事件
├── 2025.yaml   # 2025 年事件
└── 2026.yaml   # 2026 年事件（持续追加）
```

## 站点功能

- **时间线视图**：按年份 / 月份分组，竖向时间轴，分类色条与圆点；支持「最新在前 / 最早在前」切换（纯 CSS 反向排列）。
- **多维筛选**：分类、地区、年份（多选）、重要度（≥4 / =5）、全文搜索（标题、摘要、机构、标签中英文均可，多关键词空格分隔），实时显示结果计数；提供「热门」公司/主题快捷筛选，点击任意事件卡片上的 `#标签` 也可直接按该标签筛选（例如 `#DeepSeek`）。
- **来源标注**：每个来源带类型徽标（官方 / 论文 / 监管文件 / 公告文件 / 代码仓库 / 媒体报道），点击直达原文。
- **主题**：默认深色，可切换浅色（记忆到 `localStorage`，首次跟随系统偏好）。
- **快捷键**：`/` 聚焦搜索框，`Esc` 失焦。
- **响应式与打印**：移动端自适应，打印时隐藏交互控件。

## 目录结构

```
.
├── astro.config.mjs
├── package.json
├── docs/SCHEMA.md              # 数据规范
├── scripts/
│   ├── validate.mjs            # Schema 校验
│   └── check-links.mjs         # 来源链接可达性检查
├── src/
│   ├── components/TimelinePage.astro
│   ├── data/events/*.yaml      # 数据源
│   ├── layouts/BaseLayout.astro
│   ├── lib/                    # schema / i18n / 数据加载与统计
│   ├── pages/index.astro       # 中文
│   ├── pages/en/index.astro    # 英文
│   └── styles/global.css
└── dist/                       # 构建产物（生成后）
```

## 数据原则

1. **只收重要的**：每个季度约 10–20 条关键事件，不收录传闻与未证实爆料。
2. **精确、具体**：日期精确到日；摘要有硬信息（版本、参数、金额、估值、上下文长度、基准分数）。
3. **一手资料优先**：官方博客、论文、政府公告、监管/交易所文件、代码仓库；媒体仅作补充。
4. **国内外均衡**：中国与美国、欧洲及其他地区按同一标准收录。
