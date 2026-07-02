"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Edit2,
  Headphones,
  MessageSquareQuote,
  Sparkles,
  Trash2,
} from "lucide-react";
import { type Prayer } from "@/types/prayers";
import { cn } from "@/lib/utils";
import { ContentPreview } from "./form-field";
import {
  ContentAttribution,
  PublishStatusBadge,
} from "@/components/ui/content-attribution";

const CONTENT_FIELDS: Array<{
  key: keyof Prayer;
  label: string;
}> = [
  { key: "prayerText", label: "Prayer" },
  { key: "declarationText", label: "Declaration" },
  { key: "verse", label: "Verse" },
  { key: "reference", label: "Reference" },
  { key: "reflectionQuestion", label: "Reflection" },
  { key: "declarationAudioUrl", label: "Audio URL" },
];

function countFilledFields(prayer: Prayer) {
  return CONTENT_FIELDS.filter(({ key }) => String(prayer[key] || "").trim()).length;
}

export function PrayerContentCard({
  prayer,
  themeId,
  onDelete,
}: {
  prayer: Prayer;
  themeId: string;
  onDelete: (prayer: Prayer) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const filledCount = countFilledFields(prayer);
  const totalFields = CONTENT_FIELDS.length;
  const completion = Math.round((filledCount / totalFields) * 100);
  const editHref = `/prayers/${encodeURIComponent(themeId)}/prayers/${encodeURIComponent(
    prayer.prayerId || `prayer-${prayer.index}`,
  )}`;

  return (
    <article
      className={cn(
        "overflow-hidden rounded-xl border bg-surface shadow-sm transition-all",
        expanded ? "border-accent ring-1 ring-accent/30" : "border-border hover:border-accent/40",
      )}
    >
      <div className="p-5">
        <div className="flex flex-wrap items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-background">
            {prayer.index}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-base font-semibold text-primary">{prayer.title || "Untitled prayer"}</h4>
              <PublishStatusBadge status={prayer.status} />
              {prayer.reference ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
                  <BookOpen className="size-3" />
                  {prayer.reference}
                </span>
              ) : null}
            </div>

            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
              {prayer.prayerText?.trim() || "No prayer text added yet."}
            </p>

            <ContentAttribution
              className="mt-2"
              createdBy={prayer.createdBy}
              publishedBy={prayer.publishedBy}
            />

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                  completion >= 80
                    ? "bg-success/20 text-primary"
                    : completion >= 40
                      ? "bg-accent/20 text-primary"
                      : "bg-border text-text-secondary",
                )}
              >
                {filledCount}/{totalFields} fields · {completion}%
              </span>
              {prayer.declarationAudioUrl?.trim() ? (
                <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
                  <Headphones className="size-3.5" />
                  Audio linked
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={editHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-primary transition-colors hover:bg-accent/10"
            >
              <Edit2 className="size-3.5" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => onDelete(prayer)}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-text-secondary transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
              aria-label={`Delete ${prayer.title}`}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-primary"
        >
          {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          {expanded ? "Hide content preview" : "Preview full content"}
        </button>
      </div>

      {expanded ? (
        <div className="grid gap-3 border-t border-border bg-background/50 p-5 md:grid-cols-2">
          <ContentPreview
            label="Prayer"
            value={prayer.prayerText}
            className="md:col-span-2"
          />
          <ContentPreview label="Declaration" value={prayer.declarationText} />
          <ContentPreview label="Verse" value={prayer.verse} />
          <ContentPreview label="Reference" value={prayer.reference} emptyLabel="No reference" />
          <ContentPreview
            label="Reflection question"
            value={prayer.reflectionQuestion}
            className="md:col-span-2"
          />
          {prayer.declarationAudioUrl?.trim() ? (
            <ContentPreview
              label="Declaration audio"
              value={prayer.declarationAudioUrl}
              className="md:col-span-2"
            />
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export function PrayerContentEmptyState({ themeId, nextIndex }: { themeId: string; nextIndex: number }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/50 px-6 py-14 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
        <Sparkles className="size-7" />
      </span>
      <h4 className="text-base font-semibold text-primary">No prayers yet</h4>
      <p className="mt-2 max-w-md text-sm leading-6 text-text-secondary">
        Add sequential prayer content for this theme. Each entry can include prayer text,
        declarations, scripture, and reflection prompts.
      </p>
      <Link
        href={`/prayers/${encodeURIComponent(themeId)}/prayers/create?index=${nextIndex}`}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-background transition-colors hover:bg-primary/90"
      >
        <MessageSquareQuote className="size-4" />
        Add first prayer
      </Link>
    </div>
  );
}
