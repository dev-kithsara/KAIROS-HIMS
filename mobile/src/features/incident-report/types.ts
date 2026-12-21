// src/features/incident-report/types.ts
import { SeverityLevel } from '@/shared/theme';
import { EvidenceFile } from '@/features/evidence';

export interface DepartmentOption {
    id: number;
    name: string;
}

export interface StaffConfigData {
    departments: DepartmentOption[];
    categories: Record<string, string[]>;
    severities: SeverityLevel[];
    otherOptionLabel: string;
}

export interface StaffConfigApiResponse {
    success: boolean;
    data: StaffConfigData;
}

export interface SubmitIncidentPayload {
    title: string;
    description: string;
    severity: SeverityLevel;
    category: string;
    location: string;
    departmentId: number;
    occurredAt: string;
    files: EvidenceFile[];
}

export interface CreateIncidentApiResponse {
    success: boolean;
    message: string;
    incident: {
        id: number;
        title: string;
        status: string;
        createdAt: string;
    };
}