export const IMPORTANCE_MIN = 1;
export const IMPORTANCE_MAX = 10;
export const IMPORTANCE_MAJOR_MIN = 7;
export const IMPORTANCE_MILESTONE_MIN = 9;

export const HIDE_LOW_THRESHOLDS = [4, 5, 6] as const;
export type HideLowThreshold = (typeof HIDE_LOW_THRESHOLDS)[number];

export type ImportanceTier = 'milestone' | 'major' | 'notable' | 'minor' | 'routine';

export function importanceTier(score: number): ImportanceTier {
  if (score >= IMPORTANCE_MILESTONE_MIN) return 'milestone';
  if (score >= IMPORTANCE_MAJOR_MIN) return 'major';
  if (score >= 5) return 'notable';
  if (score >= 3) return 'minor';
  return 'routine';
}

export function isImportanceTier(score: number, tier: ImportanceTier): boolean {
  return importanceTier(score) === tier;
}
