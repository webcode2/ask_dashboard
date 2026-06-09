"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Mail, ShieldCheck, User, KeyRound, PencilLine, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!user) return null;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (formData.newPassword) {
      if (!formData.currentPassword) {
        setError("Current password is required to set a new password.");
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setError("New passwords do not match.");
        return;
      }
    }

    // Since this is mock frontend, we ignore the currentPassword validation
    // and just update the user context directly.
    updateUser({ name: formData.name, email: formData.email });
    
    setSuccess(true);
    setIsEditing(false);
    
    // Clear password fields after save
    setFormData((prev) => ({
      ...prev,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }));

    setTimeout(() => setSuccess(false), 3000);
  }

  function handleCancel() {
    setIsEditing(false);
    setError("");
    setFormData({
      name: user?.name ?? "",
      email: user?.email ?? "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-text-secondary">Admin Profile</p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">
            My Profile
          </h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            View your account details and update your credentials.
          </p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-background transition-colors hover:bg-text-primary"
          >
            <PencilLine className="size-4" />
            Edit Profile
          </button>
        )}
      </div>

      {success && (
        <div className="rounded-lg bg-success/10 border border-success/20 p-4 text-sm text-success flex items-center gap-2">
          <Check className="size-4" />
          Profile updated successfully!
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-500">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
        <div className="border-b border-border bg-accent/5 px-6 py-8">
          <div className="flex items-center gap-5">
            <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-background">
              {user.avatarFallback}
            </span>
            <div>
              <h3 className="text-2xl font-semibold text-primary">{user.name}</h3>
              <p className="mt-1 text-sm font-medium text-text-secondary capitalize">
                {user.role} Access
              </p>
            </div>
          </div>
        </div>
        
        <div className="px-6 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <span className="hidden sm:flex size-10 shrink-0 items-center justify-center rounded-lg bg-background border border-border text-text-secondary">
              <User className="size-5" />
            </span>
            <div className="flex-1">
              <label className="text-xs font-medium text-text-secondary">Full Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                />
              ) : (
                <p className="mt-0.5 text-sm font-semibold text-primary">{user.name}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <span className="hidden sm:flex size-10 shrink-0 items-center justify-center rounded-lg bg-background border border-border text-text-secondary">
              <Mail className="size-5" />
            </span>
            <div className="flex-1">
              <label className="text-xs font-medium text-text-secondary">Email Address</label>
              {isEditing ? (
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                />
              ) : (
                <p className="mt-0.5 text-sm font-semibold text-primary">{user.email}</p>
              )}
            </div>
          </div>

          {!isEditing && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <span className="hidden sm:flex size-10 shrink-0 items-center justify-center rounded-lg bg-background border border-border text-text-secondary">
                <ShieldCheck className="size-5" />
              </span>
              <div className="flex-1">
                <label className="text-xs font-medium text-text-secondary">System Role</label>
                <p className="mt-0.5 text-sm font-semibold capitalize text-primary">
                  {user.role}
                </p>
              </div>
            </div>
          )}

          {isEditing && (
            <div className="pt-4 border-t border-border">
              <div className="flex items-center gap-2 mb-4">
                <KeyRound className="size-4 text-text-secondary" />
                <h4 className="text-sm font-semibold text-primary">Change Password</h4>
              </div>
              
              <div className="space-y-4 max-w-sm pl-0 sm:pl-16">
                <div>
                  <label className="text-xs font-medium text-text-secondary">Current Password</label>
                  <input
                    type="password"
                    value={formData.currentPassword}
                    onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-text-secondary">New Password</label>
                  <input
                    type="password"
                    value={formData.newPassword}
                    onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-text-secondary">Confirm New Password</label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none transition focus:border-accent"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
        
        {isEditing && (
          <div className="flex items-center gap-3 border-t border-border bg-background/50 px-6 py-4">
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-background transition-colors hover:bg-text-primary"
            >
              <Check className="mr-2 size-4" />
              Save Changes
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-text-secondary transition-colors hover:bg-accent/10 hover:text-primary"
            >
              <X className="mr-2 size-4" />
              Cancel
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
