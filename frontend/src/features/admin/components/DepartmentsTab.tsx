import { mockDepartments } from '../mock/adminMockData';

export default function DepartmentsTab() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Department management</h2>
        <button className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
          Create department
        </button>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="py-3 pr-4 font-bold">Department</th>
              <th className="py-3 pr-4 font-bold">Description</th>
              <th className="py-3 pr-4 font-bold">Users</th>
              <th className="py-3 pr-4 font-bold">Incidents</th>
              <th className="py-3 pr-4 font-bold">Status</th>
              <th className="py-3 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {mockDepartments.map((dept) => (
              <tr key={dept.id} className="border-b border-slate-100 last:border-0">
                <td className="py-3 pr-4 font-medium text-slate-800">{dept.name}</td>
                <td className="py-3 pr-4 text-slate-600">{dept.description}</td>
                <td className="py-3 pr-4 text-slate-600">{dept.userCount}</td>
                <td className="py-3 pr-4 text-slate-600">{dept.incidentCount}</td>
                <td className="py-3 pr-4 text-slate-600">
                  {dept.isActive ? 'Active' : 'Inactive'}
                </td>
                <td className="py-3">
                  <button className="mr-3 font-semibold text-blue-700 hover:underline">
                    Edit
                  </button>
                  <button className="font-semibold text-red-600 hover:underline">
                    Deactivate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}