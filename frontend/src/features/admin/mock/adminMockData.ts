import type {
  OverviewStats,
  Department,
  AdminUser,
  AuditLogEntry,
} from '../types/admin.types';

export const mockStats: OverviewStats = {
  totalIncidents: 96,
  openIncidents: 17,
  criticalIncidents: 24,
  activeUsers: 32,
  departments: 7,
};

export const mockDepartments: Department[] = [
  { id: 1, name: 'Cardiology', description: 'Heart care, ECG, and cardiac monitoring', userCount: 10, incidentCount: 26, isActive: true },
  { id: 2, name: 'Emergency Department', description: 'Urgent trauma and acute triage care', userCount: 4, incidentCount: 17, isActive: true },
  { id: 3, name: 'Facilities', description: 'Power, oxygen, and hospital maintenance', userCount: 4, incidentCount: 18, isActive: true },
  { id: 4, name: 'Intensive Care Unit (ICU)', description: 'Life-support and critical care', userCount: 6, incidentCount: 1, isActive: true },
  { id: 5, name: 'Laboratory', description: 'Blood, tissue, and specimen testing', userCount: 0, incidentCount: 0, isActive: true },
  { id: 6, name: 'Pharmacy', description: 'Drug dispensing and medication safety', userCount: 4, incidentCount: 17, isActive: true },
  { id: 7, name: 'Surgery', description: 'Operating theatre and invasive procedures', userCount: 4, incidentCount: 17, isActive: true },
];

export const mockUsers: AdminUser[] = [
  { id: 1, name: 'Cardiology Demo Action Owner', email: 'demo.owner.1@hospital.test', role: 'Action Owner', department: 'Cardiology', isActive: true },
  { id: 2, name: 'Cardiology Demo Investigator', email: 'demo.investigator.1@hospital.test', role: 'Investigator', department: 'Cardiology', isActive: true },
  { id: 3, name: 'Cardiology Demo Manager', email: 'demo.manager.1@hospital.test', role: 'Department Manager', department: 'Cardiology', isActive: true },
  { id: 4, name: 'Cardiology Demo Reporter', email: 'demo.staff.1@hospital.test', role: 'Staff Reporter', department: 'Cardiology', isActive: true },
];

export const mockAuditLog: AuditLogEntry[] = [
  { id: 1, timestamp: '2026-10-10T21:42:00', activity: 'Signed in', category: 'Sign-in activity', performedByName: 'System Admin', performedByEmail: 'admin@hospital.com', performedByRole: 'Admin', target: 'User #1' },
  { id: 2, timestamp: '2026-10-10T21:41:31', activity: 'Signed in', category: 'Sign-in activity', performedByName: 'System Admin', performedByEmail: 'admin@hospital.com', performedByRole: 'Admin', target: 'User #1' },
  { id: 3, timestamp: '2026-10-10T21:28:06', activity: 'Signed in', category: 'Sign-in activity', performedByName: 'System Admin', performedByEmail: 'admin@hospital.com', performedByRole: 'Admin', target: 'User #1' },
];