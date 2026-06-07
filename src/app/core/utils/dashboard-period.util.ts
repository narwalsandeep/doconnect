import { TabItem } from '../../shared/components/tabs/tabs.component';

export type DashboardPeriod = '7d' | '30d' | '90d' | 'all';

export const DASHBOARD_PERIOD_TABS: TabItem[] = [
  { id: '7d', label: '7 days', icon: 'clock' },
  { id: '30d', label: '30 days', icon: 'calendar' },
  { id: '90d', label: '90 days', icon: 'calendar-days' },
  { id: 'all', label: 'All time', icon: 'activity' },
];

export function periodDays(period: DashboardPeriod): number | null {
  if (period === '7d') return 7;
  if (period === '30d') return 30;
  if (period === '90d') return 90;
  return null;
}

/** True if `dateStr` falls within the last N days (inclusive of today). */
export function isWithinPastPeriod(dateStr: string, period: DashboardPeriod, anchor = new Date()): boolean {
  const limit = periodDays(period);
  if (limit === null) return true;
  const anchorMs = startOfDay(anchor).getTime();
  const dateMs = startOfDay(new Date(`${dateStr}T00:00:00`)).getTime();
  const diffDays = (anchorMs - dateMs) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= limit;
}

/** True if `dateStr` is today or within the next N days. */
export function isWithinUpcomingPeriod(dateStr: string, period: DashboardPeriod, anchor = new Date()): boolean {
  const limit = periodDays(period);
  if (limit === null) return true;
  const anchorMs = startOfDay(anchor).getTime();
  const dateMs = startOfDay(new Date(`${dateStr}T00:00:00`)).getTime();
  const diffDays = (dateMs - anchorMs) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= limit;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function periodSummaryLabel(period: DashboardPeriod, count: number, noun: string): string {
  const scope =
    period === '7d' ? 'last 7 days' : period === '30d' ? 'last 30 days' : period === '90d' ? 'last 90 days' : 'all time';
  return `${count} ${noun} · ${scope}`;
}
