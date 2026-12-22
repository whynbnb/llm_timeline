import { parse } from 'yaml';
import type { Locale } from './types';

export interface LineageNode {
  eventId: string;
  label: string;
}

export interface LineageTrack {
  id: string;
  name: { zh: string; en: string };
  note?: { zh: string; en: string };
  nodes: LineageNode[];
}

export interface LineageFamily {
  id: string;
  name: { zh: string; en: string };
  org: string;
  summary?: { zh: string; en: string };
  tracks: LineageTrack[];
}

export interface LineageLink {
  id: string;
  label: string;
}

export interface LineageRelation {
  familyId: string;
  familyName: string;
  trackId: string;
  trackName: string;
  current: LineageLink;
  previous: LineageLink | null;
  next: LineageLink | null;
  index: number;
  total: number;
}

interface RawLocalized {
  zh?: string;
  en?: string;
}

interface RawNode {
  event?: string;
  eventId?: string;
  label?: string;
}

interface RawTrack {
  id?: string;
  name?: RawLocalized;
  note?: RawLocalized;
  nodes?: RawNode[];
}

interface RawFamily {
  id?: string;
  name?: RawLocalized;
  org?: string;
  summary?: RawLocalized;
  tracks?: RawTrack[];
  // Legacy flat format kept for backwards compatibility.
  nodes?: RawNode[];
}

const modules = import.meta.glob<string>('../data/lineage.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function localized(value: RawLocalized | undefined, fallback = ''): { zh: string; en: string } {
  return {
    zh: (value && value.zh) || fallback,
    en: (value && value.en) || (value && value.zh) || fallback,
  };
}

function toNodes(nodes: RawNode[] | undefined): LineageNode[] {
  return (nodes ?? []).map((n) => ({
    eventId: n.event ?? n.eventId ?? '',
    label: n.label ?? '',
  }));
}

function loadLineage(): LineageFamily[] {
  const raw = Object.values(modules)[0];
  if (!raw) return [];
  const parsed = parse(raw) as RawFamily[];
  if (!Array.isArray(parsed)) return [];
  return parsed.map((f) => {
    const tracks: LineageTrack[] = Array.isArray(f.tracks)
      ? f.tracks.map((tr, index) => ({
          id: tr.id || `track-${index + 1}`,
          name: localized(tr.name, tr.id || `Track ${index + 1}`),
          note: tr.note ? localized(tr.note) : undefined,
          nodes: toNodes(tr.nodes),
        }))
      : [
          {
            id: 'main',
            name: localized(undefined, 'Main'),
            nodes: toNodes(f.nodes),
          },
        ];
    return {
      id: f.id || '',
      name: localized(f.name, f.id || ''),
      org: f.org || '',
      summary: f.summary ? localized(f.summary) : undefined,
      tracks: tracks.filter((t) => t.nodes.length > 0),
    };
  });
}

export const lineageFamilies: LineageFamily[] = loadLineage();

export function getLineageFamilyNodeCount(family: LineageFamily): number {
  return family.tracks.reduce((n, t) => n + t.nodes.length, 0);
}

export function getEventLineage(eventId: string, locale: Locale): LineageRelation[] {
  const relations: LineageRelation[] = [];
  for (const family of lineageFamilies) {
    for (const track of family.tracks) {
      const index = track.nodes.findIndex((n) => n.eventId === eventId);
      if (index === -1) continue;
      const node = track.nodes[index];
      const prev = index > 0 ? track.nodes[index - 1] : null;
      const next = index < track.nodes.length - 1 ? track.nodes[index + 1] : null;
      relations.push({
        familyId: family.id,
        familyName: family.name[locale] || family.name.en || family.name.zh || family.id,
        trackId: track.id,
        trackName: track.name[locale] || track.name.en || track.name.zh || track.id,
        current: { id: node.eventId, label: node.label },
        previous: prev ? { id: prev.eventId, label: prev.label } : null,
        next: next ? { id: next.eventId, label: next.label } : null,
        index,
        total: track.nodes.length,
      });
    }
  }
  return relations;
}
