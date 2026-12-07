import { useState } from 'react';
import { X } from 'lucide-react';
import { ROLE_LABELS, type AdminUser, type SystemRole } from '../types/admin.types';
import { useAdminUsers, useUpdateUserRole } from '../hooks/useAdmin';

const ROLE_OPTIONS: SystemRole[] = [
  'ADMIN',
  'MANAGER',
  'INVESTIGATOR',
  'ACTION_OWNER',
  'STAFF',
];

export default function UsersTab() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<SystemRole | 'ALL'>('ALL');
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<SystemRole>('STAFF');

  const { data: users = [], isLoading } = useAdminUsers();
  const updateRoleMutation = useUpdateUserRole();

  const filteredUsers = users.filter((user) => {
    const text = search.trim().toLowerCase();
    const matchesSearch =
      !text ||
      user.name.toLowerCase().includes(text) ||
      user.email.toLowerCase().includes(text);
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const openEditModal = (user: AdminUser) => {
    setEditingUser(user);
    setSelectedRole(user.role);
  };

  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    updateRoleMutation.mutate(
      { userId: editingUser.id, role: selectedRole },
      {
        onSuccess: () => {
          setEditingUser(null);
        },
      }
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">User access management</h2>
          <p className="text-sm text-slate-500">
            Assign role-based permissions and monitor enterprise department access.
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
            onChange={(e) => setRoleFilter(e.target.value as SystemRole | 'ALL')}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-700"
          >
            <option value="ALL">All roles</option>
            {ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        {isLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading user directory...</p>
        ) : (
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
                        {ROLE_LABELS[user.role] ?? user.role}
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
                      <button
                        type="button"
                        onClick={() => openEditModal(user)}
                        className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 font-semibold text-blue-900 hover:bg-blue-100"
                      >
                        Edit role
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditingUser(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Update user role</h3>
                <p className="text-xs text-slate-500">{editingUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="mt-5 space-y-4">
              <div>
                <p className="text-sm font-medium text-slate-700">User</p>
                <p className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800">
                  {editingUser.name} ({editingUser.department})
                </p>
              </div>

              <label className="block text-sm font-medium text-slate-700">
                Assigned Governance Role
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as SystemRole)}
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]} ({role})
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateRoleMutation.isPending}
                  className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {updateRoleMutation.isPending ? 'Saving...' : 'Save role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
