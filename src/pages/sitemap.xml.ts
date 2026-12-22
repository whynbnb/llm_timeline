import type { APIRoute } from 'astro';
import { events } from '../lib/events';
import { SITE_ROOT } from '../lib/export';

export const GET: APIRoute = () => {
  const lastmod = [...events].sort((a, b) => b.date.localeCompare(a.date))[0]?.date ?? '';
  const urls = [
    { loc: SITE_ROOT, priority: '1.0' },
    { loc: `${SITE_ROOT}axis/`, priority: '0.9' },
    { loc: `${SITE_ROOT}lineage/`, priority: '0.8' },
    { loc: `${SITE_ROOT}en/`, priority: '0.8' },
    { loc: `${SITE_ROOT}en/axis/`, priority: '0.8' },
    { loc: `${SITE_ROOT}en/lineage/`, priority: '0.7' },
  ];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) =>
      [
        '  <url>',
        `    <loc>${u.loc}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
        `    <priority>${u.priority}</priority>`,
        '  </url>',
      ].join('\n')
    ),
    '</urlset>',
    '',
  ].join('\n');
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
