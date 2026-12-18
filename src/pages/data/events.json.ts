import type { APIRoute } from 'astro';
import { events } from '../../lib/events';
import { SITE_URL } from '../../lib/export';

export const GET: APIRoute = () => {
  const payload = {
    site: SITE_URL,
    generatedAt: new Date().toISOString(),
    count: events.length,
    locales: ['zh', 'en'],
    events,
  };
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'inline; filename="ai-timeline-events.json"',
    },
  });
};
