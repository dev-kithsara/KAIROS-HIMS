// src/features/incident-report/schema.ts
import { z } from 'zod';

export const incidentReportSchema = z.object({
    title: z
        .string()
        .trim()
        .min(5, 'Title must be at least 5 characters'),
    location: z
        .string()
        .trim()
        .min(2, 'Exact location (e.g., Ward 04 - Bed 03) is required'),
    departmentId: z
        .string()
        .min(1, 'Please select a hospital department'),
    category: z
        .string()
        .min(2, 'Please select an incident category'),
    subcategory: z
        .string()
        .min(1, 'Please select a sub-category'),
    customSubcategory: z.string().optional(),
    severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    description: z
        .string()
        .trim()
        .min(10, 'Description must be at least 10 characters'),
});

export type IncidentReportFormValues = z.infer<typeof incidentReportSchema>;