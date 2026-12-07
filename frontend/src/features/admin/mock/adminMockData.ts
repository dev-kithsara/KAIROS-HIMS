import type {
  OverviewStats,
  Department,
  AdminUser,
  AuditLogEntry,
  AdminIncident,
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
  { id: 4, name: 'Intensive Care Unit (ICU)', description: 'Life-support and critical care', userCount: 6, incidentCount: 2, isActive: true },
  { id: 5, name: 'Laboratory', description: 'Blood, tissue, and specimen testing', userCount: 0, incidentCount: 0, isActive: true },
  { id: 6, name: 'Pharmacy', description: 'Drug dispensing and medication safety', userCount: 4, incidentCount: 17, isActive: true },
  { id: 7, name: 'Surgery', description: 'Operating theatre and invasive procedures', userCount: 4, incidentCount: 17, isActive: true },
];

export const mockUsers: AdminUser[] = [
  { id: 1, name: 'Cardiology Demo Action Owner', email: 'demo.owner.1@hospital.test', role: 'ACTION_OWNER', departmentId: 1, department: 'Cardiology', isActive: true },
  { id: 2, name: 'Cardiology Demo Investigator', email: 'demo.investigator.1@hospital.test', role: 'INVESTIGATOR', departmentId: 1, department: 'Cardiology', isActive: true },
  { id: 3, name: 'Cardiology Demo Manager', email: 'demo.manager.1@hospital.test', role: 'MANAGER', departmentId: 1, department: 'Cardiology', isActive: true },
  { id: 4, name: 'Cardiology Demo Reporter', email: 'demo.staff.1@hospital.test', role: 'STAFF', departmentId: 1, department: 'Cardiology', isActive: true },
];

export const mockAuditLog: AuditLogEntry[] = [
  { id: 1, timestamp: '2026-10-10T21:42:00', activity: 'Signed in', category: 'Sign-in activity', performedByName: 'System Admin', performedByEmail: 'admin@hospital.com', performedByRole: 'Admin', target: 'User #1' },
  { id: 2, timestamp: '2026-10-10T21:41:31', activity: 'Signed in', category: 'Sign-in activity', performedByName: 'System Admin', performedByEmail: 'admin@hospital.com', performedByRole: 'Admin', target: 'User #1' },
  { id: 3, timestamp: '2026-10-10T21:28:06', activity: 'Signed in', category: 'Sign-in activity', performedByName: 'System Admin', performedByEmail: 'admin@hospital.com', performedByRole: 'Admin', target: 'User #1' },
];

export const mockIncidents: AdminIncident[] = [
  { id: 93, title: 'Oxygen cylinder storage concern — demo case 084', department: 'Pharmacy', severity: 'LOW', status: 'REJECTED', createdAt: '2026-10-01' },
  { id: 88, title: 'Temperature monitoring variance — demo case 079', department: 'Pharmacy', severity: 'CRITICAL', status: 'ACCEPTED', createdAt: '2026-10-01' },
  { id: 83, title: 'Wet floor near clinical area — demo case 074', department: 'Pharmacy', severity: 'HIGH', status: 'PENDING_ACTION', createdAt: '2026-10-01' },
  { id: 78, title: 'Power interruption during clinic — demo case 069', department: 'Pharmacy', severity: 'MEDIUM', status: 'CLOSED', createdAt: '2026-10-01' },
  { id: 72, title: 'Delayed escalation during handover — demo case 064', department: 'Pharmacy', severity: 'LOW', status: 'OPEN', createdAt: '2026-10-01' },
  { id: 68, title: 'Medication reconciliation discrepancy — demo case 060', department: 'Cardiology', severity: 'HIGH', status: 'INVESTIGATING', createdAt: '2026-09-29' },
  { id: 61, title: 'Patient identification check missed — demo case 053', department: 'Emergency Department', severity: 'CRITICAL', status: 'UNDER_REVIEW', createdAt: '2026-09-27' },
  { id: 54, title: 'Equipment maintenance delay — demo case 046', department: 'Facilities', severity: 'MEDIUM', status: 'ACCEPTED', createdAt: '2026-09-24' },
  { id: 47, title: 'Specimen labelling issue — demo case 039', department: 'Intensive Care Unit (ICU)', severity: 'HIGH', status: 'INVESTIGATING', createdAt: '2026-09-21' },
  { id: 35, title: 'Critical equipment response delay — demo case 027', department: 'Intensive Care Unit (ICU)', severity: 'CRITICAL', status: 'CLOSED', createdAt: '2026-09-16' },
  { id: 39, title: 'Surgical instrument count discrepancy — demo case 031', department: 'Surgery', severity: 'CRITICAL', status: 'OPEN', createdAt: '2026-09-18' },
];