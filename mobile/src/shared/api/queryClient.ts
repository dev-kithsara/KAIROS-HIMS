// src/shared/api/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            staleTime: 1000 * 60 * 5, // 5 minutes default freshness
            gcTime: 1000 * 60 * 30, // Keep cached data 30 minutes for fast hospital UX
        },
    },
});