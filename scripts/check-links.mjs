#!/usr/bin/env node
/**
 * Check that all source URLs in src/data/events/*.yaml are reachable.
 *
 * Usage:
 *   node scripts/check-links.mjs                 # check all
 *   node scripts/check-links.mjs --limit 20      # only first N unique URLs
 *   node scripts/check-links.mjs --proxy http://192.168.31.101:19998
 *   CHECK_PROXY=http://192.168.31.101:19998 node scripts/check-links.mjs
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
console.log(`Checking ${urls.length} unique URLs (proxy: ${proxy || 'none'})...\n`);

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

const results = [];
let idx = 0;
async function worker() {
  while (idx < urls.length) {
    const my = idx++;
    const url = urls[my];
    const code = await curlStatus(url);
    results[my] = { url, code };
    const ok = /^2|^3/.test(code);
    if (!ok) console.log(`  ✗ ${code}  ${url}  (${refs.get(url).join(', ')})`);
    else if (process.stdout.isTTY === false) process.stdout.write('.');
    if (process.stdout.isTTY === false && my % 20 === 0) process.stdout.write('\n');
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));

const bad = results.filter((r) => !/^2|^3/.test(r.code));
const okCount = results.length - bad.length;
console.log(`\n\n${okCount}/${results.length} reachable.`);
if (bad.length) {
  console.log(`\nUnreachable (${bad.length}):`);
  for (const b of bad) console.log(`  ${b.code}  ${b.url}  <- ${refs.get(b.url).join(', ')}`);
  process.exitCode = 1;
}
