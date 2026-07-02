import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type DeliveryLog,
  type DeliveryLogFilters,
  type DispatchRun,
  type MorningDeliverySummary,
} from "@/types/delivery-logs";
import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function useDeliveryLogs(filters: DeliveryLogFilters = {}) {
  return useQuery({
    queryKey: ["delivery-logs", filters],
    queryFn: async (): Promise<{
      logs: DeliveryLog[];
      total: number;
      page: number;
      totalPages: number;
    }> => {
      const res = await fetch(
        `${API_URL}/delivery-logs${buildQuery({
          type: filters.type,
          status: filters.status,
          userId: filters.userId,
          since: filters.since,
          page: filters.page,
          limit: filters.limit ?? 20,
        })}`,
        { headers: await getAuthHeaders() },
      );
      if (!res.ok) throw new Error(await parseApiError(res, "Failed to fetch delivery logs"));
      const data = await res.json();
      return {
        logs: data.logs ?? [],
        total: data.total ?? (data.logs?.length ?? 0),
        page: data.page ?? 1,
        totalPages: data.totalPages ?? 1,
      };
    },
    staleTime: 30_000,
  });
}

export function useMorningDeliverySummary(date?: string) {
  return useQuery({
    queryKey: ["delivery-logs", "morning-summary", date ?? "today"],
    queryFn: async (): Promise<MorningDeliverySummary> => {
      const res = await fetch(
        `${API_URL}/delivery-logs/morning/summary${buildQuery({ date })}`,
        { headers: await getAuthHeaders() },
      );
      if (!res.ok) {
        throw new Error(await parseApiError(res, "Failed to fetch morning delivery summary"));
      }
      const data = await res.json();
      return data.summary;
    },
    staleTime: 30_000,
  });
}

export function useDispatchRuns(duty?: string, limit = 50) {
  return useQuery({
    queryKey: ["dispatch-runs", duty, limit],
    queryFn: async (): Promise<DispatchRun[]> => {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const res = await fetch(
        `${API_URL}/delivery-logs/dispatch-runs${buildQuery({ duty, limit, since })}`,
        { headers: await getAuthHeaders() },
      );
      if (!res.ok) throw new Error(await parseApiError(res, "Failed to fetch dispatch runs"));
      const data = await res.json();
      return data.runs ?? [];
    },
    staleTime: 30_000,
  });
}

export function usePinDeliveryLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (logId: string) => {
      const res = await fetch(`${API_URL}/delivery-logs/${encodeURIComponent(logId)}/pin`, {
        method: "PATCH",
        headers: await getAuthHeaders(),
      });
      if (!res.ok) throw new Error(await parseApiError(res, "Failed to pin delivery log"));
      return res.json();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["delivery-logs"] });
    },
  });
}
