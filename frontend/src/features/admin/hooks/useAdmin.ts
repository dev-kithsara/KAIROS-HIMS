import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminApi } from '../api/admin.api';
import type { SystemRole } from '../types/admin.types';

export const ADMIN_QUERY_KEYS = {
  all: ['admin'] as const,
  dashboard: ['admin', 'dashboard'] as const,
  departments: ['admin', 'departments'] as const,
  users: ['admin', 'users'] as const,
  incidents: ['admin', 'incidents'] as const,
  auditLogs: ['admin', 'audit-logs'] as const,
};

export function useAdminDashboard() {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.dashboard,
    queryFn: adminApi.getDashboard,
  });
}

export function useAdminDepartments() {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.departments,
    queryFn: adminApi.getDepartments,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => adminApi.createDepartment(name),
    onSuccess: (created) => {
      toast.success(`Department "${created.name}" registered successfully.`);
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.all });
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.users,
    queryFn: adminApi.getUsers,
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: SystemRole }) =>
      adminApi.updateUserRole(userId, role),
    onSuccess: (updated) => {
      toast.success(`Updated ${updated.name}'s role to ${updated.role}.`);
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.all });
    },
  });
}

export function useAdminIncidents() {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.incidents,
    queryFn: adminApi.getIncidents,
  });
}

export function useAdminAuditLogs() {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.auditLogs,
    queryFn: adminApi.getAuditLogs,
  });
}
