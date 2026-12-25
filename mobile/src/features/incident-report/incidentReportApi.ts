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

    if (payload.clientSubmissionId) {
        formData.append('clientSubmissionId', payload.clientSubmissionId);
    }

    for (const file of payload.files) {
        formData.append('evidence', {
            uri: file.uri,
            name: file.name,
            type: file.mimeType,
        } as unknown as Blob);
    }

    const headers: Record<string, string> = {
        'Content-Type': 'multipart/form-data',
    };

    if (payload.clientSubmissionId) {
        headers['X-Idempotency-Key'] = payload.clientSubmissionId;
    }

    const response = await apiClient.post<CreateIncidentApiResponse>(
        '/incidents',
        formData,
        {
            headers,
            transformRequest: (data) => data,
            timeout: 30000,
        }
    );

    return response.data;
}