import { parse } from 'yaml';
import type { Source } from './schema';

const modules = import.meta.glob<string>('../data/math.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const raw = Object.values(modules)[0] ?? '';

export const MATH_TYPES = [
  'discovery',
  'formalization',
  'competition',
  'benchmark',
  'system',
  'ecosystem',
] as const;
export type MathType = (typeof MATH_TYPES)[number];

export const MATH_MODES = ['autonomous', 'collaborative', 'assisted', 'tool'] as const;
export type MathMode = (typeof MATH_MODES)[number];

export const MATH_VERIFICATIONS = [
  'journal',
  'lean',
  'graded',
  'expert',
  'computer',
  'preprint',
  'announcement',
] as const;
export type MathVerification = (typeof MATH_VERIFICATIONS)[number];

export interface MathEntry {
  id: string;
  date: string;
  type: MathType;
  mode: MathMode;
  importance: number;
  verification: MathVerification;
  title: { zh: string; en: string };
  summary: { zh: string; en: string };
  org: string;
  models?: string[];
  sources: Source[];
  event?: string;
}

const parsed = parse(raw);
if (!Array.isArray(parsed)) throw new Error('Invalid YAML in src/data/math.yaml: expected a list');

export const mathEntries: MathEntry[] = (parsed as MathEntry[]).sort(
  (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)
);

export function groupMathByYearDesc(entries: MathEntry[]): Array<{ year: string; entries: MathEntry[] }> {
  const years = new Map<string, MathEntry[]>();
  for (const entry of entries) {
    const year = entry.date.slice(0, 4);
    if (!years.has(year)) years.set(year, []);
    years.get(year)!.push(entry);
  }
  return [...years.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, list]) => ({
      year,
      entries: [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)),
    }));
}
