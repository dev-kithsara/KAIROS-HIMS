import { useEffect } from 'react';
import { ChevronRight, X } from 'lucide-react';
import type { AdminIncident } from '../types/admin.types';

interface DepartmentSummaryDialogProps {
  department: string;
  incidents: AdminIncident[];
  onClose: () => void;
  onViewIncidents: () => void;
}

export default function DepartmentSummaryDialog({
  department,
  incidents,
  onClose,
  onViewIncidents,
}: DepartmentSummaryDialogProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const openCount = incidents.filter((incident) => incident.status === 'OPEN').length;
  const criticalCount = incidents.filter((incident) => incident.severity === 'CRITICAL').length;
  const closedCount = incidents.filter((incident) => incident.status === 'CLOSED').length;
  const statusCounts = incidents.reduce<Record<string, number>>((counts, incident) => {
    counts[incident.status] = (counts[incident.status] ?? 0) + 1;
    return counts;
  }, {});
  const severityCounts = incidents.reduce<Record<string, number>>((counts, incident) => {
    counts[incident.severity] = (counts[incident.severity] ?? 0) + 1;
    return counts;
  }, {});
  const maxStatusCount = Math.max(...Object.values(statusCounts), 1);
  const maxSeverityCount = Math.max(...Object.values(severityCounts), 1);

  const renderBreakdown = (title: string, counts: Record<string, number>, maxCount: number) => (
    <div>
      <h3 className="mb-3 text-sm font-bold text-slate-900">{title}</h3>
      <div className="space-y-3">
        {Object.entries(counts).length === 0 ? (
          <p className="text-sm text-slate-500">No incidents to summarize.</p>
        ) : Object.entries(counts).map(([label, count]) => (
          <div key={label}>
            <div className="mb-1 flex justify-between gap-3 text-sm">
              <span className="font-medium text-slate-600">{label.replaceAll('_', ' ')}</span>
              <span className="font-semibold text-slate-900">{count}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-700"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="department-summary-title"
        className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <h2 id="department-summary-title" className="text-lg font-bold text-slate-900">
            {department} incident summary
          </h2>
          <button
            type="button"
            aria-label="Close department summary"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </header>

        <div className="space-y-7 p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total', value: incidents.length },
              { label: 'Open', value: openCount },
              { label: 'Critical', value: criticalCount },
              { label: 'Closed', value: closedCount },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {renderBreakdown('By status', statusCounts, maxStatusCount)}
            {renderBreakdown('By severity', severityCounts, maxSeverityCount)}
          </div>
        </div>

        <footer className="flex flex-col-reverse gap-3 border-t border-slate-100 px-6 py-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onViewIncidents}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            View department incidents
            <ChevronRight size={16} />
          </button>
        </footer>
      </section>
    </div>
  );
}
