import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type ApiUser, type UserUpdatePayload } from "@/types/users";
import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";

function buildUserPath(userId: string): string {
  return `${API_URL}/users/${encodeURIComponent(userId)}`;
}

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: async (): Promise<ApiUser[]> => {
      const res = await fetch(`${API_URL}/users`, { headers: await getAuthHeaders() });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to fetch users");
      }
      const data = await res.json();
      return data.users || [];
    },
  });
}

export function useUser(userId: string) {
  return useQuery({
    queryKey: ["users", userId],
    queryFn: async (): Promise<ApiUser> => {
      const res = await fetch(buildUserPath(userId), { headers: await getAuthHeaders() });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to fetch user ${userId}`);
      }
      const data = await res.json();
      return data.user;
    },
    enabled: !!userId,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      data,
    }: {
      userId: string;
      data: UserUpdatePayload;
    }) => {
      const res = await fetch(buildUserPath(userId), {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to update user");
      }

      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users", variables.userId] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(buildUserPath(userId), {
        method: "DELETE",
        headers: await getAuthHeaders(),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to delete user");
      }

      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
