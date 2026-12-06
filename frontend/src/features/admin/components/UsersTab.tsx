import { useState } from 'react';
import { Users } from 'lucide-react';
import { mockUsers } from '../mock/adminMockData';
import type { UserRole } from '../types/admin.types';

const ROLE_OPTIONS: UserRole[] = [
  'Action Owner',
  'Investigator',
  'Department Manager',
  'Staff Reporter',
];

export default function UsersTab() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');

  const filteredUsers = mockUsers.filter((user) => {
    const text = search.toLowerCase();
    const matchesSearch =
      user.name.toLowerCase().includes(text) ||
      user.email.toLowerCase().includes(text);
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">User access management</h2>
          <p className="text-sm text-slate-500">
            Assign role-based permissions and department access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-700"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | 'ALL')}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-700"
          >
            <option value="ALL">All roles</option>
            {ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          <button className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
            <Users size={16} />
            Create user
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="py-3 pr-4 font-bold">Name</th>
              <th className="py-3 pr-4 font-bold">Email</th>
              <th className="py-3 pr-4 font-bold">Role</th>
              <th className="py-3 pr-4 font-bold">Department</th>
              <th className="py-3 pr-4 font-bold">Status</th>
              <th className="py-3 font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  No users found.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 font-semibold text-slate-800">{user.name}</td>
                  <td className="py-3 pr-4 text-slate-600">{user.email}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-900">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{user.department}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        user.isActive
                          ? 'bg-green-50 text-green-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3">
                    <button className="mr-3 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 font-semibold text-blue-900 hover:bg-blue-100">
                      Edit access
                    </button>
                    <button className="font-semibold text-red-600 hover:underline">
                      Deactivate
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}