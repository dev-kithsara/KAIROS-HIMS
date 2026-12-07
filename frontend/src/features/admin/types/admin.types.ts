export type SystemRole = 'ADMIN' | 'MANAGER' | 'INVESTIGATOR' | 'ACTION_OWNER' | 'STAFF';

export const ROLE_LABELS: Record<SystemRole, string> = {
  ADMIN: 'System Admin',
  MANAGER: 'Department Manager',
  INVESTIGATOR: 'Investigator',
  ACTION_OWNER: 'Action Owner',
  STAFF: 'Staff Reporter',
};

export interface OverviewStats {
  totalIncidents: number;
  openIncidents: number;
  criticalIncidents: number;
  activeUsers: number;
  departments: number;
}

export interface DepartmentSummary {
  id: number;
  name: string;
  incidentCount: number;
}

export interface AdminDashboardData {
  stats: OverviewStats;
  departmentSummaries: DepartmentSummary[];
}

export interface Department {
  id: number;
  name: string;
  description: string;
  userCount: number;
  incidentCount: number;
  isActive: boolean;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: SystemRole;
  departmentId: number;
  department: string;
  isActive: boolean;
}

export interface AuditLogEntry {
  id: string | number;
  timestamp: string;
  activity: string;
  category: string;
  performedByName: string;
  performedByEmail: string;
  performedByRole: string;
  target: string;
}

export type AdminIncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AdminIncidentStatus =
  | 'OPEN'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'INVESTIGATING'
  | 'PENDING_ACTION'
  | 'UNDER_REVIEW'
  | 'CLOSED';

export interface AdminIncident {
  id: number;
  title: string;
  department: string;
  severity: AdminIncidentSeverity;
  status: AdminIncidentStatus;
  createdAt: string;
}
