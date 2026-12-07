import { useState } from 'react';
import { Building2, X } from 'lucide-react';
import { useAdminDepartments, useCreateDepartment } from '../hooks/useAdmin';

export default function DepartmentsTab() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [departmentName, setDepartmentName] = useState('');

  const { data: departments = [], isLoading } = useAdminDepartments();
  const createDepartmentMutation = useCreateDepartment();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = departmentName.trim();
    if (trimmed.length < 2) return;

    createDepartmentMutation.mutate(trimmed, {
      onSuccess: () => {
        setDepartmentName('');
        setIsModalOpen(false);
      },
    });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Department management</h2>
          <p className="text-sm text-slate-500">
            Hospital units registered in the clinical governance directory.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <Building2 size={16} />
          Create department
        </button>
      </div>

      <div className="mt-6 overflow-x-auto">
        {isLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading departments...</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-3 pr-4 font-bold">Department</th>
                <th className="py-3 pr-4 font-bold">Description</th>
                <th className="py-3 pr-4 font-bold">Users</th>
                <th className="py-3 pr-4 font-bold">Incidents</th>
                <th className="py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No departments found.
                  </td>
                </tr>
              ) : (
                departments.map((dept) => (
                  <tr key={dept.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-medium text-slate-800">{dept.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{dept.description}</td>
                    <td className="py-3 pr-4 text-slate-600">{dept.userCount}</td>
                    <td className="py-3 pr-4 text-slate-600">{dept.incidentCount}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        {dept.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900">Register hospital department</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Department Name
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  placeholder="e.g. Pediatrics Ward"
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createDepartmentMutation.isPending || departmentName.trim().length < 2}
                  className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {createDepartmentMutation.isPending ? 'Creating...' : 'Create department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
