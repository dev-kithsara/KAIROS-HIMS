export type UserRole = 'Action Owner' | 'Investigator' | 'Department Manager'| 'Staff Reporter';

export interface OverviewStats {
    totalIncidents: number;
    openIncidents: number;
    criticalIncidents: number;
    activeUsers: number;
    departments: number;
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
    role: UserRole;
    department: string;
    isActive: boolean;
}

export interface AuditLogEntry {
  id: number;
  timestamp: string;
  activity: string;
  category: string;
  performedByName: string;
  performedByEmail: string;
  performedByRole: string;
  target: string;
}
