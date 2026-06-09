"use client";

import { useState } from "react";
import { ShieldAlert, ShieldCheck, UserX, MailPlus, X } from "lucide-react";
import { adminDirectoryUsers, type AdminDirectoryUser } from "@/lib/mock-data/admins";
import type { AdminRole } from "@/lib/auth";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

const roles: AdminRole[] = ["superadmin", "superEditor", "editor"];

export default function StaffsPage() {
  const { user } = useAuth();
  const [staffList, setStaffList] = useState<AdminDirectoryUser[]>(adminDirectoryUsers);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<AdminRole>("editor");

  // Only superadmin can manage roles and invite
  const canManage = user?.role === "superadmin";

  function handleRoleChange(staffId: string, newRole: AdminRole) {
    if (!canManage) return;
    setStaffList((prev) =>
      prev.map((staff) =>
        staff.id === staffId ? { ...staff, role: newRole, status: "Active" } : staff
      )
    );
  }

  function handleRemoveAccess(staffId: string) {
    if (!canManage) return;
    setStaffList((prev) =>
      prev.map((staff) =>
        staff.id === staffId ? { ...staff, status: "Suspended" } : staff
      )
    );
  }

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage || !inviteEmail.trim()) return;

    const newStaff: AdminDirectoryUser = {
      id: `admin_${Date.now()}`,
      name: "Pending Invite",
      email: inviteEmail.trim(),
      role: inviteRole,
      status: "Invited",
      lastSeen: "Invite pending",
    };

    setStaffList((prev) => [newStaff, ...prev]);
    setIsInviteModalOpen(false);
    setInviteEmail("");
    setInviteRole("editor");
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-medium text-text-secondary">
            System Administration
          </p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">
            Staff Management
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Manage system access, assign roles, and revoke privileges for dashboard staff.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!canManage && (
            <div className="flex items-center gap-2 rounded-lg bg-accent/10 px-4 py-3 text-sm text-accent border border-accent/20">
              <ShieldAlert className="size-5" />
              <p>Only Super Admins can modify staff roles.</p>
            </div>
          )}
          {canManage && (
            <button
              onClick={() => setIsInviteModalOpen(true)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-background transition-colors hover:bg-text-primary"
            >
              <MailPlus className="size-4" aria-hidden="true" />
              Invite Admin
            </button>
          )}
        </div>
      </section>

      <section className="rounded-lg border border-border bg-surface shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-border bg-background/50 text-xs uppercase text-text-secondary">
                <th className="px-6 py-4 font-semibold">Staff Member</th>
                <th className="px-6 py-4 font-semibold">Contact Email</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                {canManage && <th className="px-6 py-4 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {staffList.map((staff) => (
                <tr key={staff.id} className="transition-colors hover:bg-background/50">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-primary">{staff.name}</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      Last seen: {staff.lastSeen}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-text-secondary">
                    {staff.email}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={cn(
                        "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold",
                        staff.status === "Active"
                          ? "bg-success/20 text-primary"
                          : staff.status === "Invited"
                          ? "bg-accent/20 text-primary"
                          : "bg-border text-text-secondary"
                      )}
                    >
                      {staff.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {canManage && staff.id !== user?.id ? (
                      <select
                        value={staff.role}
                        onChange={(e) => handleRoleChange(staff.id, e.target.value as AdminRole)}
                        disabled={staff.status === "Suspended"}
                        className="h-9 w-36 rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent disabled:opacity-50"
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {r === "superadmin" ? "Super Admin" : r === "superEditor" ? "Super Editor" : "Editor"}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-primary capitalize">
                        {staff.role === "superadmin" ? "Super Admin" : staff.role === "superEditor" ? "Super Editor" : "Editor"}
                        {staff.id === user?.id && <span className="text-xs text-accent">(You)</span>}
                      </span>
                    )}
                  </td>
                  {canManage && (
                    <td className="px-6 py-4 text-right">
                      {staff.id !== user?.id && staff.status !== "Suspended" ? (
                        <button
                          onClick={() => handleRemoveAccess(staff.id)}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 text-xs font-semibold text-red-500 transition-colors hover:bg-red-500/20"
                        >
                          <UserX className="size-4" />
                          Revoke
                        </button>
                      ) : staff.id !== user?.id && staff.status === "Suspended" ? (
                        <button
                          onClick={() => handleRoleChange(staff.id, "editor")}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-success/20 bg-success/10 px-3 text-xs font-semibold text-success transition-colors hover:bg-success/20"
                        >
                          <ShieldCheck className="size-4" />
                          Restore
                        </button>
                      ) : null}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Invite Modal Overlay */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-accent/20 text-primary">
                  <MailPlus className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-primary">
                    Invite Admin
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Send an email invitation.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="text-text-secondary hover:text-primary transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleInvite} className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-text-primary">Email Address</span>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="new.admin@example.com"
                  required
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-text-primary">Assign Role</span>
                <select 
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as AdminRole)}
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                >
                  <option value="editor">Editor</option>
                  <option value="superEditor">Super Editor</option>
                  <option value="superadmin">Super Admin</option>
                </select>
              </label>
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold text-text-secondary transition-colors hover:text-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-background transition-colors hover:bg-text-primary"
                >
                  <MailPlus className="size-4" aria-hidden="true" />
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
