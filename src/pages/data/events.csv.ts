import type { APIRoute } from 'astro';
import { events } from '../../lib/events';
import { buildCsv } from '../../lib/export';

export const GET: APIRoute = () => {
  return new Response(buildCsv(events), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="ai-timeline-events.csv"',
    },
  });
};
