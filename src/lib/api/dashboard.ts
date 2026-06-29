import { useQuery } from "@tanstack/react-query";
import { type DashboardStats } from "@/types/dashboard";
import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async (): Promise<DashboardStats> => {
      const res = await fetch(`${API_URL}/stats`, { headers: await getAuthHeaders() });
      if (!res.ok) throw new Error(await parseApiError(res, "Failed to fetch dashboard stats"));
      return await res.json();
    },
    staleTime: 60_000,
  });
}
