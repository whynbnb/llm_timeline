import type { TimelineEvent } from './schema';
import type { Locale } from './types';

export const SITE_URL = 'https://whynbnb.github.io/llm_timeline';
export const SITE_ROOT = `${SITE_URL}/`;

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function rfc822(date: string) {
  return new Date(`${date}T00:00:00Z`).toUTCString();
}

export function buildRss(events: TimelineEvent[], locale: Locale, limit = 100) {
  const t = locale === 'zh'
    ? { title: 'AI 时间线', description: '1986 年以来全球与中国 AI 关键事件双语档案', lang: 'zh-CN', path: '' }
    : { title: 'AI Timeline', description: 'A bilingual record of key AI events since 1986', lang: 'en', path: 'en/' };
  const feedUrl = `${SITE_ROOT}${t.path}feed.xml`;
  const list = [...events].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, limit);

  const items = list.map((e) => {
    const link = `${SITE_ROOT}${t.path}#event-${encodeURIComponent(e.id)}`;
    const title = e.title[locale];
    const summary = e.summary[locale];
    return [
      '    <item>',
      `      <title>${escapeXml(title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="false">${escapeXml(e.id)}</guid>`,
      `      <pubDate>${rfc822(e.date)}</pubDate>`,
      `      <category>${escapeXml(e.category)}</category>`,
      `      <description>${escapeXml(summary)}</description>`,
      '    </item>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(t.title)}</title>`,
    `    <link>${SITE_ROOT}${t.path}</link>`,
    `    <description>${escapeXml(t.description)}</description>`,
    `    <language>${t.lang}</language>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

function csvCell(value: string | number) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildCsv(events: TimelineEvent[]) {
  const header = [
    'id',
    'date',
    'category',
    'importance',
    'region',
    'org',
    'tags',
    'title_zh',
    'title_en',
    'summary_zh',
    'summary_en',
    'source_count',
    'sources',
    'details_json',
  ];
  const rows = events.map((e) => {
    const sources = e.sources.map((s) => `${s.type}|${s.title}|${s.url}`).join(' ; ');
    return [
      e.id,
      e.date,
      e.category,
      e.importance,
      e.region,
      e.org,
      e.tags.join(','),
      e.title.zh,
      e.title.en,
      e.summary.zh,
      e.summary.en,
      e.sources.length,
      sources,
      e.details ? JSON.stringify(e.details) : '',
    ].map(csvCell).join(',');
  });
  return `\uFEFF${header.join(',')}\n${rows.join('\n')}\n`;
}
