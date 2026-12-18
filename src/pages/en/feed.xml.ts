import type { APIRoute } from 'astro';
import { events } from '../../lib/events';
import { buildRss } from '../../lib/export';

export const GET: APIRoute = () => {
  return new Response(buildRss(events, 'en'), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
