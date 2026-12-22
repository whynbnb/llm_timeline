import { parse } from 'yaml';
import type { Locale } from './types';

export interface LineageNode {
  eventId: string;
  label: string;
}

export interface LineageFamily {
  id: string;
  name: { zh: string; en: string };
  org: string;
  nodes: LineageNode[];
}

export interface LineageLink {
  id: string;
  label: string;
}

export interface LineageRelation {
  familyId: string;
  familyName: string;
  current: LineageLink;
  previous: LineageLink | null;
  next: LineageLink | null;
  index: number;
  total: number;
}

const modules = import.meta.glob<string>('../data/lineage.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function loadLineage(): LineageFamily[] {
  const raw = Object.values(modules)[0];
  if (!raw) return [];
  const parsed = parse(raw) as Array<{
    id: string;
    name: { zh: string; en: string };
    org: string;
    nodes: Array<{ event?: string; eventId?: string; label: string }>;
  }>;
  if (!Array.isArray(parsed)) return [];
  return parsed.map((f) => ({
    id: f.id,
    name: f.name,
    org: f.org,
    nodes: (f.nodes ?? []).map((n) => ({
      eventId: n.event ?? n.eventId ?? '',
      label: n.label,
    })),
  }));
}

export const lineageFamilies: LineageFamily[] = loadLineage();

export function getEventLineage(eventId: string, locale: Locale): LineageRelation[] {
  const relations: LineageRelation[] = [];
  for (const family of lineageFamilies) {
    const index = family.nodes.findIndex((n) => n.eventId === eventId);
    if (index === -1) continue;
    const node = family.nodes[index];
    const prev = index > 0 ? family.nodes[index - 1] : null;
    const next = index < family.nodes.length - 1 ? family.nodes[index + 1] : null;
    relations.push({
      familyId: family.id,
      familyName: family.name[locale] || family.name.en || family.name.zh || family.id,
      current: { id: node.eventId, label: node.label },
      previous: prev ? { id: prev.eventId, label: prev.label } : null,
      next: next ? { id: next.eventId, label: next.label } : null,
      index,
      total: family.nodes.length,
    });
  }
  return relations;
}
