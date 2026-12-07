import { useMemo, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { useAdminAuditLogs } from '../hooks/useAdmin';

const toCsvCell = (value: string) => `"${value.replaceAll('"', '""')}"`;

export default function AuditLogTab() {
  const [activityType, setActivityType] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const { data: auditLogs = [], isLoading } = useAdminAuditLogs();

  const categories = useMemo(
    () => [...new Set(auditLogs.map((entry) => entry.category))],
    [auditLogs]
  );

  const entries = useMemo(
    () =>
      auditLogs.filter((entry) => {
        const date = entry.timestamp.slice(0, 10);
        return (
          (activityType === 'ALL' || entry.category === activityType) &&
          (!fromDate || date >= fromDate) &&
          (!toDate || date <= toDate)
        );
      }),
    [auditLogs, activityType, fromDate, toDate]
  );

  const exportCsv = () => {
    const rows = [
      ['Time', 'Activity', 'Performed by', 'Email', 'Role', 'Target', 'Category'],
      ...entries.map((entry) => [
        new Date(entry.timestamp).toLocaleString(),
        entry.activity,
        entry.performedByName,
        entry.performedByEmail,
        entry.performedByRole,
        entry.target,
        entry.category,
      ]),
    ];
    const csv = rows.map((row) => row.map(toCsvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'admin-audit-log.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900">Security &amp; activity audit</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Check size={14} />
              Immutable log trail
            </span>
          </div>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">
            A record of important governance actions that change user roles, incidents, workflows, and hospital departments.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={entries.length === 0}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[minmax(0,1fr)_165px_165px]">
        <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
          Activity type
          <select
            value={activityType}
            onChange={(event) => setActivityType(event.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-slate-700 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          >
            <option value="ALL">All important activity</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
          From
          <input
            type="date"
            value={fromDate}
            max={toDate || undefined}
            onChange={(event) => setFromDate(event.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-slate-700 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          />
        </label>
        <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
          To
          <input
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(event) => setToDate(event.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-slate-700 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          />
        </label>
      </div>

      <div className="mt-5 overflow-x-auto">
        {isLoading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading audit logs...</p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-600">
                <th className="px-3 py-3 font-bold">Time</th>
                <th className="px-3 py-3 font-bold">Activity</th>
                <th className="px-3 py-3 font-bold">Performed by</th>
                <th className="px-3 py-3 font-bold">Target</th>
                <th className="px-3 py-3 font-bold">Category</th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-10 text-center text-slate-500">
                    No audit entries match these filters.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.id} className="border-b border-slate-100 last:border-0">
                    <td className="whitespace-nowrap px-3 py-4 text-slate-700">
                      {new Date(entry.timestamp).toLocaleString()}
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-semibold text-slate-900">{entry.activity}</p>
                      <p className="mt-1 text-xs text-slate-500">{entry.category}</p>
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-medium text-slate-900">{entry.performedByName}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {entry.performedByEmail} · {entry.performedByRole}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        {entry.target}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900">
                        {entry.category}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
