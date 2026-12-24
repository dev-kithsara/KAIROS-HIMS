// backend/src/modules/manager/analytics-metrics.ts

/**
 * Calculations for the manager Analytics widgets: Incident Frequency Trends, Time to Resolution,
 * Root Cause Distribution, Open Incidents Ageing, Control Effectiveness and Severity Corrections.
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

  return { closedCount: measured.length, bySeverity, slowest };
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

// ──────────────────────────────────────────────────────────────────────────
// 4. Open Incidents Ageing
// ──────────────────────────────────────────────────────────────────────────

/**
 * Target days to resolve an incident, by severity.
 *
 * PLACEHOLDER VALUES: the business has not agreed real SLA targets yet. Change them here, in this one
 * place; nothing else needs to change. The frontend reads the targets from the response.
 */
export const SLA_DAYS: Record<string, number> = { CRITICAL: 2, HIGH: 5, MEDIUM: 10, LOW: 20 };

export type AgeingBand = 'ON_TRACK' | 'DUE_SOON' | 'OVERDUE';

export interface OpenIncidentRow {
  id: number;
  title: string;
  severity: string;
  status: string;
  createdAt: Date;
}

export interface OpenAgeingItem {
  id: number;
  title: string;
  severity: string;
  status: string;
  ageDays: number;
  slaDays: number;
  band: AgeingBand;
}

export interface OpenAgeingSummary {
  openCount: number;
  counts: { onTrack: number; dueSoon: number; overdue: number };
  slaDays: Record<string, number>;
  oldest: OpenAgeingItem[]; // the most overdue first
}

/** Within 75% of the target is on track, 75% to 100% is due soon, past the target is overdue. */
export const getAgeingBand = (ageDays: number, slaDays: number): AgeingBand => {
  if (ageDays > slaDays) return 'OVERDUE';
  if (ageDays >= slaDays * 0.75) return 'DUE_SOON';
  return 'ON_TRACK';
};

/**
 * How long each open incident has been open (from the day it was reported), against its severity's
 * target. The list is ordered by how far past its target each one is, so a Critical incident that is
 * 3 days old ranks above a Low incident that is 10 days old.
 */
export const buildOpenAgeing = (rows: OpenIncidentRow[], now: Date, limit = 8): OpenAgeingSummary => {
  const measured = rows.map((row) => {
    const slaDays = SLA_DAYS[row.severity] ?? SLA_DAYS.MEDIUM;
    const rawAge = Math.max(0, (now.getTime() - row.createdAt.getTime()) / DAY_MS);
    return {
      id: row.id,
      title: row.title,
      severity: row.severity,
      status: row.status,
      rawAge,
      ageDays: round1(rawAge),
      slaDays,
      band: getAgeingBand(rawAge, slaDays),
    };
  });

  const counts = { onTrack: 0, dueSoon: 0, overdue: 0 };
  for (const item of measured) {
    if (item.band === 'OVERDUE') counts.overdue += 1;
    else if (item.band === 'DUE_SOON') counts.dueSoon += 1;
    else counts.onTrack += 1;
  }

  const oldest = [...measured]
    .sort((a, b) => b.rawAge / b.slaDays - a.rawAge / a.slaDays || b.rawAge - a.rawAge)
    .slice(0, limit)
    .map(({ rawAge: _rawAge, ...item }) => item);

  return { openCount: measured.length, counts, slaDays: { ...SLA_DAYS }, oldest };
};

// ──────────────────────────────────────────────────────────────────────────
// 5. Control Effectiveness
// ──────────────────────────────────────────────────────────────────────────

export interface ControlGroupRow {
  effectiveness: string;
  count: number;
}

export interface ControlAttentionRow {
  id: number;
  incidentId: number;
  incidentTitle: string;
  controlType: string;
  effectiveness: string;
  failureReason: string | null;
  requiredImprovement: string | null;
  createdAt: Date;
}

export interface ControlAttentionItem {
  id: number;
  incidentId: number;
  incidentTitle: string;
  controlType: string;
  effectiveness: 'INEFFECTIVE' | 'PARTIALLY_EFFECTIVE';
  failureReason: string | null;
  requiredImprovement: string | null;
}

export interface ControlEffectivenessSummary {
  total: number;
  counts: { effective: number; partiallyEffective: number; ineffective: number };
  needsAttention: ControlAttentionItem[]; // ineffective first, then partially effective, newest first
}

/**
 * Counts safeguards (controls) by how well they worked, and lists the ones that did not fully work.
 * It counts control records, not incidents: one incident can have several controls.
 */
export const buildControlEffectiveness = (
  groups: ControlGroupRow[],
  attentionRows: ControlAttentionRow[],
  limit = 5
): ControlEffectivenessSummary => {
  const counts = { effective: 0, partiallyEffective: 0, ineffective: 0 };
  for (const group of groups) {
    if (group.effectiveness === 'EFFECTIVE') counts.effective += group.count;
    else if (group.effectiveness === 'PARTIALLY_EFFECTIVE') counts.partiallyEffective += group.count;
    else if (group.effectiveness === 'INEFFECTIVE') counts.ineffective += group.count;
  }

  const needsAttention: ControlAttentionItem[] = attentionRows
    .filter((row) => row.effectiveness === 'INEFFECTIVE' || row.effectiveness === 'PARTIALLY_EFFECTIVE')
    .sort((a, b) => {
      const aWeight = a.effectiveness === 'INEFFECTIVE' ? 0 : 1;
      const bWeight = b.effectiveness === 'INEFFECTIVE' ? 0 : 1;
      return aWeight - bWeight || b.createdAt.getTime() - a.createdAt.getTime();
    })
    .slice(0, limit)
    .map((row) => ({
      id: row.id,
      incidentId: row.incidentId,
      incidentTitle: row.incidentTitle,
      controlType: row.controlType,
      effectiveness: row.effectiveness as 'INEFFECTIVE' | 'PARTIALLY_EFFECTIVE',
      failureReason: row.failureReason,
      requiredImprovement: row.requiredImprovement,
    }));

  return {
    total: counts.effective + counts.partiallyEffective + counts.ineffective,
    counts,
    needsAttention,
  };
};

// ──────────────────────────────────────────────────────────────────────────
// 6. Severity Corrections
// ──────────────────────────────────────────────────────────────────────────

const SEVERITY_RANK: Record<string, number> = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
const isSeverity = (value: unknown): value is string =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(SEVERITY_RANK, value);

export interface SeverityCorrectionRow {
  incidentId: number;
  incidentTitle: string;
  incidentStatus: string;
  changes: string | null; // the audit log's JSON text, e.g. {"severity":{"from":"MEDIUM","to":"HIGH"}}
  createdAt: Date;
}

export interface SeverityChange {
  incidentId: number;
  title: string;
  from: string;
  to: string;
  date: string; // ISO timestamp
}

export interface SeverityCorrectionSummary {
  reviewedCount: number; // incidents a manager has had the chance to review
  changedCount: number; // incidents whose severity ended up different from the first rating
  raised: number; // rated too low at first
  lowered: number; // rated too high at first
  keptFirstRatingPercent: number | null; // null when nothing has been reviewed yet
  recent: SeverityChange[]; // latest individual changes, newest first
}

/** Reads {"severity":{"from":..,"to":..}} out of an audit log entry. Anything else returns null. */
const parseSeverityChange = (changes: string | null): { from: string; to: string } | null => {
  if (!changes) return null;
  try {
    const parsed: unknown = JSON.parse(changes);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const severity = (parsed as Record<string, unknown>).severity;
    if (typeof severity !== 'object' || severity === null) return null;
    const { from, to } = severity as Record<string, unknown>;
    return isSeverity(from) && isSeverity(to) && from !== to ? { from, to } : null;
  } catch {
    return null; // not valid JSON: ignore this entry
  }
};

/**
 * How often the severity chosen when an incident was reported had to be corrected by a manager.
 *
 * `notOpenCount` is the number of incidents past the first review step. Incidents corrected while
 * still waiting for review are added to it, so the changed count can never exceed the reviewed count.
 * If an incident was changed more than once, only the net result counts (Low to High to Low is no change).
 */
export const buildSeverityCorrections = (
  rows: SeverityCorrectionRow[],
  notOpenCount: number,
  recentLimit = 5
): SeverityCorrectionSummary => {
  const events: (SeverityChange & { at: number })[] = [];
  const perIncident = new Map<number, { status: string; first: string; last: string }>();

  const inOrder = [...rows].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  for (const row of inOrder) {
    const change = parseSeverityChange(row.changes);
    if (!change) continue;

    events.push({
      incidentId: row.incidentId,
      title: row.incidentTitle,
      from: change.from,
      to: change.to,
      date: row.createdAt.toISOString(),
      at: row.createdAt.getTime(),
    });

    const known = perIncident.get(row.incidentId);
    if (known) {
      known.last = change.to;
    } else {
      perIncident.set(row.incidentId, { status: row.incidentStatus, first: change.from, last: change.to });
    }
  }

  let changedCount = 0;
  let raised = 0;
  let lowered = 0;
  let correctedWhileOpen = 0;
  for (const entry of perIncident.values()) {
    if (entry.first === entry.last) continue; // changed and changed back
    changedCount += 1;
    if (SEVERITY_RANK[entry.last] > SEVERITY_RANK[entry.first]) raised += 1;
    else lowered += 1;
    if (entry.status === 'OPEN') correctedWhileOpen += 1;
  }

  const reviewedCount = notOpenCount + correctedWhileOpen;

  return {
    reviewedCount,
    changedCount,
    raised,
    lowered,
    keptFirstRatingPercent:
      reviewedCount > 0 ? Math.round(((reviewedCount - changedCount) / reviewedCount) * 100) : null,
    recent: events
      .sort((a, b) => b.at - a.at)
      .slice(0, recentLimit)
      .map(({ at: _at, ...event }) => event),
  };
};
