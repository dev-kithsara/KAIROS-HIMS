// src/features/incident-report/useStaffConfig.ts
import { useQuery } from '@tanstack/react-query';
import { fetchStaffConfig } from './incidentReportApi';

export function useStaffConfig() {
    return useQuery({
        queryKey: ['staff-config'],
        queryFn: fetchStaffConfig,
        staleTime: 1000 * 60 * 30, // Config rarely changes during a shift
    });
}