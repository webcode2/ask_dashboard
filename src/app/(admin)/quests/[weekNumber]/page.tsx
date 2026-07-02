"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  Edit2,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { type QuestContent } from "@/types/quests";
import { useEffect, useState, use } from "react";
import { cn } from "@/lib/utils";
import { ContentAttribution } from "@/components/ui/content-attribution";
import {
  useQuest,
  useRefreshQuest,
  useUpdateQuest,
  useDeleteQuest,
} from "@/lib/api/quests";
import { uploadQuestIntroImage } from "@/lib/uploadMedia";
import { DeleteModal } from "@/components/ui/delete-modal";
import { cleanDayPayload, QUEST_DAYS_CONFIG } from "@/lib/quests/days-config";

type DayFormState = Record<string, string>;

const inputClassName =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary outline-none transition focus:border-accent";

export default function QuestDetailsPage({
  params,
}: {
  params: Promise<{ weekNumber: string }>;
}) {
  const resolvedParams = use(params);
  const originalWeekNumber = parseInt(resolvedParams.weekNumber, 10);
  const router = useRouter();

  const {
    data: quest,
    isLoading,
    error,
    isFetching,
  } = useQuest(originalWeekNumber);
  const updateQuest = useUpdateQuest();
  const deleteQuest = useDeleteQuest();
  const refreshQuests = useRefreshQuest(originalWeekNumber);

  const [isEditingWeek, setIsEditingWeek] = useState(false);
  const [weekEditForm, setWeekEditForm] = useState({
    weekNumber: 1,
    status: "draft" as "draft" | "published",
    levelTracker: "",
    weeklyChapterSpan: "",
    weekIntro: "",
    introImageUrl: "",
  });

  const [editingDay, setEditingDay] = useState<string | null>(null);
  const [dayEditForm, setDayEditForm] = useState<DayFormState>({});
  const [savingDay, setSavingDay] = useState<string | null>(null);
  const [savedDay, setSavedDay] = useState<string | null>(null);
  const [daySaveError, setDaySaveError] = useState("");
  const [weekSaveError, setWeekSaveError] = useState("");

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (quest && !isEditingWeek) {
      setWeekEditForm({
        weekNumber: quest.weekNumber || 1,
        status: quest.status || "draft",
        levelTracker: quest.levelTracker || "",
        weeklyChapterSpan: quest.weeklyChapterSpan || "",
        weekIntro: quest.weekIntro || "",
        introImageUrl: quest.introImageUrl || "",
      });
    }
  }, [quest, isEditingWeek]);

  useEffect(() => {
    if (!savedDay) return;
    const timer = window.setTimeout(() => setSavedDay(null), 2500);
    return () => window.clearTimeout(timer);
  }, [savedDay]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshQuests();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDelete = () => {
    deleteQuest.mutate(originalWeekNumber, {
      onSuccess: () => router.push("/quests"),
    });
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(objectUrl);
    setIsUploadingImage(true);
    setUploadError("");

    try {
      const finalUrl = await uploadQuestIntroImage(file, weekEditForm.weekNumber);
      setWeekEditForm((prev) => ({ ...prev, introImageUrl: finalUrl }));
    } catch (err) {
      setUploadError((err as Error).message || "Failed to upload image");
    } finally {
      setIsUploadingImage(false);
      setLocalPreviewUrl(null);
      URL.revokeObjectURL(objectUrl);
      event.target.value = "";
    }
  };

  const handleSaveWeek = () => {
    if (!quest) return;
    setWeekSaveError("");

    let finalImageUrl = weekEditForm.introImageUrl;
    if (!finalImageUrl?.trim()) {
      finalImageUrl = quest.introImageUrl || "";
    }

    const payload: Partial<QuestContent> = {
      weekNumber: weekEditForm.weekNumber,
      status: weekEditForm.status,
      levelTracker: weekEditForm.levelTracker,
      weeklyChapterSpan: weekEditForm.weeklyChapterSpan,
      weekIntro: weekEditForm.weekIntro,
    };

    if (finalImageUrl?.trim()) {
      payload.introImageUrl = finalImageUrl.trim();
    }

    updateQuest.mutate(
      { weekNumber: originalWeekNumber, data: payload },
      {
        onSuccess: () => {
          setIsEditingWeek(false);
          if (weekEditForm.weekNumber !== originalWeekNumber) {
            router.replace(`/quests/${weekEditForm.weekNumber}`);
          }
        },
        onError: (err) => {
          setWeekSaveError(err.message || "Failed to save quest details.");
        },
      },
    );
  };

  const startEditDay = (dayKey: string) => {
    setDaySaveError("");
    setEditingDay(dayKey);
    const dayData =
      (quest?.days as Record<string, Record<string, string>> | undefined)?.[dayKey] || {};
    setDayEditForm(
      Object.fromEntries(Object.entries(dayData).map(([key, value]) => [key, String(value || "")])),
    );
  };

  const cancelEditDay = () => {
    setEditingDay(null);
    setDayEditForm({});
    setDaySaveError("");
  };

  const saveDay = (dayKey: string) => {
    if (!quest) return;

    setSavingDay(dayKey);
    setDaySaveError("");

    const cleanedDay = cleanDayPayload(dayEditForm);
    const updatedDays = {
      ...(quest.days || {}),
      [dayKey]: cleanedDay,
    };

    updateQuest.mutate(
      {
        weekNumber: originalWeekNumber,
        data: { days: updatedDays },
      },
      {
        onSuccess: () => {
          setEditingDay(null);
          setDayEditForm({});
          setSavingDay(null);
          setSavedDay(dayKey);
        },
        onError: (err) => {
          setSavingDay(null);
          setDaySaveError(err.message || "Failed to save daily content.");
        },
      },
    );
  };

  if (isLoading && !quest) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-bg-secondary">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error || !quest) {
    return (
      <div className="space-y-6">
        <Link
          href="/quests"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Quests
        </Link>
        <div className="rounded-xl border border-border bg-bg-secondary p-6 text-center">
          <p className="text-red-600">Quest not found or error loading.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/quests"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Quests
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-bg-secondary px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-primary disabled:opacity-50"
          >
            <RefreshCw
              className={cn("size-4", (isRefreshing || isFetching) && "animate-spin")}
            />
            Refresh
          </button>
          {!isEditingWeek && (
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100"
            >
              <Trash2 className="size-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      <section className="rounded-xl border border-border bg-bg-secondary p-6 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="flex-1">
            {isEditingWeek ? (
              <div className="space-y-4">
                <span className="inline-flex rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  Editing week details
                </span>
                <div className="grid gap-4 md:grid-cols-3">
                  <Field label="Week number">
                    <input
                      type="number"
                      min={1}
                      value={weekEditForm.weekNumber}
                      onChange={(event) =>
                        setWeekEditForm((prev) => ({
                          ...prev,
                          weekNumber: parseInt(event.target.value, 10) || prev.weekNumber,
                        }))
                      }
                      className={inputClassName}
                    />
                  </Field>
                  <Field label="Level tracker">
                    <input
                      type="text"
                      value={weekEditForm.levelTracker}
                      onChange={(event) =>
                        setWeekEditForm((prev) => ({ ...prev, levelTracker: event.target.value }))
                      }
                      className={inputClassName}
                      placeholder="LEVEL 3.2"
                    />
                  </Field>
                  <Field label="Weekly chapters">
                    <input
                      type="text"
                      value={weekEditForm.weeklyChapterSpan}
                      onChange={(event) =>
                        setWeekEditForm((prev) => ({
                          ...prev,
                          weeklyChapterSpan: event.target.value,
                        }))
                      }
                      className={inputClassName}
                      placeholder="Exodus 8-24"
                    />
                  </Field>
                </div>
                <Field label="Week introduction">
                  <textarea
                    value={weekEditForm.weekIntro}
                    onChange={(event) =>
                      setWeekEditForm((prev) => ({ ...prev, weekIntro: event.target.value }))
                    }
                    rows={4}
                    className={cn(inputClassName, "resize-none")}
                  />
                </Field>
              </div>
            ) : (
              <>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wider",
                      quest.status === "published"
                        ? "bg-green-500/10 text-green-600"
                        : "bg-orange-500/10 text-orange-600",
                    )}
                  >
                    {quest.status}
                  </span>
                  <span className="inline-flex rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                    Week {quest.weekNumber}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary">
                    <BookOpen className="size-4" />
                    {quest.weeklyChapterSpan || "No chapters set"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditingWeek(true)}
                    className="ml-auto inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-accent/10"
                  >
                    <Edit2 className="size-3.5" />
                    Edit
                  </button>
                </div>
                <h1 className="text-2xl font-bold text-primary sm:text-3xl">
                  {quest.levelTracker || `Week ${quest.weekNumber}`}
                </h1>
                <p className="mt-3 max-w-3xl whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                  {quest.weekIntro || "No introduction added yet."}
                </p>
                <ContentAttribution
                  className="mt-3"
                  createdBy={quest.createdBy}
                  publishedBy={quest.publishedBy}
                />
              </>
            )}
          </div>

          {isEditingWeek ? (
            <div className="w-full shrink-0 lg:w-80">
              <div className="rounded-xl border border-border bg-background p-4">
                <Field label="Intro image">
                  {(localPreviewUrl || weekEditForm.introImageUrl) ? (
                    <div className="relative mb-3 aspect-video overflow-hidden rounded-lg border border-border">
                      <img
                        src={localPreviewUrl || weekEditForm.introImageUrl}
                        alt="Intro preview"
                        className={cn(
                          "h-full w-full object-cover",
                          isUploadingImage && "opacity-50 blur-sm",
                        )}
                      />
                      {isUploadingImage && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Loader2 className="size-6 animate-spin text-primary" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mb-3 flex aspect-video flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface text-text-secondary">
                      <Upload className="mb-2 size-5 opacity-50" />
                      <span className="text-xs">No image selected</span>
                    </div>
                  )}
                  <label className="relative block">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isUploadingImage}
                      className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
                    />
                    <span className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-bg-secondary px-3 py-2 text-sm font-medium text-primary">
                      {isUploadingImage ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Upload className="size-4" />
                      )}
                      Upload image
                    </span>
                  </label>
                  {uploadError && <p className="mt-2 text-xs text-red-600">{uploadError}</p>}
                  <input
                    type="text"
                    value={weekEditForm.introImageUrl}
                    onChange={(event) =>
                      setWeekEditForm((prev) => ({ ...prev, introImageUrl: event.target.value }))
                    }
                    placeholder="Or paste image URL"
                    className={cn(inputClassName, "mt-3")}
                  />
                </Field>
              </div>
            </div>
          ) : quest.introImageUrl ? (
            <div className="w-full shrink-0 overflow-hidden rounded-xl border border-border lg:w-80">
              <img
                src={quest.introImageUrl}
                alt="Week introduction"
                className="aspect-video w-full object-cover"
              />
            </div>
          ) : null}
        </div>

        {isEditingWeek && (
          <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setWeekEditForm((prev) => ({
                    ...prev,
                    status: prev.status === "published" ? "draft" : "published",
                  }))
                }
                className={cn(
                  "relative inline-flex h-6 w-11 rounded-full transition-colors",
                  weekEditForm.status === "published" ? "bg-green-500" : "bg-border",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-5 rounded-full bg-background shadow transition-transform",
                    weekEditForm.status === "published" ? "translate-x-5" : "translate-x-0.5",
                  )}
                />
              </button>
              <span className="text-sm font-medium text-primary">
                {weekEditForm.status === "published" ? "Published" : "Draft"}
              </span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditingWeek(false);
                  setWeekSaveError("");
                }}
                className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-text-secondary transition-colors hover:text-primary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveWeek}
                disabled={updateQuest.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-60"
              >
                {updateQuest.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                Save week
              </button>
            </div>
          </div>
        )}

        {weekSaveError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {weekSaveError}
          </div>
        )}
      </section>

      {!isEditingWeek && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-primary">
                <Calendar className="size-5 text-accent" />
                Daily Content
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Edit each day&apos;s messages. Changes save individually to this quest week.
              </p>
            </div>
          </div>

          {daySaveError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {daySaveError}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {QUEST_DAYS_CONFIG.map((dayConfig) => {
              const isEditing = editingDay === dayConfig.key;
              const dayData =
                (quest.days as Record<string, Record<string, string>> | undefined)?.[
                  dayConfig.key
                ] || {};
              const filledFields = dayConfig.fields.filter((field) => dayData[field.name]);
              const isConfigured = filledFields.length > 0;
              const isSaving = savingDay === dayConfig.key;
              const justSaved = savedDay === dayConfig.key;

              return (
                <article
                  key={dayConfig.key}
                  className={cn(
                    "flex flex-col rounded-xl border bg-surface shadow-sm transition-all",
                    isEditing
                      ? "border-accent ring-1 ring-accent/40"
                      : "border-border hover:border-accent/40",
                  )}
                >
                  <header className="flex items-center justify-between border-b border-border px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-primary">{dayConfig.label}</p>
                      <p className="text-xs text-text-secondary">
                        {isConfigured
                          ? `${filledFields.length} field${filledFields.length === 1 ? "" : "s"} configured`
                          : "Not configured"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {justSaved && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success/20 px-2 py-1 text-[11px] font-semibold text-primary">
                          <Check className="size-3" />
                          Saved
                        </span>
                      )}
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => startEditDay(dayConfig.key)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-accent/10"
                        >
                          <Edit2 className="size-3.5" />
                          {isConfigured ? "Edit" : "Add"}
                        </button>
                      )}
                    </div>
                  </header>

                  <div className="flex flex-1 flex-col px-4 py-4">
                    {isEditing ? (
                      <div className="space-y-3">
                        {dayConfig.fields.map((field) => (
                          <Field key={field.name} label={field.label}>
                            {field.type === "textarea" ? (
                              <textarea
                                value={dayEditForm[field.name] || ""}
                                onChange={(event) =>
                                  setDayEditForm((prev) => ({
                                    ...prev,
                                    [field.name]: event.target.value,
                                  }))
                                }
                                rows={3}
                                className={cn(inputClassName, "resize-y")}
                              />
                            ) : (
                              <input
                                type="text"
                                value={dayEditForm[field.name] || ""}
                                onChange={(event) =>
                                  setDayEditForm((prev) => ({
                                    ...prev,
                                    [field.name]: event.target.value,
                                  }))
                                }
                                className={inputClassName}
                                placeholder={
                                  field.name.includes("Link") ? "https://..." : undefined
                                }
                              />
                            )}
                          </Field>
                        ))}
                      </div>
                    ) : isConfigured ? (
                      <div className="space-y-3">
                        {filledFields.map((field) => {
                          const value = dayData[field.name];
                          return (
                            <div key={field.name}>
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
                                {field.label}
                              </p>
                              {field.name === "videoLink" ? (
                                <a
                                  href={value}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-accent/10 px-2.5 py-1.5 text-sm font-medium text-accent hover:underline"
                                >
                                  <Video className="size-4" />
                                  Watch video
                                </a>
                              ) : (
                                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-primary">
                                  {value}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-background px-4 py-8 text-center">
                        <p className="text-sm text-text-secondary">
                          No content yet. Click Add to configure {dayConfig.label}.
                        </p>
                      </div>
                    )}
                  </div>

                  {isEditing && (
                    <footer className="flex items-center justify-end gap-2 border-t border-border px-4 py-3">
                      <button
                        type="button"
                        onClick={cancelEditDay}
                        disabled={isSaving}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold text-text-secondary transition-colors hover:text-primary disabled:opacity-50"
                      >
                        <X className="size-4" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveDay(dayConfig.key)}
                        disabled={isSaving}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-60"
                      >
                        {isSaving ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Check className="size-4" />
                        )}
                        Save day
                      </button>
                    </footer>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Quest Week"
        description="Are you sure you want to delete this entire quest week? This action cannot be undone and will permanently remove all activities."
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
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </label>
      {children}
    </div>
  );
}
