import type { TimelineEvent } from './schema';
import type { Locale } from './types';
import { getUI } from './i18n';

export interface FactRow {
  label: string;
  value: string;
}

export interface FactGroup {
  key: 'model' | 'benchmarks' | 'business' | 'policy' | 'revisions';
  title: string;
  rows: FactRow[];
}

function trimNumber(n: number, digits = 2) {
  return Number(n.toFixed(digits)).toString();
}

function compactMoney(value: number, symbol: string) {
  if (Math.abs(value) >= 1e12) return `${symbol}${trimNumber(value / 1e12)}T`;
  if (Math.abs(value) >= 1e9) return `${symbol}${trimNumber(value / 1e9)}B`;
  if (Math.abs(value) >= 1e6) return `${symbol}${trimNumber(value / 1e6)}M`;
  return `${symbol}${trimNumber(value)}`;
}

export function formatMoney(value: number, currency: string | undefined, locale: Locale) {
  const cur = currency || 'USD';
  if (cur === 'USD') {
    if (locale === 'zh' && Math.abs(value) >= 1e8) return `${trimNumber(value / 1e8)} 亿美元`;
    return compactMoney(value, '$');
  }
  if (cur === 'CNY') {
    if (locale === 'zh' && Math.abs(value) >= 1e8) return `${trimNumber(value / 1e8)} 亿元`;
    return compactMoney(value, '¥');
  }
  if (cur === 'HKD') {
    if (locale === 'zh' && Math.abs(value) >= 1e8) return `${trimNumber(value / 1e8)} 亿港元`;
    return compactMoney(value, 'HK$');
  }
  if (cur === 'EUR') {
    if (locale === 'zh' && Math.abs(value) >= 1e8) return `${trimNumber(value / 1e8)} 亿欧元`;
    return compactMoney(value, '€');
  }
  return `${cur} ${trimNumber(value)}`;
}

function formatUsd(value: number | undefined, locale: Locale) {
  return value == null ? '' : formatMoney(value, 'USD', locale);
}

function formatNumber(n: number) {
  return n.toLocaleString('en-US');
}

export function getEventFacts(e: TimelineEvent, locale: Locale): FactGroup[] {
  const d = e.details;
  if (!d) return [];
  const f = getUI(locale).facts;
  const sep = locale === 'zh' ? '、' : ', ';
  const groups: FactGroup[] = [];

  if (d.model) {
    const m = d.model;
    const rows: FactRow[] = [];
    if (m.totalParameters) rows.push({ label: f.totalParameters, value: m.totalParameters });
    if (m.activeParameters) rows.push({ label: f.activeParameters, value: m.activeParameters });
    if (m.contextWindow != null) {
      rows.push({ label: f.contextWindow, value: `${formatNumber(m.contextWindow)} ${f.tokensUnit}` });
    }
    if (m.modalities?.length) {
      rows.push({
        label: f.modalities,
        value: m.modalities.map((x) => f.modalitiesMap[x] ?? x).join(sep),
      });
    }
    if (m.license) rows.push({ label: f.license, value: m.license });
    if (typeof m.openWeights === 'boolean') {
      rows.push({ label: f.openWeights, value: m.openWeights ? f.yes : f.no });
    }
    if (m.apiPrice) {
      const p = m.apiPrice;
      const parts: string[] = [];
      if (p.cachedInput != null) {
        parts.push(locale === 'zh' ? `缓存输入 $${p.cachedInput}` : `$${p.cachedInput} cached input`);
      }
      if (p.input != null) parts.push(locale === 'zh' ? `输入 $${p.input}` : `$${p.input} input`);
      if (p.output != null) parts.push(locale === 'zh' ? `输出 $${p.output}` : `$${p.output} output`);
      const unit = p.unit || (locale === 'zh' ? '每百万 token' : 'per 1M tokens');
      const value = parts.length
        ? [parts.join(locale === 'zh' ? ' · ' : ' / '), unit].filter(Boolean).join(' · ')
        : '';
      if (p.note && value) rows.push({ label: f.apiPrice, value: `${value} (${p.note})` });
      else if (p.note) rows.push({ label: f.apiPrice, value: p.note });
      else if (value) rows.push({ label: f.apiPrice, value });
    }
    if (m.inferenceCost) rows.push({ label: f.inferenceCost, value: m.inferenceCost });
    if (m.trainingCost) rows.push({ label: f.trainingCost, value: m.trainingCost });
    if (m.version) {
      if (m.version.stage) {
        rows.push({ label: f.version, value: f.versionStages[m.version.stage] ?? m.version.stage });
      }
      if (m.version.previous) rows.push({ label: f.previousVersion, value: m.version.previous });
      if (m.version.successor) rows.push({ label: f.successorVersion, value: m.version.successor });
      if (m.version.note) rows.push({ label: f.versionNote, value: m.version.note });
    }
    if (m.note) rows.push({ label: f.modelNote, value: m.note });
    if (rows.length) groups.push({ key: 'model', title: f.model, rows });
  }

  if (d.benchmarks?.length) {
    groups.push({
      key: 'benchmarks',
      title: f.benchmarks,
      rows: d.benchmarks.map((b) => ({
        label: b.setting ? `${b.name} · ${b.setting}` : b.name,
        value: b.score,
      })),
    });
  }

  if (d.business) {
    const b = d.business;
    const rows: FactRow[] = [];
    if (b.type) rows.push({ label: f.dealType, value: f.businessTypes[b.type] ?? b.type });
    if (b.round) rows.push({ label: f.round, value: b.round });
    if (b.amountUsd != null) rows.push({ label: f.amount, value: formatUsd(b.amountUsd, locale) });
    else if (b.amount != null) rows.push({ label: f.amount, value: formatMoney(b.amount, b.currency, locale) });
    if (b.preMoneyUsd != null) rows.push({ label: f.preMoney, value: formatUsd(b.preMoneyUsd, locale) });
    if (b.postMoneyUsd != null) rows.push({ label: f.postMoney, value: formatUsd(b.postMoneyUsd, locale) });
    if (b.valuationUsd != null) rows.push({ label: f.valuation, value: formatUsd(b.valuationUsd, locale) });
    if (b.investors?.length) rows.push({ label: f.investors, value: b.investors.join(sep) });
    if (b.stakePct != null) rows.push({ label: f.stakePct, value: `${trimNumber(b.stakePct)}%` });
    if (b.counterparty) rows.push({ label: f.counterparty, value: b.counterparty });
    if (b.note) rows.push({ label: f.businessNote, value: b.note });
    if (rows.length) groups.push({ key: 'business', title: f.business, rows });
  }

  if (d.policy) {
    const p = d.policy;
    const rows: FactRow[] = [];
    if (p.jurisdiction) rows.push({ label: f.jurisdiction, value: p.jurisdiction });
    if (p.status) rows.push({ label: f.status, value: f.policyStatuses[p.status] ?? p.status });
    if (p.effectiveDate) rows.push({ label: f.effectiveDate, value: p.effectiveDate });
    if (p.note) rows.push({ label: f.policyNote, value: p.note });
    if (rows.length) groups.push({ key: 'policy', title: f.policy, rows });
  }

  if (d.revisions?.length) {
    groups.push({
      key: 'revisions',
      title: f.revisions,
      rows: d.revisions.map((r) => ({ label: r.date, value: r.note })),
    });
  }

  return groups;
}
