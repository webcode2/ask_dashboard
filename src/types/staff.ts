import type { AdminRole } from "@/lib/auth";

export type StaffStatus = "active" | "invited" | "suspended";

export type StaffMember = {
  uid: string;
  name: string;
  email: string;
  role: AdminRole;
  status: StaffStatus;
  authProvider: "email" | "google" | "both";
  googleLinked: boolean;
  lastSeen: string;
  invitedBy?: string | null;
};

export type StaffCreatePayload = {
  email: string;
  name: string;
  role: AdminRole;
  password?: string;
  status?: StaffStatus;
};

export type StaffUpdatePayload = {
  name?: string;
  role?: AdminRole;
  status?: StaffStatus;
};

export const STAFF_ROLE_LABELS: Record<AdminRole, string> = {
  superadmin: "Super Admin",
  superEditor: "Super Editor",
  editor: "Editor",
};

export const STAFF_STATUS_LABELS: Record<StaffStatus, string> = {
  active: "Active",
  invited: "Invited",
  suspended: "Suspended",
};

export function mapStaffStatusToUi(status: StaffStatus): "Active" | "Invited" | "Suspended" {
  if (status === "active") return "Active";
  if (status === "invited") return "Invited";
  return "Suspended";
}

export function mapUiStatusToApi(status: "Active" | "Invited" | "Suspended"): StaffStatus {
  if (status === "Active") return "active";
  if (status === "Invited") return "invited";
  return "suspended";
}
