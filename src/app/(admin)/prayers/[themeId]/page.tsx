"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Edit2,
  Hash,
  Layers,
  Loader2,
  Plus,
  Settings2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  PrayerContentCard,
  PrayerContentEmptyState,
} from "@/components/prayers/prayer-content-card";
import { FormField, prayerInputClassName } from "@/components/prayers/form-field";
import { DeleteModal } from "@/components/ui/delete-modal";
import {
  useDeletePrayer,
  useDeleteTheme,
  useTheme,
  useThemePrayers,
  useUpdateTheme,
} from "@/lib/api/themes";
import { THEME_CATEGORIES, type Prayer } from "@/types/prayers";
import { cn } from "@/lib/utils";
import { ContentAttribution } from "@/components/ui/content-attribution";

type ThemeEditForm = {
  displayName: string;
  category: string;
  menuOrder: number;
  available: boolean;
};

export default function ThemeDetailPage({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const resolvedParams = use(params);
  const themeId = decodeURIComponent(resolvedParams.themeId);
  const router = useRouter();

  const { data: theme, isLoading, error } = useTheme(themeId);
  const { data: prayers = [], isLoading: prayersLoading } = useThemePrayers(themeId);
  const updateTheme = useUpdateTheme();
  const deleteTheme = useDeleteTheme();
  const deletePrayer = useDeletePrayer();

  const [isEditing, setIsEditing] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showDeleteThemeModal, setShowDeleteThemeModal] = useState(false);
  const [deletingPrayer, setDeletingPrayer] = useState<Prayer | null>(null);
  const [editForm, setEditForm] = useState<ThemeEditForm>({
    displayName: "",
    category: THEME_CATEGORIES[1],
    menuOrder: 1,
    available: true,
  });

  useEffect(() => {
    if (theme && !isEditing) {
      setEditForm({
        displayName: theme.displayName,
        category: theme.category,
        menuOrder: theme.menuOrder,
        available: theme.available,
      });
    }
  }, [theme, isEditing]);

  const nextPrayerIndex = useMemo(
    () => prayers.reduce((max, prayer) => Math.max(max, prayer.index || 0), 0) + 1,
    [prayers],
  );

  const configuredPrayers = useMemo(
    () => prayers.filter((prayer) => prayer.prayerText?.trim() || prayer.title?.trim()).length,
    [prayers],
  );

  const handleSaveTheme = () => {
    setSaveError("");
    updateTheme.mutate(
      {
        themeId,
        data: {
          displayName: editForm.displayName.trim(),
          category: editForm.category,
          menuOrder: editForm.menuOrder,
          available: editForm.available,
        },
      },
      {
        onSuccess: () => setIsEditing(false),
        onError: (mutationError) => {
          setSaveError((mutationError as Error).message || "Failed to update theme.");
        },
      },
    );
  };

  const handleDeleteTheme = () => {
    deleteTheme.mutate(themeId, {
      onSuccess: () => router.push("/prayers"),
    });
  };

  const handleDeletePrayer = () => {
    if (!deletingPrayer?.prayerId) return;

    deletePrayer.mutate(
      { themeId, prayerId: deletingPrayer.prayerId },
      { onSuccess: () => setDeletingPrayer(null) },
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-bg-secondary">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error || !theme) {
    return (
      <div className="space-y-4">
        <Link
          href="/prayers"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to themes
        </Link>
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-5 py-10 text-center text-sm text-red-700 dark:text-red-300">
          {(error as Error)?.message || "Theme not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/prayers"
        className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to themes
      </Link>

      <section className="overflow-hidden rounded-2xl border border-border bg-bg-secondary shadow-sm">
        <div className="border-b border-border bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_12%,transparent),transparent)] px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                    theme.available ? "bg-success/20 text-primary" : "bg-accent/20 text-primary",
                  )}
                >
                  {theme.available ? "Available in KNOCK" : "Hidden from menu"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  <Hash className="size-3" />
                  Menu #{theme.menuOrder}
                </span>
                <span className="inline-flex rounded-full bg-background px-2.5 py-1 text-xs font-semibold text-text-secondary">
                  {theme.category}
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-bold text-primary sm:text-3xl">{theme.displayName}</h1>
              <p className="mt-2 font-mono text-xs text-text-secondary">themeId: {theme.themeId}</p>
              <ContentAttribution
                className="mt-2"
                createdBy={theme.createdBy}
                publishedBy={theme.publishedBy}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:w-auto">
              <StatCard label="Prayers" value={String(prayers.length)} icon={BookOpen} />
              <StatCard label="Configured" value={String(configuredPrayers)} icon={Sparkles} />
              <StatCard label="Category" value={theme.category.split(" ")[0]} icon={Layers} className="col-span-2 sm:col-span-1" />
            </div>
          </div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="border-b border-border p-5 sm:p-6 lg:border-b-0 lg:border-r">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Settings2 className="size-4 text-accent" />
                <h2 className="text-sm font-semibold text-primary">Theme settings</h2>
              </div>
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-accent/10"
                >
                  <Edit2 className="size-3.5" />
                  Edit
                </button>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Display name">
                {isEditing ? (
                  <input
                    value={editForm.displayName}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, displayName: event.target.value }))
                    }
                    className={prayerInputClassName}
                  />
                ) : (
                  <p className="text-sm text-text-primary">{theme.displayName}</p>
                )}
              </FormField>

              <FormField label="Category">
                {isEditing ? (
                  <select
                    value={editForm.category}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, category: event.target.value }))
                    }
                    className={prayerInputClassName}
                  >
                    {THEME_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-text-primary">{theme.category}</p>
                )}
              </FormField>

              <FormField label="Menu order">
                {isEditing ? (
                  <input
                    type="number"
                    min={1}
                    value={editForm.menuOrder}
                    onChange={(event) =>
                      setEditForm((prev) => ({
                        ...prev,
                        menuOrder: Number(event.target.value),
                      }))
                    }
                    className={prayerInputClassName}
                  />
                ) : (
                  <p className="text-sm text-text-primary">{theme.menuOrder}</p>
                )}
              </FormField>

              <FormField label="KNOCK menu visibility">
                {isEditing ? (
                  <label className="inline-flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary">
                    <input
                      type="checkbox"
                      checked={editForm.available}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, available: event.target.checked }))
                      }
                      className="size-4 rounded border-border"
                    />
                    Show in KNOCK menu
                  </label>
                ) : (
                  <p className="text-sm text-text-primary">
                    {theme.available ? "Visible to users" : "Hidden from users"}
                  </p>
                )}
              </FormField>
            </div>

            {isEditing ? (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-5">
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
                  onClick={handleSaveTheme}
                  disabled={updateTheme.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-60"
                >
                  {updateTheme.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}
                  Save theme
                </button>
              </div>
            ) : null}

            {saveError ? (
              <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                {saveError}
              </div>
            ) : null}
          </div>

          <aside className="flex flex-col gap-3 p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              Quick actions
            </p>
            <Link
              href={`/prayers/${encodeURIComponent(themeId)}/prayers/create?index=${nextPrayerIndex}`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-background transition-colors hover:bg-primary/90"
            >
              <Plus className="size-4" />
              Add prayer
            </Link>
            <button
              type="button"
              onClick={() => setShowDeleteThemeModal(true)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 text-sm font-semibold text-red-700 transition-colors hover:bg-red-500/15 dark:text-red-300"
            >
              <Trash2 className="size-4" />
              Delete theme
            </button>
            <div className="mt-auto rounded-xl border border-border bg-background p-4 text-xs leading-5 text-text-secondary">
              Prayers are delivered sequentially in WhatsApp. Keep indexes ordered and complete each
              content block for a polished user experience.
            </div>
          </aside>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-primary">
              <BookOpen className="size-5 text-accent" />
              Prayer content
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Sequential messages for this theme — prayer, declaration, scripture, and reflection.
            </p>
          </div>
          <Link
            href={`/prayers/${encodeURIComponent(themeId)}/prayers/create?index=${nextPrayerIndex}`}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-bg-secondary px-3 text-xs font-semibold text-primary transition-colors hover:bg-accent/10"
          >
            <Plus className="size-4" />
            Add prayer #{nextPrayerIndex}
          </Link>
        </div>

        {prayersLoading ? (
          <div className="flex h-40 items-center justify-center rounded-xl border border-border bg-bg-secondary">
            <Loader2 className="size-7 animate-spin text-accent" />
          </div>
        ) : prayers.length === 0 ? (
          <PrayerContentEmptyState themeId={themeId} nextIndex={nextPrayerIndex} />
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {prayers.map((prayer) => (
              <PrayerContentCard
                key={prayer.prayerId || `${prayer.index}-${prayer.title}`}
                prayer={prayer}
                themeId={themeId}
                onDelete={setDeletingPrayer}
              />
            ))}
          </div>
        )}
      </section>

      <DeleteModal
        isOpen={showDeleteThemeModal}
        onClose={() => setShowDeleteThemeModal(false)}
        onConfirm={handleDeleteTheme}
        title="Delete Theme"
        description={`Are you sure you want to delete "${theme.displayName}"? This will permanently remove the theme and all prayers inside it.`}
      />

      <DeleteModal
        isOpen={deletingPrayer !== null}
        onClose={() => setDeletingPrayer(null)}
        onConfirm={handleDeletePrayer}
        title="Delete Prayer"
        description={`Are you sure you want to delete "${deletingPrayer?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  className,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-background px-4 py-3", className)}>
      <div className="flex items-center gap-2 text-text-secondary">
        <Icon className="size-3.5" />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-1 text-xl font-semibold text-primary">{value}</p>
    </div>
  );
}
