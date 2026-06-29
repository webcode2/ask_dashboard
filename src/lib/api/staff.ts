import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";
import {
  type StaffCreatePayload,
  type StaffMember,
  type StaffUpdatePayload,
} from "@/types/staff";

export function useStaffDirectory() {
  return useQuery({
    queryKey: ["staff"],
    queryFn: async (): Promise<StaffMember[]> => {
      const res = await fetch(`${API_URL}/staff`, { headers: await getAuthHeaders() });
      if (!res.ok) throw new Error(await parseApiError(res, "Failed to fetch staff"));
      const data = await res.json();
      return data.staff || [];
    },
    staleTime: 60_000,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: StaffCreatePayload) => {
      const res = await fetch(`${API_URL}/staff`, {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(await parseApiError(res, "Failed to create staff"));
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      uid,
      data,
    }: {
      uid: string;
      data: StaffUpdatePayload;
    }) => {
      const res = await fetch(`${API_URL}/staff/${encodeURIComponent(uid)}`, {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error(await parseApiError(res, "Failed to update staff"));
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
  });
}

export function useRevokeStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (uid: string) => {
      const res = await fetch(`${API_URL}/staff/${encodeURIComponent(uid)}`, {
        method: "DELETE",
        headers: await getAuthHeaders(),
      });

      if (!res.ok) throw new Error(await parseApiError(res, "Failed to revoke staff access"));
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
  });
}

export function useResetStaffPassword() {
  return useMutation({
    mutationFn: async ({ uid, password }: { uid: string; password: string }) => {
      const res = await fetch(`${API_URL}/staff/${encodeURIComponent(uid)}/password`, {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify({ password }),
      });

      if (!res.ok) throw new Error(await parseApiError(res, "Failed to reset password"));
      return await res.json();
    },
  });
}
