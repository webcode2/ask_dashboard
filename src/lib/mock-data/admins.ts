import type { AdminRole } from "@/lib/auth";

export type AdminDirectoryUser = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: "Active" | "Invited" | "Suspended";
  lastSeen: string;
};

export const adminDirectoryUsers: AdminDirectoryUser[] = [
  {
    id: "admin_001",
    name: "Grace Admin",
    email: "superadmin@ask.local",
    role: "superadmin",
    status: "Active",
    lastSeen: "Today, 3:42 PM",
  },
  {
    id: "admin_002",
    name: "Michael Owner",
    email: "owner@ask.local",
    role: "superadmin",
    status: "Active",
    lastSeen: "Today, 1:18 PM",
  },
  {
    id: "admin_003",
    name: "Aisha Content",
    email: "content@ask.local",
    role: "superEditor",
    status: "Active",
    lastSeen: "Yesterday, 6:24 PM",
  },
  {
    id: "admin_004",
    name: "Daniel Support",
    email: "support@ask.local",
    role: "editor",
    status: "Invited",
    lastSeen: "Invite pending",
  },
  {
    id: "admin_005",
    name: "Read Only Auditor",
    email: "auditor@ask.local",
    role: "editor",
    status: "Active",
    lastSeen: "May 31, 2026",
  },
];
