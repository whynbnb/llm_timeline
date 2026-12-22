export const CATEGORIES = {
  model: {
    zh: '模型与产品',
    en: 'Models & Products',
    icon: 'M12 2l2.4 5.6L20 9l-4.2 3.9L17 19l-5-3-5 3 1.2-6.1L4 9l5.6-1.4L12 2z',
  },
  opensource: {
    zh: '开源与工具',
    en: 'Open Source & DevTools',
    icon: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
  },
  research: {
    zh: '研究与论文',
    en: 'Research & Papers',
    icon: 'M9 3h6M10 3v6l-5 9a2 2 0 001.8 3h10.4a2 2 0 001.8-3l-5-9V3M7.5 15h9',
  },
  compute: {
    zh: '算力与硬件',
    en: 'Compute & Hardware',
    icon: 'M6 6h12v12H6zM9 9h6v6H9zM3 9h3M3 15h3M18 9h3M18 15h3M9 3v3M15 3v3M9 18v3M15 18v3',
  },
  policy: {
    zh: '政策与安全',
    en: 'Policy & Safety',
    icon: 'M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6l8-3zM9 12l2 2 4-4',
  },
  business: {
    zh: '融资与商业',
    en: 'Funding & Business',
    icon: 'M3 7h18v12H3zM3 7l9 6 9-6M7 19v-6M17 19v-6',
  },
} as const;

export type Category = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as Category[];

export const REGIONS = {
  cn: { zh: '中国', en: 'China' },
  us: { zh: '美国', en: 'United States' },
  ca: { zh: '加拿大', en: 'Canada' },
  eu: { zh: '欧盟', en: 'European Union' },
  uk: { zh: '英国', en: 'United Kingdom' },
  jp: { zh: '日本', en: 'Japan' },
  kr: { zh: '韩国', en: 'South Korea' },
  in: { zh: '印度', en: 'India' },
  global: { zh: '全球', en: 'Global' },
} as const;

export type Region = keyof typeof REGIONS;
export const REGION_KEYS = Object.keys(REGIONS) as Region[];

export const SOURCE_TYPES = {
  official: { zh: '官方', en: 'Official' },
  paper: { zh: '论文', en: 'Paper' },
  gov: { zh: '监管文件', en: 'Government' },
  filing: { zh: '公告文件', en: 'Filing' },
  repo: { zh: '代码仓库', en: 'Repository' },
  news: { zh: '媒体报道', en: 'News' },
} as const;

export type SourceType = keyof typeof SOURCE_TYPES;

export interface LocalizedText {
  zh: string;
  en: string;
}

export const MODALITIES = [
  'text',
  'image',
  'audio',
  'speech',
  'video',
  'code',
  'protein-sequence',
  'protein-structure',
  'protein-function',
  'music',
] as const;
export type Modality = (typeof MODALITIES)[number];

export const VERSION_STAGES = {
  preview: { zh: '预览版', en: 'Preview' },
  beta: { zh: '测试版', en: 'Beta' },
  ga: { zh: '正式版', en: 'GA' },
  upgrade: { zh: '升级版', en: 'Upgrade' },
  successor: { zh: '后继版本', en: 'Successor' },
} as const;
export type VersionStage = keyof typeof VERSION_STAGES;

export interface ApiPrice {
  input?: number;
  output?: number;
  cachedInput?: number;
  unit?: string;
  note?: string;
}

export interface ModelVersion {
  stage?: VersionStage;
  previous?: string;
  successor?: string;
  note?: string;
}

export interface ModelDetails {
  totalParameters?: string;
  activeParameters?: string;
  contextWindow?: number;
  modalities?: Modality[];
  license?: string;
  openWeights?: boolean;
  apiPrice?: ApiPrice;
  inferenceCost?: string;
  trainingCost?: string;
  version?: ModelVersion;
  note?: string;
}

export interface BenchmarkEntry {
  name: string;
  score: string;
  setting?: string;
}

export const BUSINESS_TYPES = {
  funding: { zh: '融资', en: 'Funding' },
  acquisition: { zh: '收购', en: 'Acquisition' },
  ipo: { zh: '上市', en: 'IPO' },
  investment: { zh: '投资', en: 'Investment' },
  valuation: { zh: '估值', en: 'Valuation' },
  deal: { zh: '交易', en: 'Deal' },
  ppa: { zh: '购电协议', en: 'Power purchase agreement' },
  revenue: { zh: '营收', en: 'Revenue' },
} as const;
export type BusinessType = keyof typeof BUSINESS_TYPES;

export interface BusinessDetails {
  type?: BusinessType;
  round?: string;
  amount?: number;
  currency?: 'USD' | 'CNY' | 'HKD' | 'EUR';
  amountUsd?: number;
  preMoneyUsd?: number;
  postMoneyUsd?: number;
  valuationUsd?: number;
  stakePct?: number;
  counterparty?: string;
  investors?: string[];
  note?: string;
}

export const POLICY_STATUSES = {
  proposed: { zh: '提案中', en: 'Proposed' },
  filed: { zh: '已起诉/立案', en: 'Filed' },
  adopted: { zh: '已通过', en: 'Adopted' },
  enacted: { zh: '已颁布', en: 'Enacted' },
  in_force: { zh: '已生效', en: 'In force' },
  guidelines: { zh: '准则/指引', en: 'Guidelines' },
  ruling: { zh: '司法判决', en: 'Court ruling' },
  settlement: { zh: '和解', en: 'Settlement' },
  withdrawn: { zh: '已撤回/撤销', en: 'Withdrawn' },
  voluntary: { zh: '自愿框架', en: 'Voluntary framework' },
} as const;
export type PolicyStatus = keyof typeof POLICY_STATUSES;

export interface PolicyDetails {
  jurisdiction?: string;
  status?: PolicyStatus;
  effectiveDate?: string;
  note?: string;
}

export interface RevisionEntry {
  date: string;
  note: string;
}

export interface EventDetails {
  model?: ModelDetails;
  benchmarks?: BenchmarkEntry[];
  business?: BusinessDetails;
  policy?: PolicyDetails;
  revisions?: RevisionEntry[];
}

export const SOURCE_STATUSES = {
  ok: { zh: '可访问', en: 'Reachable' },
  blocked: { zh: '站点限制', en: 'Site blocks bots' },
  dead: { zh: '已失效', en: 'Dead' },
} as const;
export type SourceStatus = keyof typeof SOURCE_STATUSES;

export interface Source {
  type: SourceType;
  title: string;
  url: string;
  verified?: string;
  archive?: string;
  status?: SourceStatus;
}

export interface TimelineEvent {
  id: string;
  date: string;
  category: Category;
  importance: number;
  region: Region;
  org: string;
  tags: string[];
  title: LocalizedText;
  summary: LocalizedText;
  sources: Source[];
  details?: EventDetails;
}
