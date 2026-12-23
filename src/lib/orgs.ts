import { events } from './events';
import { lineageFamilies, type LineageFamily } from './lineage';
import type { TimelineEvent } from './schema';

interface OrgGroup {
  name: string;
  aliases: string[];
}

// Editorial grouping for a handful of organisations whose events use several
// team / subsidiary names. Everything else keeps its canonical name as-is.
const ORG_GROUPS: OrgGroup[] = [
  {
    name: 'Google DeepMind',
    aliases: ['Google DeepMind', 'Google', 'DeepMind', 'Google Research', 'Google Brain'],
  },
  {
    name: 'Alibaba',
    aliases: ['Alibaba', 'Alibaba Cloud', 'Qwen Team'],
  },
  {
    name: 'Tencent',
    aliases: ['Tencent', 'Tencent Cloud'],
  },
  {
    name: 'ByteDance',
    aliases: ['ByteDance', 'Volcengine'],
  },
  {
    name: 'U.S. Department of Commerce',
    aliases: ['U.S. Department of Commerce', 'BIS'],
  },
  {
    name: 'CAC',
    aliases: ['CAC', 'Cyberspace Administration of China'],
  },
];

const CANONICAL_BY_ALIAS = new Map<string, string>();
for (const group of ORG_GROUPS) {
  for (const alias of group.aliases) CANONICAL_BY_ALIAS.set(alias.trim(), group.name);
}

export function splitOrgTokens(org: string): string[] {
  return (org || '')
    .split(/,\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function canonicalOrgName(token: string): string {
  return CANONICAL_BY_ALIAS.get(token.trim()) || token.trim();
}

export function canonicalOrgsForEvent(event: TimelineEvent): string[] {
  return [...new Set(splitOrgTokens(event.org).map(canonicalOrgName).filter(Boolean))];
}

export function slugifyOrg(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\bU\.S\./gi, 'US')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface OrgProfile {
  name: string;
  slug: string;
  aliases: string[];
  events: TimelineEvent[];
  families: LineageFamily[];
  firstDate: string;
  lastDate: string;
}

function buildProfiles(): OrgProfile[] {
  const eventMap = new Map<string, TimelineEvent[]>();
  const aliasMap = new Map<string, Set<string>>();

  for (const event of events) {
    for (const canonical of canonicalOrgsForEvent(event)) {
      if (!eventMap.has(canonical)) eventMap.set(canonical, []);
      eventMap.get(canonical)!.push(event);
      for (const token of splitOrgTokens(event.org)) {
        if (canonicalOrgName(token) !== canonical) continue;
        if (!aliasMap.has(canonical)) aliasMap.set(canonical, new Set());
        aliasMap.get(canonical)!.add(token);
      }
    }
  }

  const familyMap = new Map<string, LineageFamily[]>();
  for (const family of lineageFamilies) {
    const canonical = canonicalOrgName(family.org);
    if (!familyMap.has(canonical)) familyMap.set(canonical, []);
    familyMap.get(canonical)!.push(family);
  }

  const usedSlugs = new Set<string>();
  const profiles: OrgProfile[] = [];
  for (const [name, list] of eventMap) {
    const families = familyMap.get(name) || [];
    if (list.length < 3 && families.length === 0) continue;
    const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
    let slug = slugifyOrg(name) || 'org';
    let suffix = 2;
    while (usedSlugs.has(slug)) slug = `${slugifyOrg(name) || 'org'}-${suffix++}`;
    usedSlugs.add(slug);
    const aliases = [...(aliasMap.get(name) || new Set([name]))]
      .filter((a) => a !== name)
      .sort((a, b) => a.localeCompare(b));
    profiles.push({
      name,
      slug,
      aliases,
      events: sorted,
      families: families.sort((a, b) => a.id.localeCompare(b.id)),
      firstDate: sorted[0]?.date || '',
      lastDate: sorted[sorted.length - 1]?.date || '',
    });
  }

  profiles.sort((a, b) => b.events.length - a.events.length || a.name.localeCompare(b.name));
  return profiles;
}

export const orgProfiles: OrgProfile[] = buildProfiles();

export const orgProfileBySlug = new Map(orgProfiles.map((p) => [p.slug, p]));
export const orgProfileByName = new Map(orgProfiles.map((p) => [p.name, p]));
