#!/usr/bin/env node
/**
 * Check that all source URLs in src/data/events/*.yaml are reachable.
 *
 * Usage:
 *   node scripts/check-links.mjs                 # check all
 *   node scripts/check-links.mjs --limit 20      # only first N unique URLs
 *   node scripts/check-links.mjs --proxy http://192.168.31.101:19998
 *   node scripts/check-links.mjs --wayback       # query Wayback for non-ok URLs
 *   node scripts/check-links.mjs --json          # machine-readable report
 *   CHECK_PROXY=http://192.168.31.101:19998 node scripts/check-links.mjs
 *
 * Status classification mirrors docs/SCHEMA.md:
 *   ok      -> 2xx / 3xx
 *   blocked -> 401 / 403 / 406 / 429 / 451 (bot walls, rate limits)
 *   dead    -> 404 / 410
 *   unknown -> network errors / other non-ok codes (left unchanged in YAML)
 *
 * Uses the system `curl` binary (supports proxies via -x).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { parse } from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'src/data/events');

const args = process.argv.slice(2);
const getArg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const proxy = getArg('--proxy') || process.env.CHECK_PROXY || process.env.HTTPS_PROXY || '';
const limit = Number(getArg('--limit') || 0);
const concurrency = Number(getArg('--concurrency') || 6);
const wantWayback = args.includes('--wayback');
const asJson = args.includes('--json');

const BLOCKED_CODES = new Set(['401', '403', '406', '429', '451']);
const DEAD_CODES = new Set(['404', '410']);
function classify(code) {
  if (/^2|^3/.test(code)) return 'ok';
  if (BLOCKED_CODES.has(code)) return 'blocked';
  if (DEAD_CODES.has(code)) return 'dead';
  return 'unknown';
}

const refs = new Map(); // url -> [eventId...]
for (const file of readdirSync(dataDir).filter((f) => f.endsWith('.yaml')).sort()) {
  const list = parse(readFileSync(join(dataDir, file), 'utf8')) || [];
  for (const e of list) {
    for (const s of e.sources || []) {
      if (!s.url) continue;
      if (!refs.has(s.url)) refs.set(s.url, []);
      refs.get(s.url).push(e.id);
    }
  }
}

let urls = [...refs.keys()];
if (limit > 0) urls = urls.slice(0, limit);
if (!asJson) console.log(`Checking ${urls.length} unique URLs (proxy: ${proxy || 'none'})...\n`);

function curlStatus(url) {
  return new Promise((resolve) => {
    const a = [
      '-sL',
      '-o', '/dev/null',
      '-w', '%{http_code}',
      '--max-time', '25',
      '--connect-timeout', '12',
      '-A',
      url.startsWith('https://www.sec.gov/')
        ? 'AI-Timeline-LinkChecker/1.0 (research archive; contact: maintainer@example.com)'
        : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
      '-H', 'Accept-Language: en-US,en;q=0.9,zh-CN;q=0.8',
    ];
    if (proxy) a.push('-x', proxy);
    a.push(url);
    const proc = spawn('curl', a, { stdio: ['ignore', 'pipe', 'ignore'] });
    let out = '';
    proc.stdout.on('data', (d) => (out += d));
    proc.on('close', () => resolve(out.trim() || '000'));
    proc.on('error', () => resolve('000'));
  });
}

function waybackLookup(url) {
  return new Promise((resolve) => {
    const endpoint = 'https://archive.org/wayback/available?url=' + encodeURIComponent(url);
    const a = [
      '-sL',
      '--max-time', '20',
      '--connect-timeout', '10',
      '-A', 'AI-Timeline-LinkChecker/1.0 (archive lookup)',
    ];
    if (proxy) a.push('-x', proxy);
    a.push(endpoint);
    const proc = spawn('curl', a, { stdio: ['ignore', 'pipe', 'ignore'] });
    let out = '';
    proc.stdout.on('data', (d) => (out += d));
    proc.on('close', () => {
      try {
        const data = JSON.parse(out);
        const snap = data && data.archived_snapshots && data.archived_snapshots.closest;
        resolve(snap && snap.available && snap.url ? String(snap.url).replace(/^http:/, 'https:') : '');
      } catch (e) {
        resolve('');
      }
    });
    proc.on('error', () => resolve(''));
  });
}

const results = [];
let idx = 0;
async function worker() {
  while (idx < urls.length) {
    const my = idx++;
    const url = urls[my];
    const code = await curlStatus(url);
    const status = classify(code);
    let archive = '';
    if (status !== 'ok' && wantWayback) archive = await waybackLookup(url);
    results[my] = { url, code, status, archive };
    if (status !== 'ok' && !asJson) {
      console.log(`  ✗ ${code} [${status}]  ${url}${archive ? `\n      ↳ Wayback: ${archive}` : ''}  (${refs.get(url).join(', ')})`);
    } else if (status === 'ok' && !asJson && process.stdout.isTTY === false) {
      process.stdout.write('.');
    }
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));

const summary = { ok: 0, blocked: 0, dead: 0, unknown: 0 };
for (const r of results) summary[r.status]++;

if (asJson) {
  console.log(JSON.stringify({ checked: results.length, proxyUsed: !!proxy, summary, results }, null, 2));
} else {
  console.log(`\n\n${summary.ok}/${results.length} reachable (ok ${summary.ok} · blocked ${summary.blocked} · dead ${summary.dead} · unknown ${summary.unknown}).`);
  if (wantWayback) {
    const archived = results.filter((r) => r.archive);
    console.log(`Wayback snapshot suggested for ${archived.length}/${results.length - summary.ok} non-ok URLs.`);
  }
  if (summary.ok !== results.length) {
    console.log('\nNon-ok URLs:');
    for (const r of results.filter((x) => x.status !== 'ok')) {
      console.log(`  ${r.code} [${r.status}]  ${r.url}  <- ${refs.get(r.url).join(', ')}${r.archive ? `\n      ↳ Wayback: ${r.archive}` : ''}`);
    }
  }
}
process.exitCode = summary.ok === results.length ? 0 : 1;
