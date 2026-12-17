# LLM Timeline

English | [中文](README.zh-CN.md)

A bilingual (English / Chinese) archive of key AI events from 2023 to today: a **structured YAML dataset + Astro static site** rendered as a polished, fully offline-capable static HTML site.

**Live site:** https://whynbnb.github.io/llm_timeline/

| | Timeline & Cards | Zoomable Time Axis |
| --- | --- | --- |
| 中文 | [/](https://whynbnb.github.io/llm_timeline/) | [/axis/](https://whynbnb.github.io/llm_timeline/axis/) |
| English | [/en/](https://whynbnb.github.io/llm_timeline/en/) | [/en/axis/](https://whynbnb.github.io/llm_timeline/en/axis/) |

## Dataset

**600 events · 1,208 source links · 87% primary sources** (as of 2026-12-17)

- **Years:** 2023 (93) · 2024 (138) · 2025 (154) · 2026 (215)
- **Categories:** `model` 289 · `opensource` 96 · `business` 62 · `policy` 61 · `research` 57 · `compute` 35
- **Regions:** US 396 · China 161 · UK 23 · EU 16 · Global 3 · Korea 1
- **Sources:** official blogs/announcements 691 · repos 146 · papers 121 · government 71 · filings 25 · media 154
- **Deep coverage:** Google / DeepMind, OpenAI, Anthropic, Meta, DeepSeek, xAI (Grok) — every model release and key event from 2023–2026

Data principles:

1. **Significant only** — no rumours or unconfirmed leaks.
2. **Precise** — exact dates; hard facts in summaries (versions, parameters, amounts, valuations, context lengths, benchmark scores).
3. **Primary sources first** — official blogs, papers, government/regulatory or exchange filings, code repos; media only as a supplement.
4. **Balanced** — China, the US, Europe and the rest of the world judged by the same bar.

Full field reference: [`docs/SCHEMA.md`](docs/SCHEMA.md).

## Features

- **Timeline & Card views** (`/`, `/en/`): year/month grouping, milestone cards spanning two columns, detail modal with all sources, full-text search, multi-select filters (category, region, year, importance), quick-pick company chips, clickable `#tags`, dark/light theme.
- **Zoomable Time Axis** (`/axis/`, `/en/axis/`): Canvas-rendered 600-point timeline with smooth zoom/pan, adaptive ticks (year → hour), minimap, hover tooltips, detail panel, **lanes / mixed** dot layouts, compact filter bar, and ascending 2023 → 2026 jump buttons.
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

1. Insert the event in date order into `src/data/events/<year>.yaml` following [`docs/SCHEMA.md`](docs/SCHEMA.md).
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
│   ├── data/events/2023–2026.yaml      # dataset
│   ├── layouts/BaseLayout.astro
│   ├── lib/                            # schema / i18n / data loading
│   ├── pages/                          # /, /en/, /axis/, /en/axis/
│   └── styles/global.css
└── dist/                          # build output (generated)
```
