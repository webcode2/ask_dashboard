import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";
import type { AdminRole } from "@/lib/auth";
import type { StaffMember } from "@/types/staff";

export type BootstrapStatus = {
  configured: boolean;
  needsBootstrap: boolean;
};

export type BootstrapSuperadminInput = {
  bootstrapSecret: string;
  email: string;
  name: string;
  password: string;
};

export async function fetchBootstrapStatus(): Promise<BootstrapStatus> {
  const res = await fetch(`${API_URL}/auth/bootstrap/status`);

  if (!res.ok) {
    throw new Error(await parseApiError(res, "Failed to check setup status"));
  }

  return res.json();
}

export async function bootstrapSuperadmin(input: BootstrapSuperadminInput): Promise<AuthStaffProfile> {
  const res = await fetch(`${API_URL}/auth/bootstrap`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    throw new Error(await parseApiError(res, "Failed to create super admin"));
  }

  const data = await res.json();
  return data.staff;
}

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
