// backend/src/modules/manager/analytics-metrics.ts

/**
 * Calculations for the manager Analytics widgets: Incident Frequency Trends, Time to Resolution and
 * Root Cause Distribution.
 *
 * These are pure functions (no database, no network), so they are easy to test. The service loads
 * the rows, these functions turn them into chart-ready numbers. All dates are bucketed in UTC.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SEVERITY_ORDER = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const round1 = (value: number): number => Math.round(value * 10) / 10;

// ──────────────────────────────────────────────────────────────────────────
// 1. Incident Frequency Trends
// ──────────────────────────────────────────────────────────────────────────

export interface TrendPoint {
  period: string; // sortable key: "2026-10" for a month, "2026-10-19" (the Monday) for a week
  label: string; // short text for the chart axis: "Oct 26" or "19 Oct"
  count: number;
}

/** First moment of the oldest month shown (so one database query covers the whole trend). */
export const getTrendStart = (now: Date, months = 12): Date =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (months - 1), 1));

const monthKey = (year: number, monthIndex: number): string =>
  `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

/** Incidents per month for the last `months` months, including the current one. Empty months show 0. */
export const buildMonthlyTrend = (dates: Date[], now: Date, months = 12): TrendPoint[] => {
  const points: TrendPoint[] = [];
  const byKey = new Map<string, TrendPoint>();

  for (let i = months - 1; i >= 0; i--) {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = monthKey(month.getUTCFullYear(), month.getUTCMonth());
    const point: TrendPoint = {
      period: key,
      label: `${MONTH_LABELS[month.getUTCMonth()]} ${String(month.getUTCFullYear()).slice(2)}`,
      count: 0,
    };
    points.push(point);
    byKey.set(key, point);
  }

  for (const date of dates) {
    const point = byKey.get(monthKey(date.getUTCFullYear(), date.getUTCMonth()));
    if (point) point.count += 1;
  }
  return points;
};

/** The Monday (00:00 UTC) of the week the date falls in. */
const startOfWeek = (date: Date): Date => {
  const daysSinceMonday = (date.getUTCDay() + 6) % 7; // Sunday is 0 in JavaScript
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - daysSinceMonday));
};

const dayKey = (date: Date): string => date.toISOString().slice(0, 10);

/** Incidents per week (Monday to Sunday) for the last `weeks` weeks, including the current one. */
export const buildWeeklyTrend = (dates: Date[], now: Date, weeks = 12): TrendPoint[] => {
  const points: TrendPoint[] = [];
  const byKey = new Map<string, TrendPoint>();
  const thisWeek = startOfWeek(now);

  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(thisWeek.getTime() - i * 7 * DAY_MS);
    const key = dayKey(start);
    const point: TrendPoint = {
      period: key,
      label: `${start.getUTCDate()} ${MONTH_LABELS[start.getUTCMonth()]}`,
      count: 0,
    };
    points.push(point);
    byKey.set(key, point);
  }

  for (const date of dates) {
    const point = byKey.get(dayKey(startOfWeek(date)));
    if (point) point.count += 1;
  }
  return points;
};

// ──────────────────────────────────────────────────────────────────────────
// 2. Time to Resolution
// ──────────────────────────────────────────────────────────────────────────

export const median = (values: number[]): number => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
};

export interface ClosedIncidentRow {
  id: number;
  title: string;
  severity: string;
  createdAt: Date;
  closedAt: Date | null;
}

export interface ResolutionBySeverity {
  severity: string;
  count: number;
  avgDays: number;
  medianDays: number;
}

export interface SlowIncident {
  id: number;
  title: string;
  severity: string;
  days: number;
}

export interface ResolutionTimeSummary {
  closedCount: number;
  measuredCount: number;
  missingClosureDateCount: number;
  bySeverity: ResolutionBySeverity[]; // only severities that have closed incidents, Low to Critical
  slowest: SlowIncident[];
}

/**
 * Days from report (createdAt) to closure, per severity, plus the slowest incidents.
 * The median is shown next to the average because a few very slow cases pull the average up.
 */
export const buildResolutionTime = (
  rows: ClosedIncidentRow[],
  slowestLimit = 5
): ResolutionTimeSummary => {
  const measured: SlowIncident[] = [];

  for (const row of rows) {
    if (!row.closedAt) continue; // not closed yet
    const days = Math.max(0, (row.closedAt.getTime() - row.createdAt.getTime()) / DAY_MS);
    measured.push({ id: row.id, title: row.title, severity: row.severity, days });
  }

  const bySeverity: ResolutionBySeverity[] = [];
  for (const severity of SEVERITY_ORDER) {
    const group = measured.filter((item) => item.severity === severity).map((item) => item.days);
    if (group.length === 0) continue;
    bySeverity.push({
      severity,
      count: group.length,
      avgDays: round1(group.reduce((sum, d) => sum + d, 0) / group.length),
      medianDays: round1(median(group)),
    });
  }

  const slowest = [...measured]
    .sort((a, b) => b.days - a.days)
    .slice(0, slowestLimit)
    .map((item) => ({ ...item, days: round1(item.days) }));

  return {
    closedCount: rows.length,
    measuredCount: measured.length,
    missingClosureDateCount: rows.length - measured.length,
    bySeverity,
    slowest,
  };
};

// ──────────────────────────────────────────────────────────────────────────
// 3. Root Cause Distribution
// ──────────────────────────────────────────────────────────────────────────

export interface RootCauseItem {
  category: string;
  count: number;
}

export interface RootCauseSummary {
  items: RootCauseItem[]; // biggest first
  recordedCount: number; // incidents that have a root cause category
  investigatedCount: number; // incidents that reached investigation or later
}

/**
 * Counts incidents per root cause category. Root cause is entered by the investigator, so only
 * investigated incidents have one: the page shows "X of Y investigated incidents have a root cause".
 */
export const buildRootCauseSummary = (
  groups: { category: string | null; count: number }[],
  investigatedCount: number,
  topN = 8
): RootCauseSummary => {
  const merged = new Map<string, number>();
  for (const group of groups) {
    const category = (group.category ?? '').trim();
    if (category === '' || group.count <= 0) continue;
    merged.set(category, (merged.get(category) ?? 0) + group.count);
  }

  const all = [...merged.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));

  const recordedCount = all.reduce((sum, item) => sum + item.count, 0);

  return {
    items: all.slice(0, topN),
    recordedCount,
    // never show "5 of 3": the recorded ones were obviously investigated
    investigatedCount: Math.max(investigatedCount, recordedCount),
  };
};
