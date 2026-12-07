import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type {
  AdminIncidentSeverity,
  AdminIncidentStatus,
} from '../types/admin.types';
import { useAdminDepartments, useAdminIncidents } from '../hooks/useAdmin';

const SEVERITIES: AdminIncidentSeverity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES: AdminIncidentStatus[] = [
  'OPEN',
  'ACCEPTED',
  'REJECTED',
  'INVESTIGATING',
  'PENDING_ACTION',
  'UNDER_REVIEW',
  'CLOSED',
];

interface IncidentsTabProps {
  selectedDepartment: string;
  onDepartmentChange: (department: string) => void;
}

export default function IncidentsTab({
  selectedDepartment,
  onDepartmentChange,
}: IncidentsTabProps) {
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState<AdminIncidentSeverity | 'ALL'>('ALL');
  const [status, setStatus] = useState<AdminIncidentStatus | 'ALL'>('ALL');

  const { data: allIncidents = [], isLoading } = useAdminIncidents();
  const { data: departments = [] } = useAdminDepartments();

  const incidents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allIncidents.filter((incident) => {
      const matchesSearch =
        !query ||
        String(incident.id).includes(query) ||
        incident.title.toLowerCase().includes(query);
      return (
        matchesSearch &&
        (selectedDepartment === 'ALL' || incident.department === selectedDepartment) &&
        (severity === 'ALL' || incident.severity === severity) &&
        (status === 'ALL' || incident.status === status)
      );
    });
  }, [allIncidents, selectedDepartment, search, severity, status]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Cross-department incidents</h2>
          <p className="mt-1 text-sm text-slate-500">
            Hospital-wide incident registry across all clinical and operational departments.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(170px,1fr)_minmax(180px,1fr)_minmax(130px,auto)_minmax(140px,auto)]">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search"
            aria-label="Search incidents"
            className="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          />
          <select
            value={selectedDepartment}
            onChange={(event) => onDepartmentChange(event.target.value)}
            aria-label="Filter by department"
            className="min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          >
            <option value="ALL">All departments</option>
            {departments.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={severity}
            onChange={(event) => setSeverity(event.target.value as AdminIncidentSeverity | 'ALL')}
            aria-label="Filter by severity"
            className="min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          >
            <option value="ALL">All severity</option>
            {SEVERITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as AdminIncidentStatus | 'ALL')}
            aria-label="Filter by status"
            className="min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          >
            <option value="ALL">All status</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        {isLoading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading incidents...</p>
        ) : (
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-600">
                <th className="px-3 py-3 font-bold">ID</th>
                <th className="px-3 py-3 font-bold">Incident</th>
                <th className="px-3 py-3 font-bold">Department</th>
                <th className="px-3 py-3 font-bold">Severity</th>
                <th className="px-3 py-3 font-bold">Status</th>
                <th className="px-3 py-3 font-bold">Created</th>
                <th className="px-3 py-3 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {incidents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-10 text-center text-slate-500">
                    No incidents match these filters.
                  </td>
                </tr>
              ) : (
                incidents.map((incident) => (
                  <tr key={incident.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-3 py-4 text-slate-700">{incident.id}</td>
                    <td className="px-3 py-4 font-medium text-slate-800">{incident.title}</td>
                    <td className="px-3 py-4 text-slate-700">{incident.department}</td>
                    <td className="px-3 py-4 text-slate-700">{incident.severity}</td>
                    <td className="px-3 py-4 text-slate-700">{incident.status}</td>
                    <td className="px-3 py-4 text-slate-700">
                      {new Date(incident.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-4">
                      {incident.status !== 'CLOSED' && incident.status !== 'REJECTED' ? (
                        <Link
                          to={`/manager/incidents/${incident.id}`}
                          className="font-semibold text-blue-800 hover:underline"
                        >
                          Correct
                        </Link>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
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
