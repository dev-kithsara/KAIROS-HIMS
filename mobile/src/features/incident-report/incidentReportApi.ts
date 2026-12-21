// src/features/incident-report/incidentReportApi.ts
import { apiClient } from '@/shared/api/client';
import {
    CreateIncidentApiResponse,
    StaffConfigApiResponse,
    StaffConfigData,
    SubmitIncidentPayload,
} from './types';

export async function fetchStaffConfig(): Promise<StaffConfigData> {
    const response = await apiClient.get<StaffConfigApiResponse>('/staff/config');
    return response.data.data;
}

export async function submitIncidentReport(
    payload: SubmitIncidentPayload
): Promise<CreateIncidentApiResponse> {
    const formData = new FormData();

    formData.append('title', payload.title);
    formData.append('description', payload.description);
    formData.append('severity', payload.severity);
    formData.append('category', payload.category);
    formData.append('location', payload.location);
    formData.append('departmentId', String(payload.departmentId));
    formData.append('occurredAt', payload.occurredAt);

    for (const file of payload.files) {
        formData.append('evidence', {
            uri: file.uri,
            name: file.name,
            type: file.mimeType,
        } as unknown as Blob);
    }

    const response = await apiClient.post<CreateIncidentApiResponse>(
        '/incidents',
        formData,
        {
            headers: { 'Content-Type': 'multipart/form-data' },
            transformRequest: (data) => data,
            timeout: 30000,
        }
    );

    return response.data;
}