import type { TimelineEvent } from './schema';
import { canonicalOrgName, splitOrgTokens } from './orgs';

export interface VendorDef {
  key: string;
  name: string;
  aliases: string[];
}

// Major vendors shown when the time axis is grouped by vendor, ordered by
// event count. Events whose primary organisation is not in this list are
// ignored in vendor mode.
export const VENDORS: VendorDef[] = [
  {
    key: 'google-deepmind',
    name: 'Google DeepMind',
    aliases: [
      'Google DeepMind',
      'Google',
      'DeepMind',
      'Google Research',
      'Google Brain',
      'Google Cloud',
      'Google Labs',
      'Google AI Language',
      'Google Quantum AI',
    ],
  },
  { key: 'openai', name: 'OpenAI', aliases: ['OpenAI'] },
  { key: 'meta', name: 'Meta', aliases: ['Meta'] },
  { key: 'anthropic', name: 'Anthropic', aliases: ['Anthropic'] },
  { key: 'deepseek', name: 'DeepSeek', aliases: ['DeepSeek', 'High-Flyer'] },
  {
    key: 'alibaba',
    name: 'Alibaba',
    aliases: ['Alibaba', 'Alibaba Group', 'Alibaba Cloud', 'Qwen Team'],
  },
  { key: 'xai', name: 'xAI', aliases: ['xAI'] },
  { key: 'tencent', name: 'Tencent', aliases: ['Tencent', 'Tencent Cloud'] },
  { key: 'bytedance', name: 'ByteDance', aliases: ['ByteDance', 'Volcengine'] },
  { key: 'zhipu-ai', name: 'Zhipu AI', aliases: ['Zhipu AI', 'Z.ai'] },
  { key: 'moonshot-ai', name: 'Moonshot AI', aliases: ['Moonshot AI'] },
  { key: 'nvidia', name: 'NVIDIA', aliases: ['NVIDIA'] },
  { key: 'baidu', name: 'Baidu', aliases: ['Baidu'] },
  { key: 'minimax', name: 'MiniMax', aliases: ['MiniMax'] },
  { key: 'xiaomi', name: 'Xiaomi', aliases: ['Xiaomi'] },
  { key: 'huawei', name: 'Huawei', aliases: ['Huawei', 'Huawei Cloud'] },
  { key: 'microsoft', name: 'Microsoft', aliases: ['Microsoft', 'Microsoft Research Asia'] },
  { key: 'mistral-ai', name: 'Mistral AI', aliases: ['Mistral AI'] },
  { key: 'apple', name: 'Apple', aliases: ['Apple'] },
  { key: 'amazon', name: 'Amazon', aliases: ['Amazon', 'AWS'] },
];

export const VENDOR_KEYS = VENDORS.map((v) => v.key);

const VENDOR_BY_ALIAS = new Map<string, VendorDef>();
for (const vendor of VENDORS) {
  for (const alias of vendor.aliases) VENDOR_BY_ALIAS.set(alias, vendor);
}

export function vendorKeyForEvent(event: TimelineEvent): string {
  const tokens = splitOrgTokens(event.org);
  if (!tokens.length) return '';
  const primary = canonicalOrgName(tokens[0]);
  return VENDOR_BY_ALIAS.get(primary)?.key || '';
}

export function vendorName(key: string): string {
  return VENDORS.find((v) => v.key === key)?.name || '';
}

export const vendorColorsDark: Record<string, string> = {
  'google-deepmind': '#6ea8fe',
  openai: '#f0887e',
  meta: '#5cc8a4',
  anthropic: '#e8b35a',
  deepseek: '#b389f5',
  alibaba: '#e98ab5',
  xai: '#66c2e8',
  tencent: '#e59a5b',
  bytedance: '#95cf6f',
  'zhipu-ai': '#d98cd9',
  'moonshot-ai': '#7f9cf5',
  nvidia: '#d4b85a',
  baidu: '#5fb3a8',
  minimax: '#ef8fa8',
  xiaomi: '#9fb0c9',
  huawei: '#c99b6b',
  microsoft: '#7ac5f0',
  'mistral-ai': '#b5a2e8',
  apple: '#e3c06f',
  amazon: '#86b7a5',
};

export const vendorColorsLight: Record<string, string> = {
  'google-deepmind': '#2c65ba',
  openai: '#b43d31',
  meta: '#4a9c80',
  anthropic: '#b18334',
  deepseek: '#632db8',
  alibaba: '#ab3a6d',
  xai: '#368cb0',
  tencent: '#af6e37',
  bytedance: '#6a9c49',
  'zhipu-ai': '#9c499c',
  'moonshot-ai': '#2c4fb9',
  nvidia: '#a38d42',
  baidu: '#559088',
  minimax: '#b13555',
  xiaomi: '#5c6e8a',
  huawei: '#99744c',
  microsoft: '#3185b5',
  'mistral-ai': '#5c41a5',
  apple: '#aa893b',
  amazon: '#5e8878',
};
