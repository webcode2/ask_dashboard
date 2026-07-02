"use client";

import { useState } from "react";
import {
  Loader2,
  MailPlus,
  ShieldAlert,
  ShieldCheck,
  UserX,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import type { AdminRole } from "@/lib/auth";
import {
  useCreateStaff,
  useRevokeStaff,
  useStaffDirectory,
  useUpdateStaff,
} from "@/lib/api/staff";
import {
  STAFF_ROLE_LABELS,
  STAFF_STATUS_LABELS,
  mapStaffStatusToUi,
  type StaffMember,
} from "@/types/staff";
import { cn } from "@/lib/utils";

const roles: AdminRole[] = ["superadmin", "superEditor", "editor"];

export default function StaffsPage() {
  const { user } = useAuth();
  const { data: staffList = [], isLoading, error } = useStaffDirectory();
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const revokeStaff = useRevokeStaff();

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<AdminRole>("editor");
  const [invitePassword, setInvitePassword] = useState("");
  const [formError, setFormError] = useState("");

  const canManage = user?.role === "superadmin";

  function handleRoleChange(staff: StaffMember, newRole: AdminRole) {
    if (!canManage || staff.uid === user?.id) return;

    updateStaff.mutate({
      uid: staff.uid,
      data: { role: newRole, status: "active" },
    });
  }

  function handleRevoke(staff: StaffMember) {
    if (!canManage || staff.uid === user?.id) return;
    revokeStaff.mutate(staff.uid);
  }

  function handleRestore(staff: StaffMember) {
    if (!canManage) return;
    updateStaff.mutate({
      uid: staff.uid,
      data: { status: "active" },
    });
  }

  function handleInvite(event: React.FormEvent) {
    event.preventDefault();
    if (!canManage) return;

    setFormError("");

    createStaff.mutate(
      {
        email: inviteEmail.trim(),
        name: inviteName.trim(),
        role: inviteRole,
        password: invitePassword.trim() || undefined,
        status: invitePassword.trim() ? "active" : "invited",
      },
      {
        onSuccess: () => {
          setIsInviteModalOpen(false);
          setInviteName("");
          setInviteEmail("");
          setInvitePassword("");
          setInviteRole("editor");
        },
        onError: (err) => {
          setFormError((err as Error).message || "Failed to invite staff member.");
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-end">
        <div className="flex w-full items-center justify-end gap-3 lg:w-auto">
          {!canManage && (
            <div className="flex items-center gap-2 rounded-lg border border-accent/20 bg-accent/10 px-4 py-3 text-sm text-accent">
              <ShieldAlert className="size-5" />
              <p>Only Super Admins can modify staff roles.</p>
            </div>
          )}
          {canManage && (
            <button
              type="button"
              onClick={() => {
                setFormError("");
                setIsInviteModalOpen(true);
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-background transition-colors hover:bg-primary/90"
            >
              <MailPlus className="size-4" />
              Add Staff
            </button>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-border bg-bg-secondary shadow-sm">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="size-8 animate-spin text-accent" />
          </div>
        ) : error ? (
          <div className="px-6 py-10 text-center text-sm text-red-600">
            {(error as Error).message || "Failed to load staff directory."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b border-border bg-background/50 text-xs uppercase text-text-secondary">
                  <th className="px-6 py-4 font-semibold">Staff Member</th>
                  <th className="px-6 py-4 font-semibold">Contact Email</th>
                  <th className="px-6 py-4 font-semibold">Auth</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  {canManage && <th className="px-6 py-4 text-right font-semibold">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {staffList.map((staff) => {
                  const uiStatus = mapStaffStatusToUi(staff.status);
                  const lastSeen = (() => {
                    if (!staff.lastSeen) return "Never";
                    const date = new Date(staff.lastSeen);
                    if (Number.isNaN(date.getTime())) return "Never";
                    // Backend uses epoch as sentinel for "unknown"
                    if (date.getTime() <= 0) return "Never";
                    return date.toLocaleString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                  })();

                  return (
                    <tr key={staff.uid} className="transition-colors hover:bg-background/50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-primary">{staff.name}</p>
                        <p className="mt-1 text-xs text-text-secondary">
                          Last seen: {lastSeen}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-text-secondary">{staff.email}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-lg bg-background px-2.5 py-1 text-xs font-semibold text-primary">
                          {staff.googleLinked ? "Google" : staff.authProvider === "both" ? "Email + Google" : "Email"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold",
                            uiStatus === "Active"
                              ? "bg-success/20 text-primary"
                              : uiStatus === "Invited"
                                ? "bg-accent/20 text-primary"
                                : "bg-border text-text-secondary",
                          )}
                        >
                          {STAFF_STATUS_LABELS[staff.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {canManage && staff.uid !== user?.id ? (
                          <select
                            value={staff.role}
                            onChange={(event) =>
                              handleRoleChange(staff, event.target.value as AdminRole)
                            }
                            disabled={staff.status === "suspended" || updateStaff.isPending}
                            className="h-9 w-40 rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent disabled:opacity-50"
                          >
                            {roles.map((role) => (
                              <option key={role} value={role}>
                                {STAFF_ROLE_LABELS[role]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-primary">
                            {STAFF_ROLE_LABELS[staff.role]}
                            {staff.uid === user?.id && (
                              <span className="text-xs text-accent">(You)</span>
                            )}
                          </span>
                        )}
                      </td>
                      {canManage && (
                        <td className="px-6 py-4 text-right">
                          {staff.uid !== user?.id && staff.status !== "suspended" ? (
                            <button
                              type="button"
                              onClick={() => handleRevoke(staff)}
                              disabled={revokeStaff.isPending}
                              className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 text-xs font-semibold text-red-500 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                            >
                              <UserX className="size-4" />
                              Revoke
                            </button>
                          ) : staff.uid !== user?.id && staff.status === "suspended" ? (
                            <button
                              type="button"
                              onClick={() => handleRestore(staff)}
                              disabled={updateStaff.isPending}
                              className="inline-flex h-9 items-center gap-2 rounded-lg border border-success/20 bg-success/10 px-3 text-xs font-semibold text-success transition-colors hover:bg-success/20 disabled:opacity-50"
                            >
                              <ShieldCheck className="size-4" />
                              Restore
                            </button>
                          ) : null}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-accent/20 text-primary">
                  <MailPlus className="size-5" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-primary">Add Staff Member</h3>
                  <p className="text-sm text-text-secondary">
                    Create a secure Firebase Auth account for dashboard access.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="text-text-secondary transition-colors hover:text-primary"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleInvite} className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-text-primary">Full name</span>
                <input
                  type="text"
                  value={inviteName}
                  onChange={(event) => setInviteName(event.target.value)}
                  required
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-text-primary">Email address</span>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  required
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-text-primary">Assign role</span>
                <select
                  value={inviteRole}
                  onChange={(event) => setInviteRole(event.target.value as AdminRole)}
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {STAFF_ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-text-primary">
                  Temporary password <span className="font-normal text-text-secondary">(optional)</span>
                </span>
                <input
                  type="password"
                  value={invitePassword}
                  onChange={(event) => setInvitePassword(event.target.value)}
                  minLength={8}
                  placeholder="Leave blank for Google-only invite"
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                />
                <p className="mt-2 text-xs text-text-secondary">
                  Passwords are hashed by Firebase Auth. They are never stored in Firestore.
                </p>
              </label>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {formError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold text-text-secondary transition-colors hover:text-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createStaff.isPending}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-60"
                >
                  {createStaff.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <MailPlus className="size-4" />
                  )}
                  Create staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
