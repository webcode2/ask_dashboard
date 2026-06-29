"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Headphones,
  Loader2,
  MessageSquareQuote,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  ContentPreview,
  FormField,
  FormSection,
  prayerInputClassName,
} from "@/components/prayers/form-field";
import { DeleteModal } from "@/components/ui/delete-modal";
import {
  useCreatePrayer,
  useDeletePrayer,
  usePrayer,
  useTheme,
  useUpdatePrayer,
} from "@/lib/api/themes";
import { type PrayerCreatePayload } from "@/types/prayers";
import { cn } from "@/lib/utils";

type PrayerForm = PrayerCreatePayload & {
  prayerText: string;
  declarationText: string;
  declarationAudioUrl: string;
  verse: string;
  reference: string;
  reflectionQuestion: string;
};

const emptyForm: PrayerForm = {
  title: "",
  prayerText: "",
  declarationText: "",
  declarationAudioUrl: "",
  verse: "",
  reference: "",
  reflectionQuestion: "",
  index: 1,
};

export function PrayerEditor({
  themeId,
  prayerId,
  isCreate,
  defaultIndex = 1,
}: {
  themeId: string;
  prayerId: string;
  isCreate: boolean;
  defaultIndex?: number;
}) {
  const router = useRouter();

  const { data: theme } = useTheme(themeId);
  const { data: prayer, isLoading, error } = usePrayer(themeId, isCreate ? "" : prayerId);
  const createPrayer = useCreatePrayer();
  const updatePrayer = useUpdatePrayer();
  const deletePrayer = useDeletePrayer();

  const [saveError, setSaveError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [form, setForm] = useState<PrayerForm>({
    ...emptyForm,
    index: defaultIndex,
  });

  useEffect(() => {
    if (!isCreate && prayer) {
      setForm({
        title: prayer.title || "",
        prayerText: prayer.prayerText || "",
        declarationText: prayer.declarationText || "",
        declarationAudioUrl: prayer.declarationAudioUrl || "",
        verse: prayer.verse || "",
        reference: prayer.reference || "",
        reflectionQuestion: prayer.reflectionQuestion || "",
        index: prayer.index || 1,
      });
    }
  }, [isCreate, prayer]);

  const completion = useMemo(() => {
    const fields = [
      form.title,
      form.prayerText,
      form.declarationText,
      form.verse,
      form.reference,
      form.reflectionQuestion,
      form.declarationAudioUrl,
    ];
    const filled = fields.filter((value) => value.trim()).length;
    return Math.round((filled / fields.length) * 100);
  }, [form]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSaveError("");

    if (isCreate) {
      createPrayer.mutate(
        { themeId, prayerId, data: form },
        {
          onSuccess: () => router.push(`/prayers/${encodeURIComponent(themeId)}`),
          onError: (mutationError) => {
            setSaveError((mutationError as Error).message || "Failed to create prayer.");
          },
        },
      );
      return;
    }

    updatePrayer.mutate(
      { themeId, prayerId, data: form },
      {
        onSuccess: () => router.push(`/prayers/${encodeURIComponent(themeId)}`),
        onError: (mutationError) => {
          setSaveError((mutationError as Error).message || "Failed to update prayer.");
        },
      },
    );
  };

  const handleDelete = () => {
    deletePrayer.mutate(
      { themeId, prayerId },
      {
        onSuccess: () => router.push(`/prayers/${encodeURIComponent(themeId)}`),
      },
    );
  };

  if (!isCreate && isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-surface">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!isCreate && (error || !prayer)) {
    return (
      <div className="space-y-4">
        <Link
          href={`/prayers/${encodeURIComponent(themeId)}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to theme
        </Link>
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-5 py-10 text-center text-sm text-red-700 dark:text-red-300">
          {(error as Error)?.message || "Prayer not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        href={`/prayers/${encodeURIComponent(themeId)}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to {theme?.displayName || "theme"}
      </Link>

      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="border-b border-border bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_10%,transparent),transparent)] px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  {isCreate ? "New prayer" : `Prayer #${form.index}`}
                </span>
                <span
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                    completion >= 80
                      ? "bg-success/20 text-primary"
                      : "bg-background text-text-secondary",
                  )}
                >
                  {completion}% complete
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-bold text-primary">
                {isCreate ? "Create prayer content" : form.title || "Edit prayer"}
              </h1>
              <p className="mt-1 text-sm text-text-secondary">
                {theme?.displayName || themeId}
                {!isCreate ? ` · ${prayerId}` : ""}
              </p>
            </div>

            {!isCreate ? (
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-500/15 dark:text-red-300"
              >
                <Trash2 className="size-4" />
                Delete
              </button>
            ) : null}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <FormSection
              title="Overview"
              description="Title and delivery order within this theme."
              icon={Sparkles}
            >
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_120px]">
                <FormField label="Title" hint="Shown in admin and message headers">
                  <input
                    value={form.title}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, title: event.target.value }))
                    }
                    placeholder="e.g. Day 1 — Peace in the storm"
                    className={prayerInputClassName}
                  />
                </FormField>

                <FormField label="Index" hint="Order">
                  <input
                    type="number"
                    min={1}
                    value={form.index}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        index: Number(event.target.value),
                      }))
                    }
                    className={prayerInputClassName}
                  />
                </FormField>
              </div>
            </FormSection>

            <FormSection
              title="Prayer & declaration"
              description="Core message content sent to users in WhatsApp."
              icon={MessageSquareQuote}
            >
              <FormField
                label="Prayer text"
                hint={`${form.prayerText.length} chars`}
              >
                <textarea
                  value={form.prayerText}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, prayerText: event.target.value }))
                  }
                  rows={6}
                  placeholder="Write the main prayer message..."
                  className={cn(prayerInputClassName, "min-h-[140px] resize-y")}
                />
              </FormField>

              <FormField
                label="Declaration text"
                hint={`${form.declarationText.length} chars`}
              >
                <textarea
                  value={form.declarationText}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, declarationText: event.target.value }))
                  }
                  rows={4}
                  placeholder="Short declaration the user can speak aloud..."
                  className={cn(prayerInputClassName, "min-h-[100px] resize-y")}
                />
              </FormField>
            </FormSection>

            <FormSection
              title="Scripture"
              description="Verse and reference shown with the prayer."
              icon={BookOpen}
            >
              <FormField label="Verse" hint={`${form.verse.length} chars`}>
                <textarea
                  value={form.verse}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, verse: event.target.value }))
                  }
                  rows={4}
                  placeholder="Scripture text..."
                  className={cn(prayerInputClassName, "min-h-[100px] resize-y")}
                />
              </FormField>

              <FormField label="Reference">
                <input
                  value={form.reference}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, reference: event.target.value }))
                  }
                  placeholder="e.g. Philippians 4:6-7"
                  className={prayerInputClassName}
                />
              </FormField>
            </FormSection>

            <FormSection
              title="Reflection & media"
              description="Follow-up question and optional declaration audio."
              icon={Headphones}
            >
              <FormField
                label="Reflection question"
                hint={`${form.reflectionQuestion.length} chars`}
              >
                <textarea
                  value={form.reflectionQuestion}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      reflectionQuestion: event.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Prompt the user to reflect or respond..."
                  className={cn(prayerInputClassName, "min-h-[88px] resize-y")}
                />
              </FormField>

              <FormField label="Declaration audio URL">
                <input
                  value={form.declarationAudioUrl}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      declarationAudioUrl: event.target.value,
                    }))
                  }
                  placeholder="https://..."
                  className={prayerInputClassName}
                />
              </FormField>
            </FormSection>

            {saveError ? (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                {saveError}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <button
                type="submit"
                disabled={createPrayer.isPending || updatePrayer.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-60"
              >
                {(createPrayer.isPending || updatePrayer.isPending) ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                {isCreate ? "Create prayer" : "Save changes"}
              </button>
              <Link
                href={`/prayers/${encodeURIComponent(themeId)}`}
                className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-text-secondary transition-colors hover:text-primary"
              >
                Cancel
              </Link>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Live preview
              </p>
              <p className="mt-1 text-xs leading-5 text-text-secondary">
                Approximate layout of content blocks as they appear in the bot flow.
              </p>
            </div>

            <ContentPreview label="Prayer" value={form.prayerText} />
            <ContentPreview label="Declaration" value={form.declarationText} />
            <ContentPreview label="Verse" value={form.verse} />
            <ContentPreview label="Reference" value={form.reference} emptyLabel="No reference" />
            <ContentPreview label="Reflection" value={form.reflectionQuestion} />
            {form.declarationAudioUrl.trim() ? (
              <ContentPreview label="Audio" value={form.declarationAudioUrl} />
            ) : null}
          </aside>
        </form>
      </section>

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Prayer"
        description="Are you sure you want to delete this prayer? This action cannot be undone."
      />
    </div>
  );
}
