import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  type Prayer,
  type PrayerCreatePayload,
  type PrayerUpdatePayload,
  type PrayerTheme,
  type ThemeCreatePayload,
  type ThemeUpdatePayload,
} from "@/types/prayers";
import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";

function buildThemePath(themeId: string): string {
  return `${API_URL}/themes/${encodeURIComponent(themeId)}`;
}

function buildPrayerPath(themeId: string, prayerId: string): string {
  return `${buildThemePath(themeId)}/prayers/${encodeURIComponent(prayerId)}`;
}

export function useThemes() {
  return useQuery({
    queryKey: ["themes"],
    queryFn: async (): Promise<PrayerTheme[]> => {
      // Keep existing behavior (fetch "everything") but via paginated API.
      const res = await fetch(`${API_URL}/themes?page=1&limit=200`, { headers: await getAuthHeaders() });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to fetch themes");
      }
      const data = await res.json();
      return data.themes || [];
    },
  });
}

export function useTheme(themeId: string) {
  return useQuery({
    queryKey: ["themes", themeId],
    queryFn: async (): Promise<PrayerTheme> => {
      const res = await fetch(buildThemePath(themeId), { headers: await getAuthHeaders() });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to fetch theme ${themeId}`);
      }
      const data = await res.json();
      return data.theme;
    },
    enabled: !!themeId,
  });
}

export function useCreateTheme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      themeId,
      data,
    }: {
      themeId: string;
      data: ThemeCreatePayload;
    }) => {
      const res = await fetch(buildThemePath(themeId), {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to create theme");
      }

      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["themes"] });
    },
  });
}

export function useUpdateTheme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      themeId,
      data,
    }: {
      themeId: string;
      data: ThemeUpdatePayload;
    }) => {
      const res = await fetch(buildThemePath(themeId), {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to update theme");
      }

      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["themes"] });
      queryClient.invalidateQueries({ queryKey: ["themes", variables.themeId] });
    },
  });
}

export function useDeleteTheme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (themeId: string) => {
      const res = await fetch(buildThemePath(themeId), {
        method: "DELETE",
        headers: await getAuthHeaders(),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to delete theme");
      }

      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["themes"] });
    },
  });
}

export function useThemePrayers(themeId: string) {
  return useQuery({
    queryKey: ["themes", themeId, "prayers"],
    queryFn: async (): Promise<Prayer[]> => {
      // Keep existing behavior (fetch "everything") but via paginated API.
      const res = await fetch(`${buildThemePath(themeId)}/prayers?page=1&limit=200`, {
        headers: await getAuthHeaders(),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to fetch prayers");
      }
      const data = await res.json();
      return data.prayers || [];
    },
    enabled: !!themeId,
  });
}

export function usePrayer(themeId: string, prayerId: string) {
  return useQuery({
    queryKey: ["themes", themeId, "prayers", prayerId],
    queryFn: async (): Promise<Prayer> => {
      const res = await fetch(buildPrayerPath(themeId, prayerId), {
        headers: await getAuthHeaders(),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to fetch prayer ${prayerId}`);
      }
      const data = await res.json();
      return data.prayer;
    },
    enabled: !!themeId && !!prayerId,
  });
}

export function useCreatePrayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      themeId,
      prayerId,
      data,
    }: {
      themeId: string;
      prayerId: string;
      data: PrayerCreatePayload;
    }) => {
      const res = await fetch(buildPrayerPath(themeId, prayerId), {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to create prayer");
      }

      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["themes", variables.themeId, "prayers"] });
    },
  });
}

export function useUpdatePrayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      themeId,
      prayerId,
      data,
    }: {
      themeId: string;
      prayerId: string;
      data: PrayerUpdatePayload;
    }) => {
      const res = await fetch(buildPrayerPath(themeId, prayerId), {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to update prayer");
      }

      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["themes", variables.themeId, "prayers"] });
      queryClient.invalidateQueries({
        queryKey: ["themes", variables.themeId, "prayers", variables.prayerId],
      });
    },
  });
}

export function useDeletePrayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      themeId,
      prayerId,
    }: {
      themeId: string;
      prayerId: string;
    }) => {
      const res = await fetch(buildPrayerPath(themeId, prayerId), {
        method: "DELETE",
        headers: await getAuthHeaders(),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to delete prayer");
      }

      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["themes", variables.themeId, "prayers"] });
    },
  });
}
