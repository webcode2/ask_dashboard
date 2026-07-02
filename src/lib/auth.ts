export type AdminRole = "superadmin" | "superEditor" | "editor";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatarFallback: string;
};

export const mockAdminUser: AdminUser = {
  id: "admin_mock_001",
  name: "Grace Admin",
  email: "superadmin@ask.local",
  role: "superadmin",
  avatarFallback: "GA",
};

export const rolePermissions: Record<AdminRole, string[]> = {
  superadmin: [
    "dashboard",
    "users",
    "prayers",
    "quests",
    "logs",
    "broadcasts",
    "staffs",
    "profile",
  ],
  superEditor: [
    "dashboard",
    "users",
    "prayers",
    "quests",
    "logs",
    "broadcasts",
    "profile",
  ],
  editor: [
    "dashboard",
    "prayers",
    "quests",
    "broadcasts",
    "profile",
  ],
};

export function canAccess(role: AdminRole, permission: string) {
  return rolePermissions[role]?.includes(permission) ?? false;
}

export function canPublishContent(role: AdminRole) {
  return role === "superadmin" || role === "superEditor";
}
