import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";
import type { AdminRole } from "@/lib/auth";
import type { StaffMember } from "@/types/staff";

export type AuthStaffProfile = {
  uid: string;
  email: string;
  name: string;
  role: AdminRole;
  status: StaffMember["status"];
  authProvider: StaffMember["authProvider"];
  googleLinked: boolean;
};

export async function fetchCurrentStaff(): Promise<AuthStaffProfile> {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: await getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error(await parseApiError(res, "Failed to load staff profile"));
  }

  const data = await res.json();
  return data.staff;
}
