// src/features/incident-report/useStaffConfig.ts
import { useQuery } from "@tanstack/react-query";
import {
  loadStaffConfigCache,
  saveStaffConfigCache,
} from "@/features/offline-sync/database";
import { fetchStaffConfig } from "./incidentReportApi";

export function useStaffConfig() {
  return useQuery({
    queryKey: ["staff-config"],
    queryFn: async () => {
      try {
        const fresh = await fetchStaffConfig();
        await saveStaffConfigCache(fresh);
        return fresh;
      } catch (err) {
        const cached = await loadStaffConfigCache();
        if (cached) return cached;
        throw err;
      }
    },
    staleTime: 1000 * 60 * 30,
  });
}
