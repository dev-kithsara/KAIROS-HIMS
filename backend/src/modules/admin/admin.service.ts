// backend/src/modules/admin/admin.service.ts

import prisma from '../../shared/prisma/prisma';
import { AppError } from '../../shared/utils/AppError';

/**
 * Service Layer for System Admin Operations.
 * Provides hospital-wide governance, cross-department oversight,
 * system health counters, and enterprise user administration.
 */
export class AdminService {
  /**
   * Fetch high-level enterprise command metrics across all hospital departments.
   */
  async getSystemDashboard() {
    // Parallel Prisma queries 7ක් එකවර execute කිරීම
    const [
      totalIncidents,
      openIncidents,
      criticalIncidents,
      totalUsers,
      totalDepartments,
      departments,
      recentAuditLogs,
    ] = await Promise.all([
      prisma.incident.count(),
      prisma.incident.count({ where: { status: { notIn: ['CLOSED', 'REJECTED'] } } }),
      prisma.incident.count({ where: { severity: 'CRITICAL', status: { not: 'CLOSED' } } }),
      prisma.user.count(),
      prisma.department.count(),
      prisma.department.findMany({
        include: {
          _count: {
            select: { incidents: true },
          },
        },
      }),
      prisma.incidentAuditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, role: true } },
          incident: { select: { id: true, title: true } },
        },
      }),
    ]);

    // Departments summary array mapping (Type Annotation මඟින් TS7006 error එක විසඳා ඇත)
    const departmentSummaries = departments.map(
        (dept: { id: number; name: string; _count: { incidents: number } }) => ({
          id: dept.id,
          name: dept.name,
          incidentCount: dept._count.incidents,
        })
    );

    return {
      kpis: {
        totalIncidents,
        activeIncidents: openIncidents,
        criticalUnresolved: criticalIncidents,
        registeredPersonnel: totalUsers,
        activeDepartments: totalDepartments,
      },
      departmentSummaries,
      recentActivity: recentAuditLogs,
    };
  }

  /**
   * Fetch all hospital departments with active personnel and incident counts.
   */
  async getAllDepartmentsWithStats() {
    return await prisma.department.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            users: true,
            incidents: true,
          },
        },
      },
    });
  }

  /**
   * Register a new hospital department.
   */
  async createDepartment(name: string) {
    const existing = await prisma.department.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
    });

    if (existing) {
      throw new AppError('A hospital department with this name already exists.', 409);
    }

    return await prisma.department.create({
      data: { name },
    });
  }

  /**
   * Fetch all hospital-wide incidents across every department for Admin oversight.
   */
  async getAllIncidents() {
    return await prisma.incident.findMany({
      select: {
        id: true,
        title: true,
        severity: true,
        status: true,
        createdAt: true,
        departmentId: true,
        department: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Fetch complete hospital-wide user registry with departmental affiliations.
   * Passwords are safe-excluded.
   */
  async getAllUsers() {
    return await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        departmentId: true,
        department: { select: { id: true, name: true } },
        createdAt: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Enterprise Role Assignment:
   * System Admin can change ANY other user's role across any department.
   * Records an immutable UserAuditLog entry inside the same transaction.
   */
  async updateUserRole(actorId: number, targetUserId: number, newRole: string) {
    if (actorId === targetUserId) {
      throw new AppError('System Administrators cannot modify their own role.', 400);
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new AppError('Target user does not exist in the hospital registry.', 404);
    }

    return await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: targetUserId },
        data: { role: newRole },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          departmentId: true,
          department: { select: { id: true, name: true } },
        },
      });

      await tx.userAuditLog.create({
        data: {
          userId: targetUserId,
          actorId,
          action: 'ROLE_DELEGATION_CHANGED',
          oldRole: targetUser.role,
          newRole,
          details: JSON.stringify({
            targetEmail: targetUser.email,
            previousRole: targetUser.role,
            assignedRole: newRole,
          }),
        },
      });

      return updatedUser;
    });
  }

  /**
   * Retrieve unified hospital clinical governance and user access audit logs.
   */
  async getAuditLogs(limit = 100) {
    const [incidentLogs, userLogs] = await Promise.all([
      prisma.incidentAuditLog.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true, role: true } },
          incident: { select: { id: true, title: true, departmentId: true } },
        },
      }),
      prisma.userAuditLog.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          actor: { select: { id: true, name: true, email: true, role: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      }),
    ]);

    const normalizedIncidentLogs = incidentLogs.map((log) => ({
      id: `inc-${log.id}`,
      timestamp: log.createdAt,
      activity: log.action.replaceAll('_', ' '),
      category: 'Incident Governance',
      performedByName: log.user?.name ?? 'System',
      performedByEmail: log.user?.email ?? 'system@kairos.local',
      performedByRole: log.user?.role ?? 'SYSTEM',
      target: log.incident ? `Incident #${log.incident.id}` : `Incident #${log.incidentId}`,
    }));

    const normalizedUserLogs = userLogs.map((log) => ({
      id: `usr-${log.id}`,
      timestamp: log.createdAt,
      activity: `Role changed: ${log.oldRole} → ${log.newRole}`,
      category: 'User Access',
      performedByName: log.actor?.name ?? 'System Admin',
      performedByEmail: log.actor?.email ?? 'admin@hospital.com',
      performedByRole: log.actor?.role ?? 'ADMIN',
      target: log.user ? `User #${log.user.id} (${log.user.name})` : `User #${log.userId}`,
    }));

    return [...normalizedIncidentLogs, ...normalizedUserLogs]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }
}

export const adminService = new AdminService();