// frontend/src/features/manager/pages/ManagerAnalytics.tsx

import React, { Component, type ErrorInfo, type ReactNode, useState, useEffect } from 'react';
import { managerApi } from '../api/manager.api';
import type { ManagerAnalyticsData } from '../api/manager.api';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Clock,
  TrendingUp,
  RefreshCw,
  AlertTriangle,
  FolderKanban,
  Layers,
  Hourglass,
  ShieldCheck,
  ArrowUpDown,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';

// ── In-Component Error Boundary ───────────────────────────────────────────
interface ErrorBoundaryProps {
  children: ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AnalyticsErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Analytics Crash Caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-8 text-center max-w-xl mx-auto my-12">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-rose-900">Analytics Rendering Interrupted</h3>
          <p className="text-xs text-rose-700 mt-1 mb-4">
            A chart rendering exception occurred. The application recovered safely without crashing the dashboard.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 bg-rose-600 text-white text-xs font-semibold rounded-lg hover:bg-rose-700"
          >
            Retry Analytics View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── Main Analytics View ───────────────────────────────────────────────────
export const ManagerAnalytics: React.FC = () => {
  const [data, setData] = useState<ManagerAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [trendView, setTrendView] = useState<'monthly' | 'weekly'>('monthly');

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      setIsError(false);
      const res = await managerApi.getAnalytics();
      setData(res);
    } catch (err: any) {
      console.error('Failed to load manager analytics:', err);
      setIsError(true);
      setErrorMessage(
        err.response?.data?.message || 'Unable to retrieve department analytics at this time.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Aggregating Clinical Governance Metrics...
        </p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-lg mx-auto my-12 shadow-sm">
        <AlertOctagon className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900">Analytics Unavailable</h3>
        <p className="text-xs text-slate-600 mt-1 mb-5">{errorMessage}</p>
        <button
          onClick={fetchAnalytics}
          className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 inline-flex items-center gap-2 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reconnect Analytics Engine
        </button>
      </div>
    );
  }

  // Safe Fallback Numbers
  const summary = data.summary ?? {
    totalIncidents: 0,
    openTriage: 0,
    criticalSeverity: 0,
    closedResolved: 0,
    avgResolutionDays: 0,
  };

  // Color Maps
  const SEVERITY_COLORS: Record<string, string> = {
    CRITICAL: '#E11D48',
    HIGH: '#F97316',
    MEDIUM: '#FBBF24',
    LOW: '#10B981',
  };

  // Incident Frequency Trends
  const trend = data.incidentTrend;
  const trendPoints = trend ? trend[trendView] : [];
  const trendNow = trendPoints.length > 0 ? trendPoints[trendPoints.length - 1] : null;
  const trendPrevious = trendPoints.length > 1 ? trendPoints[trendPoints.length - 2] : null;
  const trendHasData = trendPoints.some((point) => point.count > 0);
  const trendUnit = trendView === 'monthly' ? 'month' : 'week';

  // Time to Resolution
  const resolution = data.resolutionTime;
  const resolutionChartData = (resolution?.bySeverity ?? []).map((item) => ({
    name: item.severity,
    avgDays: item.avgDays,
  }));

  // Root Cause Distribution
  const rootCauses = data.rootCauses;

  // Open Incidents Ageing, Control Effectiveness, Severity Corrections
  const ageing = data.openAgeing;
  const controls = data.controlEffectiveness;
  const corrections = data.severityCorrections;

  const titleCase = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();
  const STATUS_LABELS: Record<string, string> = {
    OPEN: 'Awaiting triage',
    ACCEPTED: 'Accepted',
    INVESTIGATING: 'Investigating',
    PENDING_ACTION: 'Pending action',
    UNDER_REVIEW: 'Under review',
  };
  const BAND_STYLES: Record<'ON_TRACK' | 'DUE_SOON' | 'OVERDUE', { label: string; pill: string }> = {
    ON_TRACK: { label: 'On track', pill: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    DUE_SOON: { label: 'Due soon', pill: 'bg-amber-100 text-amber-800 border-amber-300' },
    OVERDUE: { label: 'Overdue', pill: 'bg-rose-100 text-rose-800 border-rose-300' },
  };
  const controlPercent = (count: number) =>
    controls && controls.total > 0 ? Math.round((count / controls.total) * 100) : 0;

  return (
    <AnalyticsErrorBoundary>
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Department Clinical Risk Analytics
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Real-time clinical incident distribution, resolution velocity, and barrier effectiveness.
            </p>
          </div>
          <button
            onClick={fetchAnalytics}
            className="px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 text-xs font-semibold hover:bg-slate-50 shadow-sm flex items-center gap-1.5 self-start"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" /> Refresh Data
          </button>
        </div>

        {/* ── KPI Metric Cards ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Total Incidents */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Reports</span>
              <FolderKanban className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{summary.totalIncidents ?? 0}</p>
            <p className="text-[11px] text-slate-500 mt-1">Logged across department</p>
          </div>

          {/* Open Triage */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Open Triage</span>
              <Activity className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-blue-600 mt-2">{summary.openTriage ?? 0}</p>
            <p className="text-[11px] text-slate-500 mt-1">Awaiting manager acceptance</p>
          </div>

          {/* Critical Severity */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Critical Risk</span>
              <AlertOctagon className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl font-black text-rose-600 mt-2">{summary.criticalSeverity ?? 0}</p>
            <p className="text-[11px] text-slate-500 mt-1">Sentinel / High impact</p>
          </div>

          {/* Closed / Resolved */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Closed Cases</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-emerald-600 mt-2">{summary.closedResolved ?? 0}</p>
            <p className="text-[11px] text-slate-500 mt-1">3-Gate validated closure</p>
          </div>

          {/* Average Resolution Time */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Resolution Velocity</span>
              <Clock className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-2xl font-black text-purple-600 mt-2">
              {summary.avgResolutionDays ?? 0} <span className="text-xs font-medium text-slate-500">days</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Average incident lifecycle</p>
          </div>
        </div>

        {/* ── Incident Frequency Trends ────────────────────────────────────── */}
        {trend && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" /> Incident Frequency Trends
              </h3>
              <div
                role="group"
                aria-label="Trend period"
                className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              >
                {(['monthly', 'weekly'] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setTrendView(view)}
                    aria-pressed={trendView === view}
                    className={`px-3 py-1 text-[11px] font-semibold rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      trendView === view
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {view === 'monthly' ? 'Monthly' : 'Weekly'}
                  </button>
                ))}
              </div>
            </div>

            {trendNow && trendPrevious && (
              <p className="text-xs text-slate-600">
                <span className="font-bold text-slate-900">{trendNow.count}</span> reported this {trendUnit} so
                far, {trendPrevious.count} last {trendUnit}.
              </p>
            )}

            {!trendHasData ? (
              <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                No incidents were reported in this period.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendPoints} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      interval="preserveStartEnd"
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip
                      labelFormatter={(label: any) => (trendView === 'weekly' ? `Week of ${label}` : label)}
                      formatter={(val: any) => [`${val} incidents`, 'Reported']}
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderRadius: '8px',
                        border: 'none',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#4F46E5"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#4F46E5' }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {/* ── Time to Resolution + Root Cause Distribution ─────────────────── */}
        {(resolution || rootCauses) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {resolution && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-600" /> Time to Resolution
                  </h3>
                  <span className="text-xs text-slate-400">Closed incidents</span>
                </div>

                {resolution.closedCount === 0 ? (
                  <div className="h-48 flex items-center justify-center text-center text-xs text-slate-400">
                    No closed incidents yet. Resolution times appear once incidents are closed.
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-600">
                      Average days from report to closure, based on{' '}
                      <span className="font-bold text-slate-900">{resolution.closedCount}</span> closed{' '}
                      {resolution.closedCount === 1 ? 'incident' : 'incidents'}.
                    </p>

                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={resolutionChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                          <Tooltip
                            formatter={(val: any) => [`${val} days`, 'Average']}
                            contentStyle={{
                        backgroundColor: '#0F172A',
                        borderRadius: '8px',
                        border: 'none',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                          />
                          <Bar dataKey="avgDays" radius={[4, 4, 0, 0]}>
                            {resolutionChartData.map((entry, index) => (
                              <Cell
                                key={`ttr-cell-${index}`}
                                fill={SEVERITY_COLORS[entry.name] || '#3B82F6'}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-center">
                      {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((sev) => {
                        const row = resolution.bySeverity.find((s) => s.severity === sev);
                        return (
                          <div key={sev} className="p-2 rounded bg-slate-50 text-[11px]">
                            <span className="font-semibold block" style={{ color: SEVERITY_COLORS[sev] }}>
                              {sev}
                            </span>
                            <span className="text-sm font-bold text-slate-800">
                              {row ? `${row.avgDays} d` : '-'}
                            </span>
                            <span className="block text-slate-500">
                              {row ? `median ${row.medianDays} d` : 'none closed'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {resolution.slowest.length > 0 && (
                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-xs font-semibold text-slate-700 mb-1">Slowest to close</p>
                        <ul className="divide-y divide-slate-100">
                          {resolution.slowest.map((item) => (
                            <li key={item.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                              <Link
                                to={`/incidents/${item.id}`}
                                className="font-medium text-indigo-600 hover:text-indigo-700 truncate"
                              >
                                {item.title}
                              </Link>
                              <span className="shrink-0 text-slate-600 tabular-nums">{item.days} days</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {rootCauses && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600" /> Root Cause Distribution
                  </h3>
                  <span className="text-xs text-slate-400">From investigations</span>
                </div>

                {rootCauses.recordedCount === 0 ? (
                  <div className="h-48 flex items-center justify-center text-center text-xs text-slate-400">
                    No root causes recorded yet. They appear after investigators submit their findings.
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-600">
                      <span className="font-bold text-slate-900">{rootCauses.recordedCount}</span> of{' '}
                      {rootCauses.investigatedCount} investigated incidents have a root cause recorded.
                    </p>

                    <div
                      className="w-full"
                      style={{ height: Math.max(160, rootCauses.items.length * 36 + 24) }}
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={rootCauses.items}
                          layout="vertical"
                          margin={{ top: 0, right: 28, left: 0, bottom: 0 }}
                        >
                          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                          <YAxis
                            type="category"
                            dataKey="category"
                            width={140}
                            tick={{ fontSize: 11, fill: '#64748B' }}
                          />
                          <Tooltip
                            formatter={(val: any) => [`${val} incidents`, 'Root cause']}
                            contentStyle={{
                        backgroundColor: '#0F172A',
                        borderRadius: '8px',
                        border: 'none',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                          />
                          <Bar
                            dataKey="count"
                            fill="#6366F1"
                            radius={[0, 4, 4, 0]}
                            label={{ position: 'right', fontSize: 11, fill: '#475569' }}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Open Incidents Ageing ────────────────────────────────────────── */}
        {ageing && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Hourglass className="w-4 h-4 text-indigo-600" /> Open Incidents Ageing
              </h3>
              <span className="text-xs text-slate-400">Days open since reported</span>
            </div>

            {ageing.openCount === 0 ? (
              <div className="h-32 flex items-center justify-center text-center text-xs text-slate-400">
                No open incidents. Everything reported has been closed or rejected.
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-600">
                  <span className="font-bold text-slate-900">{ageing.openCount}</span> open{' '}
                  {ageing.openCount === 1 ? 'incident' : 'incidents'}. Target days to resolve:{' '}
                  {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
                    .filter((sev) => ageing.slaDays[sev] !== undefined)
                    .map((sev) => `${titleCase(sev)} ${ageing.slaDays[sev]}`)
                    .join(', ')}
                  .
                </p>

                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: 'On track', count: ageing.counts.onTrack, color: '#10B981' },
                    { label: 'Due soon', count: ageing.counts.dueSoon, color: '#F59E0B' },
                    { label: 'Overdue', count: ageing.counts.overdue, color: '#E11D48' },
                  ].map((tile) => (
                    <div key={tile.label} className="p-3 rounded bg-slate-50">
                      <span className="text-[11px] font-semibold block" style={{ color: tile.color }}>
                        {tile.label}
                      </span>
                      <span className="text-2xl font-bold text-slate-800">{tile.count}</span>
                    </div>
                  ))}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <th className="p-3">Incident</th>
                        <th className="p-3">Severity</th>
                        <th className="p-3">Stage</th>
                        <th className="p-3">Open for</th>
                        <th className="p-3">Target</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ageing.oldest.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="p-3">
                            <Link
                              to={`/incidents/${item.id}`}
                              className="font-semibold text-indigo-600 hover:text-indigo-700"
                            >
                              {item.title}
                            </Link>
                          </td>
                          <td className="p-3 font-semibold" style={{ color: SEVERITY_COLORS[item.severity] }}>
                            {titleCase(item.severity)}
                          </td>
                          <td className="p-3 text-slate-600">
                            {STATUS_LABELS[item.status] ?? titleCase(item.status.replace(/_/g, ' '))}
                          </td>
                          <td className="p-3 font-semibold text-slate-800 tabular-nums">{item.ageDays} d</td>
                          <td className="p-3 text-slate-600 tabular-nums">{item.slaDays} d</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${BAND_STYLES[item.band].pill}`}
                            >
                              {BAND_STYLES[item.band].label}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {ageing.openCount > ageing.oldest.length && (
                  <p className="text-[11px] text-slate-400">
                    Showing the {ageing.oldest.length} most overdue of {ageing.openCount} open incidents.
                  </p>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Control Effectiveness + Severity Corrections ─────────────────── */}
        {(controls || corrections) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {controls && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-600" /> Control Effectiveness
                  </h3>
                  <span className="text-xs text-slate-400">Safeguards put in place</span>
                </div>

                {controls.total === 0 ? (
                  <div className="h-40 flex items-center justify-center text-center text-xs text-slate-400">
                    No controls recorded yet. They appear once controls are added to incidents.
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-600">
                      <span className="font-bold text-slate-900">{controls.total}</span>{' '}
                      {controls.total === 1 ? 'control' : 'controls'} recorded across your incidents.
                    </p>

                    <div
                      role="img"
                      aria-label={`Effective ${controlPercent(controls.counts.effective)} percent, partially effective ${controlPercent(controls.counts.partiallyEffective)} percent, ineffective ${controlPercent(controls.counts.ineffective)} percent`}
                      className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
                    >
                      <div
                        className="bg-emerald-500"
                        style={{ width: `${(controls.counts.effective / controls.total) * 100}%` }}
                      />
                      <div
                        className="bg-amber-400"
                        style={{ width: `${(controls.counts.partiallyEffective / controls.total) * 100}%` }}
                      />
                      <div
                        className="bg-rose-500"
                        style={{ width: `${(controls.counts.ineffective / controls.total) * 100}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      {[
                        { label: 'Effective', count: controls.counts.effective, color: '#10B981' },
                        { label: 'Partially effective', count: controls.counts.partiallyEffective, color: '#D97706' },
                        { label: 'Ineffective', count: controls.counts.ineffective, color: '#E11D48' },
                      ].map((tile) => (
                        <div key={tile.label} className="p-2 rounded bg-slate-50 text-[11px]">
                          <span className="font-semibold block" style={{ color: tile.color }}>
                            {tile.label}
                          </span>
                          <span className="text-sm font-bold text-slate-800">{tile.count}</span>
                          <span className="block text-slate-500">{controlPercent(tile.count)}%</span>
                        </div>
                      ))}
                    </div>

                    {controls.needsAttention.length > 0 && (
                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-xs font-semibold text-slate-700 mb-1">Needs attention</p>
                        <ul className="divide-y divide-slate-100">
                          {controls.needsAttention.map((item) => (
                            <li key={item.id} className="py-2 space-y-0.5 text-xs">
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-semibold text-slate-800 truncate">{item.controlType}</span>
                                <span
                                  className={`shrink-0 px-2 py-0.5 rounded-full border text-[11px] font-semibold ${
                                    item.effectiveness === 'INEFFECTIVE'
                                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                                      : 'bg-amber-100 text-amber-800 border-amber-300'
                                  }`}
                                >
                                  {item.effectiveness === 'INEFFECTIVE' ? 'Ineffective' : 'Partially effective'}
                                </span>
                              </div>
                              {(item.failureReason || item.requiredImprovement) && (
                                <p className="text-slate-500">
                                  {item.failureReason
                                    ? `Why: ${item.failureReason}`
                                    : `Improvement needed: ${item.requiredImprovement}`}
                                </p>
                              )}
                              <Link
                                to={`/incidents/${item.incidentId}`}
                                className="block truncate text-indigo-600 hover:text-indigo-700"
                              >
                                {item.incidentTitle}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {corrections && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <ArrowUpDown className="w-4 h-4 text-indigo-600" /> Severity Corrections
                  </h3>
                  <span className="text-xs text-slate-400">After manager review</span>
                </div>

                {corrections.reviewedCount === 0 ? (
                  <div className="h-40 flex items-center justify-center text-center text-xs text-slate-400">
                    No incidents have been reviewed yet.
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="text-xs text-slate-600">Incidents that kept their first severity rating</p>
                      <p className="mt-1 flex items-baseline gap-2">
                        <span className="text-4xl font-bold text-slate-900 tabular-nums">
                          {corrections.keptFirstRatingPercent ?? 0}%
                        </span>
                        <span className="text-xs text-slate-500">
                          {corrections.reviewedCount - corrections.changedCount} of {corrections.reviewedCount}{' '}
                          reviewed
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="p-3 rounded bg-slate-50">
                        <span className="text-[11px] font-semibold block text-rose-600">Raised</span>
                        <span className="text-2xl font-bold text-slate-800">{corrections.raised}</span>
                        <span className="block text-[11px] text-slate-500">rated too low at first</span>
                      </div>
                      <div className="p-3 rounded bg-slate-50">
                        <span className="text-[11px] font-semibold block text-sky-600">Lowered</span>
                        <span className="text-2xl font-bold text-slate-800">{corrections.lowered}</span>
                        <span className="block text-[11px] text-slate-500">rated too high at first</span>
                      </div>
                    </div>

                    {corrections.recent.length > 0 ? (
                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-xs font-semibold text-slate-700 mb-1">Recent changes</p>
                        <ul className="divide-y divide-slate-100">
                          {corrections.recent.map((item) => (
                            <li
                              key={`${item.incidentId}-${item.date}`}
                              className="py-2 flex items-center justify-between gap-3 text-xs"
                            >
                              <Link
                                to={`/incidents/${item.incidentId}`}
                                className="font-medium text-indigo-600 hover:text-indigo-700 truncate"
                              >
                                {item.title}
                              </Link>
                              <span className="shrink-0 flex items-center gap-1.5 text-slate-600">
                                <span className="font-semibold" style={{ color: SEVERITY_COLORS[item.from] }}>
                                  {titleCase(item.from)}
                                </span>
                                <ArrowRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
                                <span className="font-semibold" style={{ color: SEVERITY_COLORS[item.to] }}>
                                  {titleCase(item.to)}
                                </span>
                                <span className="ml-1 text-slate-400">
                                  {new Date(item.date).toLocaleDateString()}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No severity rating has been changed so far.</p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </AnalyticsErrorBoundary>
  );
};

export default ManagerAnalytics;