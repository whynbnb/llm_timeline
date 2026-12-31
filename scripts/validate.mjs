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
const SOURCE_STATUSES = new Set(['ok', 'blocked', 'dead']);
const MODALITIES = new Set([
  'text', 'image', 'audio', 'speech', 'video', 'code',
  'protein-sequence', 'protein-structure', 'protein-function', 'music',
]);
const VERSION_STAGES = new Set(['preview', 'beta', 'ga', 'upgrade', 'successor']);
const BUSINESS_TYPES = new Set(['funding', 'acquisition', 'ipo', 'investment', 'valuation', 'deal', 'ppa', 'revenue']);
const CURRENCIES = new Set(['USD', 'CNY', 'HKD', 'EUR']);
const POLICY_STATUSES = new Set([
  'proposed', 'filed', 'adopted', 'enacted', 'in_force', 'guidelines', 'ruling', 'settlement', 'withdrawn', 'voluntary',
]);
const ID_RE = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const errors = [];
const warnings = [];
const seenIds = new Map();
const eventDates = new Map();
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
      if (typeof id === 'string') eventDates.set(id, e.date);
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
    if (!Number.isInteger(e.importance) || e.importance < 1 || e.importance > 10) {
      err(file, id, 'importance must be an integer between 1 and 10');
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
        if (s.verified !== undefined && (typeof s.verified !== 'string' || !isValidDate(s.verified))) {
          err(file, id, `sources[${si}].verified must be a valid YYYY-MM-DD date`);
        }
        if (s.archive !== undefined && (typeof s.archive !== 'string' || !/^https?:\/\/\S+$/.test(s.archive))) {
          err(file, id, `sources[${si}].archive must be an http(s) URL`);
        }
        if (s.status !== undefined && !SOURCE_STATUSES.has(s.status)) {
          err(file, id, `sources[${si}].status invalid ("${s.status}")`);
        }
      });
      if (e.sources.every((s) => s && s.type === 'news')) {
        warn(file, id, 'only media (news) sources — try to add a primary source');
      }
    }
    // optional structured details
    if (e.details !== undefined) {
      const d = e.details;
      if (!d || typeof d !== 'object' || Array.isArray(d)) {
        err(file, id, 'details must be an object');
      } else {
        const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
        const nonNeg = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
        if (d.model !== undefined) {
          const m = d.model;
          if (!m || typeof m !== 'object' || Array.isArray(m)) {
            err(file, id, 'details.model must be an object');
          } else {
            for (const k of ['totalParameters', 'activeParameters', 'license', 'inferenceCost', 'trainingCost', 'note']) {
              if (m[k] !== undefined && typeof m[k] !== 'string') err(file, id, `details.model.${k} must be a string`);
            }
            for (const k of Object.keys(m)) {
              if (!['totalParameters', 'activeParameters', 'contextWindow', 'modalities', 'license', 'openWeights', 'apiPrice', 'inferenceCost', 'trainingCost', 'version', 'note'].includes(k)) {
                err(file, id, `details.model.${k} is not a recognized key`);
              }
            }
            if (m.contextWindow !== undefined && (!Number.isInteger(m.contextWindow) || m.contextWindow <= 0)) {
              err(file, id, 'details.model.contextWindow must be a positive integer');
            }
            if (m.modalities !== undefined) {
              if (!Array.isArray(m.modalities) || m.modalities.length === 0 || m.modalities.some((x) => !MODALITIES.has(x))) {
                err(file, id, `details.model.modalities must be an array of: ${[...MODALITIES].join(', ')}`);
              }
            }
            if (m.openWeights !== undefined && typeof m.openWeights !== 'boolean') {
              err(file, id, 'details.model.openWeights must be a boolean');
            }
            if (m.apiPrice !== undefined) {
              const p = m.apiPrice;
              if (!p || typeof p !== 'object' || Array.isArray(p)) {
                err(file, id, 'details.model.apiPrice must be an object');
              } else {
                for (const k of ['input', 'output', 'cachedInput']) {
                  if (p[k] !== undefined && !nonNeg(p[k])) err(file, id, `details.model.apiPrice.${k} must be a non-negative number`);
                }
                for (const k of ['unit', 'note']) {
                  if (p[k] !== undefined && typeof p[k] !== 'string') err(file, id, `details.model.apiPrice.${k} must be a string`);
                }
                for (const k of Object.keys(p)) {
                  if (!['input', 'output', 'cachedInput', 'unit', 'note'].includes(k)) {
                    err(file, id, `details.model.apiPrice.${k} is not a recognized key`);
                  }
                }
              }
            }
            if (m.version !== undefined) {
              const v = m.version;
              if (!v || typeof v !== 'object' || Array.isArray(v)) {
                err(file, id, 'details.model.version must be an object');
              } else {
                if (v.stage !== undefined && !VERSION_STAGES.has(v.stage)) {
                  err(file, id, `details.model.version.stage must be one of: ${[...VERSION_STAGES].join(', ')}`);
                }
                for (const k of ['previous', 'successor', 'note']) {
                  if (v[k] !== undefined && typeof v[k] !== 'string') err(file, id, `details.model.version.${k} must be a string`);
                }
                for (const k of Object.keys(v)) {
                  if (!['stage', 'previous', 'successor', 'note'].includes(k)) {
                    err(file, id, `details.model.version.${k} is not a recognized key`);
                  }
                }
              }
            }
          }
        }
        if (d.benchmarks !== undefined) {
          if (!Array.isArray(d.benchmarks)) {
            err(file, id, 'details.benchmarks must be an array');
          } else {
            d.benchmarks.forEach((b, bi) => {
              if (!b || typeof b !== 'object' || !nonEmpty(b.name) || !nonEmpty(b.score)) {
                err(file, id, `details.benchmarks[${bi}] must have non-empty name and score strings`);
              } else if (b.setting !== undefined && typeof b.setting !== 'string') {
                err(file, id, `details.benchmarks[${bi}].setting must be a string`);
              }
            });
          }
        }
        if (d.business !== undefined) {
          const b = d.business;
          if (!b || typeof b !== 'object' || Array.isArray(b)) {
            err(file, id, 'details.business must be an object');
          } else {
            if (b.type !== undefined && !BUSINESS_TYPES.has(b.type)) {
              err(file, id, `details.business.type must be one of: ${[...BUSINESS_TYPES].join(', ')}`);
            }
            if (b.currency !== undefined && !CURRENCIES.has(b.currency)) {
              err(file, id, `details.business.currency must be one of: ${[...CURRENCIES].join(', ')}`);
            }
            for (const k of ['amount', 'amountUsd', 'preMoneyUsd', 'postMoneyUsd', 'valuationUsd']) {
              if (b[k] !== undefined && !nonNeg(b[k])) err(file, id, `details.business.${k} must be a non-negative number`);
            }
            if (b.stakePct !== undefined && (!nonNeg(b.stakePct) || b.stakePct > 100)) {
              err(file, id, 'details.business.stakePct must be a number between 0 and 100');
            }
            for (const k of ['round', 'counterparty', 'note']) {
              if (b[k] !== undefined && typeof b[k] !== 'string') err(file, id, `details.business.${k} must be a string`);
            }
            if (b.investors !== undefined && (!Array.isArray(b.investors) || b.investors.some((x) => !nonEmpty(x)))) {
              err(file, id, 'details.business.investors must be an array of non-empty strings');
            }
            for (const k of Object.keys(b)) {
              if (!['type', 'round', 'amount', 'currency', 'amountUsd', 'preMoneyUsd', 'postMoneyUsd', 'valuationUsd', 'stakePct', 'counterparty', 'investors', 'note'].includes(k)) {
                err(file, id, `details.business.${k} is not a recognized key`);
              }
            }
          }
        }
        if (d.policy !== undefined) {
          const p = d.policy;
          if (!p || typeof p !== 'object' || Array.isArray(p)) {
            err(file, id, 'details.policy must be an object');
          } else {
            for (const k of ['jurisdiction', 'note']) {
              if (p[k] !== undefined && typeof p[k] !== 'string') err(file, id, `details.policy.${k} must be a string`);
            }
            if (p.status !== undefined && !POLICY_STATUSES.has(p.status)) {
              err(file, id, `details.policy.status must be one of: ${[...POLICY_STATUSES].join(', ')}`);
            }
            if (p.effectiveDate !== undefined && (typeof p.effectiveDate !== 'string' || !isValidDate(p.effectiveDate))) {
              err(file, id, 'details.policy.effectiveDate must be a valid YYYY-MM-DD date');
            }
            for (const k of Object.keys(p)) {
              if (!['jurisdiction', 'status', 'effectiveDate', 'note'].includes(k)) {
                err(file, id, `details.policy.${k} is not a recognized key`);
              }
            }
          }
        }
        if (d.revisions !== undefined) {
          if (!Array.isArray(d.revisions)) {
            err(file, id, 'details.revisions must be an array');
          } else {
            d.revisions.forEach((r, ri) => {
              if (!r || typeof r !== 'object' || typeof r.date !== 'string' || !isValidDate(r.date) || typeof r.note !== 'string' || !r.note.trim()) {
                err(file, id, `details.revisions[${ri}] must have a valid date and non-empty note`);
              }
            });
          }
        }
        for (const k of Object.keys(d)) {
          if (!['model', 'benchmarks', 'business', 'policy', 'revisions'].includes(k)) {
            err(file, id, `details.${k} is not a recognized key`);
          }
        }
      }
    }
  });
}

// Validate event lineage relationships (src/data/lineage.yaml)
let lineageNodes = 0;
let lineageTracks = 0;
let lineageFamilies = 0;
try {
  const lineage = parse(readFileSync(join(root, 'src/data/lineage.yaml'), 'utf8'));
  if (!Array.isArray(lineage)) {
    errors.push('src/data/lineage.yaml: top-level YAML must be a list of families');
  } else {
    lineageFamilies = lineage.length;
    const familyIds = new Set();
    const isLocalized = (v) =>
      v && typeof v === 'object' && ['zh', 'en'].every((l) => typeof v[l] === 'string' && v[l].trim());
    for (const family of lineage) {
      if (!family || typeof family !== 'object') {
        errors.push('src/data/lineage.yaml: family must be an object');
        continue;
      }
      const fid = family.id;
      const label = `src/data/lineage.yaml [${fid || '?'}]`;
      if (typeof fid !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fid)) {
        errors.push(`${label}: id must be lowercase letters, digits and hyphens`);
      } else if (familyIds.has(fid)) {
        errors.push(`${label}: duplicate family id`);
      } else {
        familyIds.add(fid);
      }
      if (!isLocalized(family.name)) {
        errors.push(`${label}: name.zh and name.en are required`);
      }
      if (typeof family.org !== 'string' || !family.org.trim()) {
        errors.push(`${label}: org is required`);
      }
      if (family.summary !== undefined && !isLocalized(family.summary)) {
        errors.push(`${label}: summary must provide zh and en`);
      }
      if (!Array.isArray(family.tracks) || family.tracks.length === 0) {
        errors.push(`${label}: tracks must be a non-empty list`);
        continue;
      }
      const trackIds = new Set();
      family.tracks.forEach((track, ti) => {
        const tlabel = `${label}.tracks[${ti}]`;
        if (!track || typeof track !== 'object') {
          errors.push(`${tlabel}: track must be an object`);
          return;
        }
        const tid = track.id;
        if (typeof tid !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tid)) {
          errors.push(`${tlabel}: track id must be lowercase letters, digits and hyphens`);
        } else if (trackIds.has(tid)) {
          errors.push(`${tlabel}: duplicate track id "${tid}" in family`);
        } else {
          trackIds.add(tid);
        }
        if (!isLocalized(track.name)) {
          errors.push(`${tlabel}: name.zh and name.en are required`);
        }
        if (track.note !== undefined && !isLocalized(track.note)) {
          errors.push(`${tlabel}: note must provide zh and en`);
        }
        if (!Array.isArray(track.nodes) || track.nodes.length === 0) {
          errors.push(`${tlabel}: nodes must be a non-empty list`);
          return;
        }
        lineageTracks++;
        const seenNodes = new Set();
        let prev = '';
        track.nodes.forEach((node, ni) => {
          const nlabel = `${tlabel}.nodes[${ni}]`;
          if (!node || typeof node !== 'object') {
            errors.push(`${nlabel}: node must be an object`);
            return;
          }
          const eventId = node.event;
          if (typeof eventId !== 'string' || !seenIds.has(eventId)) {
            errors.push(`${nlabel}: unknown event id "${eventId}"`);
            return;
          }
          if (seenNodes.has(eventId)) {
            errors.push(`${nlabel}: duplicate event id "${eventId}" in track`);
          }
          seenNodes.add(eventId);
          if (typeof node.label !== 'string' || !node.label.trim()) {
            errors.push(`${nlabel}: label is required`);
          }
          const date = eventDates.get(eventId) || '';
          if (prev && date < prev) {
            errors.push(`${nlabel}: node date ${date} is earlier than previous node (${prev})`);
          }
          prev = date;
          lineageNodes++;
        });
      });
    }
  }
} catch (e) {
  errors.push(`src/data/lineage.yaml: ${e.message}`);
}

// Validate math achievement entries (src/data/math.yaml)
const MATH_TYPES = new Set(['discovery', 'formalization', 'competition', 'benchmark', 'system', 'ecosystem']);
const MATH_MODES = new Set(['autonomous', 'collaborative', 'assisted', 'tool']);
const MATH_VERIFICATIONS = new Set(['journal', 'lean', 'graded', 'expert', 'computer', 'preprint', 'announcement']);
const MATH_ID_RE = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
let mathCount = 0;
let mathAutonomous = 0;
let mathCollaborative = 0;
let mathAssisted = 0;
let mathLean = 0;
try {
  const math = parse(readFileSync(join(root, 'src/data/math.yaml'), 'utf8'));
  if (!Array.isArray(math)) {
    errors.push('src/data/math.yaml: top-level YAML must be a list of entries');
  } else {
    const mathIds = new Map();
    let prevMathDate = '';
    math.forEach((m, i) => {
      const label = `src/data/math.yaml#${i + 1}${m && m.id ? ` (${m.id})` : ''}`;
      if (!m || typeof m !== 'object' || Array.isArray(m)) {
        errors.push(`${label}: entry must be an object`);
        return;
      }
      mathCount++;
      if (typeof m.id !== 'string' || !MATH_ID_RE.test(m.id)) {
        errors.push(`${label}: id must match YYYY-MM-DD-slug`);
      } else {
        if (mathIds.has(m.id)) errors.push(`${label}: duplicate id (also in ${mathIds.get(m.id)})`);
        mathIds.set(m.id, label);
      }
      if (typeof m.date !== 'string' || !isValidDate(m.date)) {
        errors.push(`${label}: date must be a valid YYYY-MM-DD string`);
      } else {
        if (prevMathDate && m.date < prevMathDate) {
          warn('math.yaml', m.id, `not sorted ascending by date (${m.date} after ${prevMathDate})`);
        }
        prevMathDate = m.date;
        if (typeof m.id === 'string' && !m.id.startsWith(`${m.date}-`)) {
          errors.push(`${label}: id must start with date ${m.date}-`);
        }
      }
      if (!MATH_TYPES.has(m.type)) errors.push(`${label}: invalid type "${m.type}"`);
      if (!MATH_MODES.has(m.mode)) errors.push(`${label}: invalid mode "${m.mode}"`);
      else {
        if (m.mode === 'autonomous') mathAutonomous++;
        else if (m.mode === 'collaborative') mathCollaborative++;
        else if (m.mode === 'assisted') mathAssisted++;
      }
      if (!Number.isInteger(m.importance) || m.importance < 1 || m.importance > 10) {
        errors.push(`${label}: importance must be an integer between 1 and 10`);
      }
      if (!MATH_VERIFICATIONS.has(m.verification)) {
        errors.push(`${label}: invalid verification "${m.verification}"`);
      } else if (m.verification === 'lean') {
        mathLean++;
      }
      if (typeof m.org !== 'string' || !m.org.trim()) errors.push(`${label}: org is required`);
      for (const key of ['title', 'summary']) {
        const v = m[key];
        if (!v || typeof v !== 'object' || Array.isArray(v)) {
          errors.push(`${label}: ${key} must have zh/en fields`);
          continue;
        }
        for (const lang of ['zh', 'en']) {
          if (typeof v[lang] !== 'string' || !v[lang].trim()) {
            errors.push(`${label}: ${key}.${lang} is required`);
          }
        }
        if (key === 'title' && typeof v.zh === 'string' && [...v.zh].length > 60) {
          errors.push(`${label}: title.zh must be 60 characters or fewer (got ${[...v.zh].length})`);
        }
        if (key === 'summary' && typeof v.zh === 'string' && !/\d/.test(v.zh)) {
          warn('math.yaml', m.id, 'summary.zh has no numeric detail');
        }
      }
      if (m.models !== undefined) {
        if (!Array.isArray(m.models) || m.models.some((x) => typeof x !== 'string' || !x.trim())) {
          errors.push(`${label}: models must be an array of non-empty strings`);
        }
      }
      if (!Array.isArray(m.sources) || m.sources.length === 0) {
        errors.push(`${label}: sources must contain at least one source`);
      } else {
        m.sources.forEach((s, si) => {
          if (!s || typeof s !== 'object') {
            errors.push(`${label}: sources[${si}] must be an object`);
            return;
          }
          if (!SOURCE_TYPES.has(s.type)) errors.push(`${label}: sources[${si}].type invalid ("${s.type}")`);
          if (typeof s.title !== 'string' || !s.title.trim()) errors.push(`${label}: sources[${si}].title is required`);
          if (typeof s.url !== 'string' || !/^https?:\/\/\S+$/.test(s.url)) {
            errors.push(`${label}: sources[${si}].url must be an http(s) URL`);
          }
        });
        if (m.sources.every((s) => s && s.type === 'news')) {
          warn('math.yaml', m.id, 'only media (news) sources — try to add a primary source');
        }
      }
      if (m.event !== undefined) {
        if (typeof m.event !== 'string' || !seenIds.has(m.event)) {
          errors.push(`${label}: unknown timeline event id "${m.event}"`);
        }
      }
    });
  }
} catch (e) {
  errors.push(`src/data/math.yaml: ${e.message}`);
}

if (!quiet) {
  console.log(`\nValidated ${total} events in ${files.length} files.`);
  console.log('By category:', catCount);
  console.log('By region:', regionCount);
  console.log(`Validated ${lineageNodes} lineage nodes in ${lineageTracks} tracks across ${lineageFamilies} families.`);
  console.log(
    `Validated ${mathCount} math entries (${mathAutonomous} autonomous, ${mathCollaborative} collaborative, ${mathAssisted} AI-assisted, ${mathLean} Lean-verified).`
  );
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

console.log(`\n✓ Schema validation passed (${total} events, ${mathCount} math entries).`);
