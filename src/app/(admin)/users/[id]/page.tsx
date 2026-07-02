"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Edit2,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import { DeleteModal } from "@/components/ui/delete-modal";
import { useDeleteUser, useUpdateUser, useUser } from "@/lib/api/users";
import {
  formatPhone,
  formatTimestamp,
  getStageLabel,
  getUserStatus,
} from "@/lib/users";
import { JOURNEY_STAGES } from "@/types/users";
import { cn } from "@/lib/utils";

type EditForm = {
  name: string;
  paused: boolean;
  journeyStage: number;
  journeyDayIndex: number;
  streak: number;
  timezone: string;
  reminderTime: string;
};

export default function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const userId = decodeURIComponent(resolvedParams.id);
  const router = useRouter();

  const { data: user, isLoading, error } = useUser(userId);
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [editForm, setEditForm] = useState<EditForm>({
    name: "",
    paused: false,
    journeyStage: 1,
    journeyDayIndex: 1,
    streak: 0,
    timezone: "",
    reminderTime: "",
  });

  useEffect(() => {
    if (user && !isEditing) {
      setEditForm({
        name: user.name || "",
        paused: !!user.paused,
        journeyStage: user.journeyStage || 1,
        journeyDayIndex: user.journeyDayIndex || 1,
        streak: user.streak || 0,
        timezone: user.timezone || "",
        reminderTime: user.reminderTime || user.reminderTimeLocal || "",
      });
    }
  }, [user, isEditing]);

  const handleSave = () => {
    setSaveError("");
    updateUser.mutate(
      {
        userId,
        data: {
          name: editForm.name.trim(),
          paused: editForm.paused,
          journeyStage: editForm.journeyStage,
          journeyDayIndex: editForm.journeyDayIndex,
          streak: editForm.streak,
          timezone: editForm.timezone.trim(),
          reminderTime: editForm.reminderTime.trim(),
          reminderTimeLocal: editForm.reminderTime.trim(),
        },
      },
      {
        onSuccess: () => setIsEditing(false),
        onError: (mutationError) => {
          setSaveError((mutationError as Error).message || "Failed to update user.");
        },
      },
    );
  };

  const handleDelete = () => {
    deleteUser.mutate(userId, {
      onSuccess: () => router.push("/users"),
      onError: () => setShowDeleteModal(false),
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-bg-secondary">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="space-y-4">
        <Link
          href="/users"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to users
        </Link>
        <div className="rounded-lg border border-border bg-bg-secondary px-5 py-10 text-center text-sm text-red-600">
          {(error as Error)?.message || "User not found."}
        </div>
      </div>
    );
  }

  const status = getUserStatus(user);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/users"
            className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Back to users
          </Link>
          <h2 className="mt-3 text-xl font-semibold text-primary sm:text-2xl">
            {user.name || "Unnamed user"}
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            {formatPhone(user.phone)} · Joined {formatTimestamp(user.joinedAt || user.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setSaveError("");
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-text-secondary transition-colors hover:text-primary"
              >
                <X className="size-4" />
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={updateUser.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-60"
              >
                {updateUser.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                Save changes
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-accent/10"
              >
                <Edit2 className="size-4" />
                Edit user
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100"
              >
                <Trash2 className="size-4" />
                Delete user
              </button>
            </>
          )}
        </div>
      </div>

      {saveError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {saveError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-lg border border-border bg-bg-secondary p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-base font-semibold text-primary">Profile details</h3>
            <span
              className={cn(
                "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold",
                status === "Active"
                  ? "bg-success/20 text-primary"
                  : "bg-accent/20 text-primary",
              )}
            >
              {status}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              {isEditing ? (
                <input
                  value={editForm.name}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none focus:border-accent"
                />
              ) : (
                <p className="text-sm text-text-primary">{user.name || "—"}</p>
              )}
            </Field>

            <Field label="Phone">
              <p className="text-sm text-text-primary">{formatPhone(user.phone)}</p>
            </Field>

            <Field label="Timezone">
              {isEditing ? (
                <input
                  value={editForm.timezone}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, timezone: event.target.value }))}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none focus:border-accent"
                />
              ) : (
                <p className="text-sm text-text-primary">{user.timezone || "—"}</p>
              )}
            </Field>

            <Field label="Reminder time">
              {isEditing ? (
                <input
                  value={editForm.reminderTime}
                  onChange={(event) => setEditForm((prev) => ({ ...prev, reminderTime: event.target.value }))}
                  placeholder="06:00"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none focus:border-accent"
                />
              ) : (
                <p className="text-sm text-text-primary">{user.reminderTime || user.reminderTimeLocal || "—"}</p>
              )}
            </Field>

            <Field label="Journey stage">
              {isEditing ? (
                <select
                  value={editForm.journeyStage}
                  onChange={(event) =>
                    setEditForm((prev) => ({
                      ...prev,
                      journeyStage: Number(event.target.value),
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none focus:border-accent"
                >
                  {JOURNEY_STAGES.map((stage) => (
                    <option key={stage.value} value={stage.value}>
                      {stage.label}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-sm text-text-primary">
                  {getStageLabel(user.journeyStage, user.journeyDayIndex)}
                </p>
              )}
            </Field>

            <Field label="Day in stage">
              {isEditing ? (
                <input
                  type="number"
                  min={1}
                  value={editForm.journeyDayIndex}
                  onChange={(event) =>
                    setEditForm((prev) => ({
                      ...prev,
                      journeyDayIndex: Number(event.target.value),
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none focus:border-accent"
                />
              ) : (
                <p className="text-sm text-text-primary">{user.journeyDayIndex ?? "—"}</p>
              )}
            </Field>

            <Field label="Current streak">
              {isEditing ? (
                <input
                  type="number"
                  min={0}
                  value={editForm.streak}
                  onChange={(event) =>
                    setEditForm((prev) => ({
                      ...prev,
                      streak: Number(event.target.value),
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none focus:border-accent"
                />
              ) : (
                <p className="text-sm text-text-primary">{user.streak ?? 0} days</p>
              )}
            </Field>

            <Field label="Account status">
              {isEditing ? (
                <label className="inline-flex items-center gap-2 text-sm text-text-primary">
                  <input
                    type="checkbox"
                    checked={editForm.paused}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, paused: event.target.checked }))
                    }
                    className="size-4 rounded border-border"
                  />
                  Paused
                </label>
              ) : (
                <p className="text-sm text-text-primary">{status}</p>
              )}
            </Field>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-bg-secondary p-5 shadow-sm">
            <h3 className="text-base font-semibold text-primary">Journey snapshot</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <SnapshotRow label="Vine stage" value={user.vineStage || "—"} />
              <SnapshotRow label="Quest week" value={String(user.questWeek ?? "—")} />
              <SnapshotRow
                label="Quest active"
                value={user.questActive ? "Yes" : "No"}
              />
              <SnapshotRow
                label="Declarations today"
                value={String(user.declarationsToday ?? 0)}
              />
              <SnapshotRow
                label="Last updated"
                value={formatTimestamp(user.updatedAt)}
              />
            </dl>
          </section>

          {user.awaitingOnboardingStep && (
            <section className="rounded-lg border border-accent/30 bg-accent/5 p-5">
              <h3 className="text-sm font-semibold text-primary">Onboarding in progress</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Waiting for: {user.awaitingOnboardingStep}
              </p>
            </section>
          )}
        </aside>
      </div>

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete User"
        description={`Are you sure you want to permanently delete ${user.name || formatPhone(user.phone)}? This will remove the user and all related journal, declaration, and quest history.`}
      />
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </p>
      {children}
    </div>
  );
}

function SnapshotRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="font-medium text-primary">{value}</dd>
    </div>
  );
}
