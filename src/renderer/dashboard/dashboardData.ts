import type { Account, Group } from '../../shared/types.js';

/** Pure aggregation for dashboard cards and charts (unit tested). */
export interface Segment {
  label: string;
  value: number;
  color: string;
}

const HEALTH_ORDER = ['healthy', 'expired', 'error', 'unknown'] as const;
const HEALTH_LABELS: Record<Account['healthStatus'], string> = {
  healthy: 'Healthy',
  expired: 'Expired',
  error: 'Error',
  unknown: 'Unknown',
};
const HEALTH_COLORS: Record<Account['healthStatus'], string> = {
  healthy: '#34d399',
  expired: '#fbbf24',
  error: '#f16a6a',
  unknown: '#8b93a3',
};

/** Non-zero session-health segments, stable order. */
export function healthSegments(accounts: Account[]): Segment[] {
  const counts = new Map<Account['healthStatus'], number>();
  for (const account of accounts) {
    counts.set(account.healthStatus, (counts.get(account.healthStatus) ?? 0) + 1);
  }
  return HEALTH_ORDER.filter((key) => (counts.get(key) ?? 0) > 0).map((key) => ({
    label: HEALTH_LABELS[key],
    value: counts.get(key) ?? 0,
    color: HEALTH_COLORS[key],
  }));
}

const GROUP_PALETTE = [
  '#6c8cff',
  '#a855f7',
  '#34d399',
  '#fbbf24',
  '#f472b6',
  '#38bdf8',
  '#f16a6a',
];

/** Accounts per group (known groups by label, then Ungrouped). */
export function groupSegments(accounts: Account[], groups: Group[]): Segment[] {
  const counts = new Map<string, number>();
  for (const account of accounts) {
    const key = account.group ?? '__ungrouped';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const segments: Segment[] = [];
  let index = 0;
  for (const group of groups) {
    const count = counts.get(group.id) ?? 0;
    if (count > 0) {
      segments.push({
        label: group.label,
        value: count,
        color: GROUP_PALETTE[index % GROUP_PALETTE.length] as string,
      });
      index += 1;
    }
  }
  const ungrouped = counts.get('__ungrouped') ?? 0;
  if (ungrouped > 0) {
    segments.push({
      label: 'Ungrouped',
      value: ungrouped,
      color: GROUP_PALETTE[index % GROUP_PALETTE.length] as string,
    });
  }
  return segments;
}
