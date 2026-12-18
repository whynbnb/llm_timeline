# LLM Timeline

English | [中文](README.zh-CN.md)

A bilingual (English / Chinese) archive of key AI events from 1986 to today: a **structured YAML dataset + Astro static site**, built into plain static HTML that also works offline.

**Live site:** https://whynbnb.github.io/llm_timeline/

| | Timeline & Cards | Zoomable Time Axis |
| --- | --- | --- |
| 中文 | [/](https://whynbnb.github.io/llm_timeline/) | [/axis/](https://whynbnb.github.io/llm_timeline/axis/) |
| English | [/en/](https://whynbnb.github.io/llm_timeline/en/) | [/en/axis/](https://whynbnb.github.io/llm_timeline/en/axis/) |

## Dataset

**792 events · 1,594 source links · 89% primary sources** (as of 2026-12-18)

- **Years:** 2023 (97) · 2024 (147) · 2025 (196) · 2026 (277) · historical foundations 1986–2022 (72)
- **Categories:** `model` 337 · `research` 116 · `opensource` 156 · `business` 78 · `policy` 63 · `compute` 42
- **Regions:** US 455 · China 270 · UK 33 · EU 21 · Global 7 · Canada 5 · Korea 1
- **Sources:** official blogs/announcements 862 · papers 203 · media 175 · repos 243 · government 74 · filings 37
- **Deep coverage:** Google / DeepMind, OpenAI, Anthropic, Meta, DeepSeek, xAI (Grok), Moonshot AI (Kimi), MiniMax, Zhipu AI (GLM), Xiaomi (MiMo), Alibaba / Qwen, Tencent (Hunyuan / Hy), Baidu (ERNIE), plus video & image generation (Sora, Veo, Midjourney, FLUX, Runway, Seedance, Seedream, Kling, Wan, Vidu) — every model release and key event from 2023–2026
- **Historical foundations (1986–2022, 72 entries):** backpropagation, LSTM, LeNet, CUDA and general-purpose GPU computing, ImageNet, AlexNet, ResNet, Transformer (Attention Is All You Need), BERT, GPT-1/2/3, Chinchilla, InstructGPT, ChatGPT, Stable Diffusion and more — 57 of their sources are papers

Data principles:

1. **Significant only** — no rumours or unconfirmed leaks.
2. **Precise** — exact dates; hard facts in summaries (versions, parameters, amounts, valuations, context lengths, benchmark scores).
3. **Primary sources first** — official blogs, papers, government/regulatory or exchange filings, code repos; media only as a supplement.
4. **Balanced** — China, the US, Europe and the rest of the world judged by the same bar.

Full field reference: [`docs/SCHEMA.md`](docs/SCHEMA.md).

## Features

- **Timeline & Card views** (`/`, `/en/`): year/month grouping (1986–2026), milestone cards spanning two columns, detail modal with all sources, full-text search, multi-select filters (category, region, year, importance), quick-pick topic and company chips, clickable `#tags`, dark/light theme.
- **Zoomable Time Axis** (`/axis/`, `/en/axis/`): Canvas-rendered 792-point timeline opening on the most recent decade (2017–2026), with smooth zoom/pan, adaptive ticks (5-year → hour), minimap, hover tooltips, detail panel, **lanes / mixed** dot layouts, compact filter bar, and ascending 1986 → 2026 jump buttons; **Fit all** shows the full 1986–2026 span.
- **As-of time point:** both the timeline and the time axis let you set a cut-off date; events and event dots after it are hidden, the axis draws a boundary line and refocuses, and counts update with the filters. The setting is remembered across pages and languages (or open a snapshot with `?asof=YYYY-MM-DD`).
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
