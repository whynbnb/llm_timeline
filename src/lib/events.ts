import { parse } from 'yaml';
import type { TimelineEvent } from './schema';

const modules = import.meta.glob<string>('../data/events/*.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function loadEvents(): TimelineEvent[] {
  const all: TimelineEvent[] = [];
  for (const [path, raw] of Object.entries(modules)) {
    const parsed = parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error(`Invalid YAML in ${path}: expected a list of events`);
    }
    for (const e of parsed as TimelineEvent[]) all.push(e);
  }
  const seen = new Set<string>();
  for (const e of all) {
    if (seen.has(e.id)) throw new Error(`Duplicate event id: ${e.id}`);
    seen.add(e.id);
  }
  // ascending by date; stable by id for same-day events
  all.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  return all;
}

export const events = loadEvents();

export interface YearGroup {
  year: string;
  months: Array<{
    month: string;
    events: TimelineEvent[];
  }>;
}

export function groupByYearMonth(list: TimelineEvent[]): YearGroup[] {
  const years = new Map<string, Map<string, TimelineEvent[]>>();
  for (const e of list) {
    const year = e.date.slice(0, 4);
    const month = e.date.slice(5, 7);
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(e);
  }
  return [...years.entries()].map(([year, months]) => ({
    year,
    months: [...months.entries()].map(([month, evs]) => ({ month, events: evs })),
  }));
}

export function computeStats(list: TimelineEvent[]) {
  const byCategory: Record<string, number> = {};
  const byRegion: Record<string, number> = {};
  let sources = 0;
  let primarySources = 0;
  const sourceHealth = { ok: 0, blocked: 0, dead: 0, verified: 0, archived: 0 };
  for (const e of list) {
    byCategory[e.category] = (byCategory[e.category] ?? 0) + 1;
    byRegion[e.region] = (byRegion[e.region] ?? 0) + 1;
    for (const s of e.sources) {
      sources++;
      if (s.type !== 'news') primarySources++;
      if (s.status === 'ok') sourceHealth.ok++;
      else if (s.status === 'blocked') sourceHealth.blocked++;
      else if (s.status === 'dead') sourceHealth.dead++;
      if (s.verified) sourceHealth.verified++;
      if (s.archive) sourceHealth.archived++;
    }
  }
  const firstDate = list[0]?.date ?? '';
  const lastDate = list[list.length - 1]?.date ?? '';
  return {
    total: list.length,
    sources,
    primarySources,
    primaryShare: sources ? Math.round((primarySources / sources) * 100) : 0,
    firstDate,
    lastDate,
    byCategory,
    byRegion,
    sourceHealth,
    years: [...new Set(list.map((e) => e.date.slice(0, 4)))],
  };
}
