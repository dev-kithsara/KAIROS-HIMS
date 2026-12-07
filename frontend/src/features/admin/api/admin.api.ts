import { apiClient } from '../../../shared/api/axios';
import type {
  AdminDashboardData,
  AdminIncident,
  AdminUser,
  AuditLogEntry,
  Department,
  SystemRole,
} from '../types/admin.types';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface RawDashboardResponse {
  kpis: {
    totalIncidents: number;
    activeIncidents: number;
    criticalUnresolved: number;
    registeredPersonnel: number;
    activeDepartments: number;
  };
  departmentSummaries: Array<{
    id: number;
    name: string;
    incidentCount: number;
  }>;
}

interface RawDepartmentResponse {
  id: number;
  name: string;
  _count?: {
    users: number;
    incidents: number;
  };
}

interface RawUserResponse {
  id: number;
  name: string;
  email: string;
  role: SystemRole;
  departmentId: number;
  department?: {
    id: number;
    name: string;
  } | null;
}

interface RawIncidentResponse {
  id: number;
  title: string;
  severity: AdminIncident['severity'];
  status: AdminIncident['status'];
  createdAt: string;
  department?: {
    id: number;
    name: string;
  } | null;
}

export const adminApi = {
  async getDashboard(): Promise<AdminDashboardData> {
    const res = await apiClient.get<ApiResponse<RawDashboardResponse>>('/admin/dashboard');
    const raw = res.data.data;

    return {
      stats: {
        totalIncidents: raw.kpis.totalIncidents,
        openIncidents: raw.kpis.activeIncidents,
        criticalIncidents: raw.kpis.criticalUnresolved,
        activeUsers: raw.kpis.registeredPersonnel,
        departments: raw.kpis.activeDepartments,
      },
      departmentSummaries: raw.departmentSummaries ?? [],
    };
  },

  async getDepartments(): Promise<Department[]> {
    const res = await apiClient.get<ApiResponse<RawDepartmentResponse[]>>('/admin/departments');
    return res.data.data.map((dept) => ({
      id: dept.id,
      name: dept.name,
      description: 'Active hospital unit',
      userCount: dept._count?.users ?? 0,
      incidentCount: dept._count?.incidents ?? 0,
      isActive: true,
    }));
  },

  async createDepartment(name: string): Promise<Department> {
    const res = await apiClient.post<ApiResponse<RawDepartmentResponse>>('/admin/departments', {
      name,
    });
    const dept = res.data.data;
    return {
      id: dept.id,
      name: dept.name,
      description: 'Active hospital unit',
      userCount: 0,
      incidentCount: 0,
      isActive: true,
    };
  },

  async getUsers(): Promise<AdminUser[]> {
    const res = await apiClient.get<ApiResponse<RawUserResponse[]>>('/admin/users');
    return res.data.data.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      departmentId: user.departmentId,
      department: user.department?.name ?? 'Unassigned',
      isActive: true,
    }));
  },

  async updateUserRole(userId: number, role: SystemRole): Promise<AdminUser> {
    const res = await apiClient.patch<ApiResponse<RawUserResponse>>(
      `/admin/users/${userId}/role`,
      { role }
    );
    const user = res.data.data;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      departmentId: user.departmentId,
      department: user.department?.name ?? 'Unassigned',
      isActive: true,
    };
  },

  async getIncidents(): Promise<AdminIncident[]> {
    const res = await apiClient.get<ApiResponse<RawIncidentResponse[]>>('/admin/incidents');
    return res.data.data.map((incident) => ({
      id: incident.id,
      title: incident.title,
      department: incident.department?.name ?? 'Unassigned',
      severity: incident.severity,
      status: incident.status,
      createdAt: incident.createdAt,
    }));
  },

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    const res = await apiClient.get<ApiResponse<AuditLogEntry[]>>('/admin/audit-logs');
    return res.data.data;
  },
};
