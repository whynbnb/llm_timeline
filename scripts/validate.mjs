#!/usr/bin/env node
/**
 * Validate src/data/events/*.yaml against docs/SCHEMA.md.
 * Usage: node scripts/validate.mjs [--quiet]
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'src/data/events');
const quiet = process.argv.includes('--quiet');

const CATEGORIES = new Set(['model', 'opensource', 'research', 'compute', 'policy', 'business']);
const REGIONS = new Set(['cn', 'us', 'ca', 'eu', 'uk', 'jp', 'kr', 'in', 'global']);
const SOURCE_TYPES = new Set(['official', 'paper', 'gov', 'filing', 'repo', 'news']);
const ID_RE = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const errors = [];
const warnings = [];
const seenIds = new Map();
const seenZhTitles = new Map();
let total = 0;
const catCount = {};
const regionCount = {};

function err(file, id, msg) {
  errors.push(`${file}${id ? ` [${id}]` : ''}: ${msg}`);
}
function warn(file, id, msg) {
  warnings.push(`${file}${id ? ` [${id}]` : ''}: ${msg}`);
}

function isValidDate(s) {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

const files = readdirSync(dataDir)
  .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'))
  .sort();

if (files.length === 0) {
  errors.push('src/data/events: no YAML files found');
}

for (const file of files) {
  let list;
  try {
    list = parse(readFileSync(join(dataDir, file), 'utf8'));
  } catch (e) {
    err(file, '', `YAML parse error: ${e.message}`);
    continue;
  }
  if (!Array.isArray(list)) {
    err(file, '', 'top-level YAML must be a list of events');
    continue;
  }
  let prevDate = '';
  list.forEach((e, i) => {
    total++;
    const label = `${file}#${i + 1}${e && e.id ? ` (${e.id})` : ''}`;
    const id = e && e.id;
    if (!e || typeof e !== 'object') {
      errors.push(`${label}: event must be an object`);
      return;
    }
    // id
    if (typeof id !== 'string' || !ID_RE.test(id)) {
      err(file, id, 'id must match YYYY-MM-DD-slug (lowercase letters, digits, hyphens)');
    } else {
      if (seenIds.has(id)) errors.push(`${label}: duplicate id (also in ${seenIds.get(id)})`);
      seenIds.set(id, file);
    }
    // date
    if (typeof e.date !== 'string' || !isValidDate(e.date)) {
      err(file, id, 'date must be a valid "YYYY-MM-DD" string');
    } else {
      if (typeof id === 'string' && !id.startsWith(e.date)) {
        warn(file, id, `id prefix does not match date ${e.date}`);
      }
      if (prevDate && e.date < prevDate) {
        warn(file, id, `not sorted ascending by date (${e.date} after ${prevDate})`);
      }
      prevDate = e.date;
      const year = Number(e.date.slice(0, 4));
      const fileYear = file.replace(/\.ya?ml$/, '');
      if (/^\d{4}$/.test(fileYear) && Number(fileYear) !== year) {
        err(file, id, `date year ${year} does not match file ${file}`);
      }
    }
    // category
    if (!CATEGORIES.has(e.category)) {
      err(file, id, `invalid category "${e.category}"`);
    } else {
      catCount[e.category] = (catCount[e.category] ?? 0) + 1;
    }
    // importance
    if (!Number.isInteger(e.importance) || e.importance < 3 || e.importance > 5) {
      err(file, id, 'importance must be an integer 3, 4 or 5');
    }
    // region
    if (!REGIONS.has(e.region)) {
      err(file, id, `invalid region "${e.region}"`);
    } else {
      regionCount[e.region] = (regionCount[e.region] ?? 0) + 1;
    }
    // org
    if (typeof e.org !== 'string' || !e.org.trim()) {
      err(file, id, 'org is required');
    }
    // tags
    if (!Array.isArray(e.tags) || e.tags.length < 1 || e.tags.length > 4) {
      err(file, id, 'tags must be an array of 1–4 strings');
    } else if (e.tags.some((t) => typeof t !== 'string' || !t.trim())) {
      err(file, id, 'tags must be non-empty strings');
    }
    // title / summary
    for (const key of ['title', 'summary']) {
      const v = e[key];
      if (!v || typeof v !== 'object') {
        err(file, id, `${key} must have zh/en fields`);
        continue;
      }
      for (const lang of ['zh', 'en']) {
        if (typeof v[lang] !== 'string' || v[lang].trim().length < (key === 'title' ? 4 : 10)) {
          err(file, id, `${key}.${lang} is missing or too short`);
        }
      }
      if (key === 'title' && typeof v.zh === 'string') {
        const titleLength = [...v.zh].length;
        if (titleLength > 40) {
          err(file, id, `title.zh must be 40 characters or fewer (got ${titleLength})`);
        }
        if (seenZhTitles.has(v.zh)) {
          warn(file, id, `duplicate title.zh (also used by ${seenZhTitles.get(v.zh)})`);
        } else {
          seenZhTitles.set(v.zh, id || `${file}#${i + 1}`);
        }
      }
      if (key === 'summary' && typeof v.zh === 'string' && !/\d/.test(v.zh)) {
        warn(file, id, 'summary.zh has no numeric detail (add parameters, amounts, dates or benchmark scores where possible)');
      }
    }
    // sources
    if (!Array.isArray(e.sources) || e.sources.length === 0) {
      err(file, id, 'sources must contain at least one source');
    } else {
      e.sources.forEach((s, si) => {
        if (!s || typeof s !== 'object') {
          err(file, id, `sources[${si}] must be an object`);
          return;
        }
        if (!SOURCE_TYPES.has(s.type)) {
          err(file, id, `sources[${si}].type invalid ("${s.type}")`);
        }
        if (typeof s.title !== 'string' || !s.title.trim()) {
          err(file, id, `sources[${si}].title is required`);
        }
        if (typeof s.url !== 'string' || !/^https?:\/\/\S+$/.test(s.url)) {
          err(file, id, `sources[${si}].url must be an http(s) URL`);
        }
      });
      if (e.sources.every((s) => s && s.type === 'news')) {
        warn(file, id, 'only media (news) sources — try to add a primary source');
      }
    }
  });
}

if (!quiet) {
  console.log(`\nValidated ${total} events in ${files.length} files.`);
  console.log('By category:', catCount);
  console.log('By region:', regionCount);
  if (warnings.length) {
    console.log(`\n${warnings.length} warning(s):`);
    for (const w of warnings) console.log('  ⚠ ' + w);
  }
}

if (errors.length) {
  console.error(`\n✗ ${errors.length} error(s):`);
  for (const e of errors) console.error('  ✗ ' + e);
  process.exit(1);
}

console.log(`\n✓ Schema validation passed (${total} events).`);
