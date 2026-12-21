# LLM Timeline

English | [中文](README.zh-CN.md)

A bilingual (English / Chinese) archive of key AI events from 1986 to today: a **structured YAML dataset + Astro static site**, built into plain static HTML that also works offline.

**Live site:** https://whynbnb.github.io/llm_timeline/

| | Timeline & Cards | Zoomable Time Axis |
| --- | --- | --- |
| 中文 | [/](https://whynbnb.github.io/llm_timeline/) | [/axis/](https://whynbnb.github.io/llm_timeline/axis/) |
| English | [/en/](https://whynbnb.github.io/llm_timeline/en/) | [/en/axis/](https://whynbnb.github.io/llm_timeline/en/axis/) |

## Dataset

**923 events · 1,896 source links · 86% primary sources** (as of 2026-12-21)

- **Years:** 2023 (104) · 2024 (162) · 2025 (241) · 2026 (331) · historical foundations 1986–2022 (85)
- **Categories:** `model` 396 · `research` 124 · `opensource` 185 · `business` 107 · `policy` 69 · `compute` 42
- **Regions:** US 527 · China 315 · UK 37 · EU 23 · Global 10 · Canada 8 · Japan 1 · India 1 · Korea 1
- **Sources:** official blogs/announcements 1,025 · papers 209 · repos 278 · media 269 · government 78 · filings 37
- **Deep coverage:** Google / DeepMind, OpenAI, Anthropic, Meta, DeepSeek, xAI (Grok), Moonshot AI (Kimi), MiniMax, Zhipu AI (GLM), Xiaomi (MiMo), Alibaba / Qwen, Tencent (Hunyuan / Hy), Baidu (ERNIE), plus Cohere, Perplexity, Thinking Machines Lab, Sakana AI, Sarvam AI, Scale AI and video & image generation (Sora, Veo, Midjourney, FLUX, Runway, Seedance, Seedream, Kling, Wan, Vidu) — every model release and key event from 2023–2026
- **Coding agents & IDEs:** official milestones from OpenAI, Anthropic, Google, GitHub, AWS, JetBrains and Replit (Operator, deep research, ChatGPT agent, Agents SDK, MCP, Claude Code / web / agent teams, Codex CLI, Symphony, GitHub Copilot CLI / coding agent / Agent HQ, Cursor 2.0 / 3 / CLI, Kiro, Junie, Replit Agent 3, Antigravity 2.0 / CLI, A2A) alongside widely used third-party tools — Aider, LangChain, AutoGPT, Cline, OpenHands, Goose, Devin 2.0, Windsurf, Warp, Roo Code, Kilo Code, Continue, Conductor, Dify, Coze, OpenCode, Orca, T3 Code, Pi, Amp, Crush, Mistral Vibe, Herdr, Trae 2.0 / SOLO, Qoder, Kimi CLI / Kimi Code, Factory Droid — plus the ACP protocol/registry, coding-agent security incidents (Claude Code npm source leak, Cline CLI and Tensorlake npm attacks) and chat clients including ChatGPT/Claude desktop apps, Open WebUI, LobeChat, Cherry Studio and Chatbox
- **Personal & office agents:** Tencent WorkBuddy (launch, global expansion, Enterprise, Buddy One / 9B tasks), QClaw (public beta and shutdown), Marvis (OS-level assistant and four AI butlers), Alibaba QoderWork, QwenWork 2.0 and Qwen Personal Agent, ByteDance Doubao Work (launch, 8M DAU / RMB 2B ARR, 12M DAU / RMB 6.5B Feishu ARR), Baidu Dumate, Zhipu AutoGLM 1.0 / 2.0 / open source, Kimi OK Computer and Kimi Work, plus Coze Space and OpenClaw's move to a foundation with Peter Steinberger joining OpenAI
- **Phone & OS-level agents:** Doubao Phone Assistant on Nubia M153 and NaviX Ultra (technical preview, WeChat and bank risk controls, consumer launch and SAEP, 155-app GUI-automation refusal list, and the December 2026 system-agent shutdown), WeChat A2A integration with phone makers, Huawei HarmonyOS 7 / Xiaoyi, Honor MagicOS 11 Agent Harness, StepFun STEPX Neo, and MIIT's rules for agent terminal devices and app consent
- **Historical foundations (1986–2022, 85 entries):** backpropagation, LSTM, LeNet, CUDA and general-purpose GPU computing, ImageNet, AlexNet, ResNet, Transformer (Attention Is All You Need), BERT, GPT-1/2/3, Chinchilla, InstructGPT, ChatGPT, Stable Diffusion, LangChain and more — 66 of their sources are papers

Data principles:

1. **Significant only** — no rumours or unconfirmed leaks.
2. **Precise** — exact dates; hard facts in summaries (versions, parameters, amounts, valuations, context lengths, benchmark scores).
3. **Primary sources first** — official blogs, papers, government/regulatory or exchange filings, code repos; media only as a supplement.
4. **Balanced** — China, the US, Europe and the rest of the world judged by the same bar.

Full field reference: [`docs/SCHEMA.md`](docs/SCHEMA.md).

## Features

- **Timeline & Card views** (`/`, `/en/`): year/month grouping (1986–2026), milestone cards spanning two columns, detail modal with all sources, full-text search across titles, companies, tags and source links (`/` or `⌘/Ctrl+K`), multi-select filters (category, region, year, importance, source type and “primary only”), quick-pick topic and company chips, clickable `#tags` and organization names, live statistics, dark/light theme.
- **Sharing & export:** `#event-<id>` deep links and copy-link in details; timeline search, filters, view and order sync to the URL; JSON/CSV export (`/data/events.json`, `/data/events.csv`) and Chinese/English RSS (`/feed.xml`, `/en/feed.xml`), plus favicon, Open Graph, sitemap and robots.txt.
- **Zoomable Time Axis** (`/axis/`, `/en/axis/`): Canvas-rendered 923-point timeline opening on the most recent decade (2017–2026), with smooth zoom/pan, adaptive ticks (5-year → hour), minimap, hover tooltips, deep-linkable detail panel with copy-link, **lanes / mixed** dot layouts, compact filter bar, and ascending 1986 → 2026 jump buttons; **Fit all** shows the full 1986–2026 span.
- **Global “Today”:** set what “today” is from the header and the whole site hides every event and dot after that date; the axis draws a boundary line and refocuses, and counts update with the filters. The setting is remembered across pages and languages (or open a snapshot with `?asof=YYYY-MM-DD`).
- **Offline ready:** double-click `dist/index.html` after building — CSS is inlined and all links are relative.

## Tech Stack

- [Astro](https://astro.build/) static build, no UI framework, a little vanilla JS for interactivity
- Hand-written CSS (dark/light themes, responsive, print styles), zero external fonts or requests
- `yaml` package + custom scripts for schema validation and link checking

## Quick Start

```bash
npm install
npm run dev            # local preview at http://localhost:4321
npm run build          # build static site into dist/
npm run validate       # schema check
npm run check-links    # source link reachability (optional --limit 20, --proxy <url>)
```

## Contributing

1. Insert the event in date order into `src/data/events/<year>.yaml` following [`docs/SCHEMA.md`](docs/SCHEMA.md); for historical papers prefer the original Nature / Science / NeurIPS / arXiv pages.
2. Open and verify a **primary source**; use `type: news` only when none exists.
3. Write precise facts: actor + action + version / parameters / amount / valuation / benchmark.
4. Run `npm run validate && npm run build`, then open a PR.

## Deployment

Pushes to `main` trigger [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which validates the data, builds the site and deploys `dist/` to GitHub Pages (source: **GitHub Actions** in repository Settings → Pages). The site URL is configured in `astro.config.mjs`.

## Project Structure

```
├── astro.config.mjs
├── docs/SCHEMA.md                 # data schema
├── scripts/
│   ├── validate.mjs               # schema validation
│   └── check-links.mjs            # source link checker
├── src/
│   ├── components/TimelinePage.astro   # timeline + card views
│   ├── components/AxisPage.astro       # zoomable time axis
│   ├── data/events/1986–2026.yaml      # dataset
│   ├── layouts/BaseLayout.astro
│   ├── lib/                            # schema / i18n / data loading
│   ├── pages/                          # /, /en/, /axis/, /en/axis/
│   └── styles/global.css
└── dist/                          # build output (generated)
```
