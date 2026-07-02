"use client";

import { useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, ArrowRight, BookOpen, LayoutGrid, List, Trash2, Plus, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuests, useDeleteQuest } from "@/lib/api/quests";
import { cn } from "@/lib/utils";
import { ContentAttribution } from "@/components/ui/content-attribution";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";
import { DeleteModal } from "@/components/ui/delete-modal";

// useSearchParams() must live inside a Suspense boundary in Next.js.
// QuestsPageInner contains all the logic; the default export provides the boundary.
function QuestsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read current page from URL, fallback to 1
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = [20, 30, 40, 50].includes(Number(searchParams.get("limit")))
    ? Number(searchParams.get("limit"))
    : 20;
  const weekNumberFilter = searchParams.get("weekNumber")?.trim() || "";
  const levelFilter = searchParams.get("level")?.trim() || "";

  // Persist the view preference to local storage
  const [view, setView] = useLocalStorage<"grid" | "list">("quest-list-view", "grid");

  const weekNumberValue = weekNumberFilter ? Number(weekNumberFilter) : undefined;
  const { data, isLoading } = useQuests(page, limit, {
    weekNumber: Number.isFinite(weekNumberValue) ? weekNumberValue : undefined,
    level: levelFilter || undefined,
  });
  const quests = data?.quests || [];
  const totalPages = data?.totalPages || 1;

  const deleteQuest = useDeleteQuest();

  const setPage = useCallback((newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(newPage));
    router.replace(`/quests?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);

  const setLimit = useCallback((newLimit: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("limit", String(newLimit));
    params.set("page", "1");
    router.replace(`/quests?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    const currentWeek = params.get("weekNumber")?.trim() || "";
    const currentLevel = params.get("level")?.trim() || "";

    // Keep existing values if present; these are controlled by inputs below.
    if (currentWeek) params.set("weekNumber", currentWeek);
    if (currentLevel) params.set("level", currentLevel);

    params.set("page", "1");
    router.replace(`/quests?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);

  const setFilterParam = useCallback((key: "weekNumber" | "level", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) params.set(key, value.trim());
    else params.delete(key);
    params.set("page", "1");
    router.replace(`/quests?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);

  const [deletingQuest, setDeletingQuest] = useState<number | null>(null);

  const handleDeleteClick = (e: React.MouseEvent, weekNumber: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDeletingQuest(weekNumber);
  };

  const confirmDelete = () => {
    if (deletingQuest !== null) {
      deleteQuest.mutate(deletingQuest, {
        onSuccess: () => setDeletingQuest(null)
      });
    }
  };

  const handleCreateWeek = () => router.push('/quests/create');

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <p className="max-w-2xl text-sm leading-6 text-text-secondary">
            Manage weekly quest content, reading coverage, and daily messages.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 text-sm text-text-secondary lg:flex">
            <span>Week</span>
            <input
              value={weekNumberFilter}
              onChange={(e) => setFilterParam("weekNumber", e.target.value)}
              inputMode="numeric"
              placeholder="e.g. 12"
              className="h-9 w-24 rounded-lg border border-border bg-background px-2 text-sm text-text-primary"
            />
            <span>Level</span>
            <input
              value={levelFilter}
              onChange={(e) => setFilterParam("level", e.target.value)}
              placeholder="exact match"
              className="h-9 w-40 rounded-lg border border-border bg-background px-2 text-sm text-text-primary"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <span>Per page</span>
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-text-primary"
            >
              <option value={20}>20</option>
              <option value={30}>30</option>
              <option value={40}>40</option>
              <option value={50}>50</option>
            </select>
          </div>
          <div className="flex rounded-lg border border-border bg-background p-1">
            <button
              onClick={() => setView("grid")}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                view === "grid" ? "bg-primary text-background" : "text-text-secondary hover:text-primary"
              )}
            >
              <LayoutGrid className="size-4" />
              <span className="sr-only">Grid</span>
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                view === "list" ? "bg-primary text-background" : "text-text-secondary hover:text-primary"
              )}
            >
              <List className="size-4" />
              <span className="sr-only">List</span>
            </button>
          </div>
          <button
            onClick={handleCreateWeek}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary/90"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Create Week</span>
          </button>
        </div>
      </section>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-bg-secondary">
          <Loader2 className="size-8 animate-spin text-accent" />
        </div>
      ) : quests.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface py-24 text-center px-4 shadow-sm">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-accent/10 shadow-inner">
            <Sparkles className="size-10 text-accent" />
          </div>
          <h3 className="mb-3 text-2xl font-bold text-primary tracking-tight">Your Quest Journey Begins Here</h3>
          <p className="mb-8 max-w-md text-base text-text-secondary leading-relaxed">
            You haven&apos;t created any quests yet. Start building your interactive weekly content, readings, and daily activities to engage your community!
          </p>
          <button
            onClick={handleCreateWeek}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-8 py-3.5 text-base font-bold text-background shadow-md transition-all hover:bg-accent/90 hover:scale-105 active:scale-95"
          >
            <Plus className="size-5" />
            Create Your First Quest
          </button>
        </div>
      ) : view === "grid" ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quests.map((quest) => (
            <Link
              key={quest.weekNumber}
              href={`/quests/${quest.weekNumber}`}
              className="group relative flex flex-col rounded-lg border border-border bg-bg-secondary p-5 transition-all hover:border-accent hover:shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                    Week {quest.weekNumber}
                  </span>
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                    quest.status === "published"
                      ? "bg-green-500/10 text-green-600"
                      : "bg-orange-500/10 text-orange-600"
                  )}>
                    {quest.status}
                  </span>
                </div>
                <div className="flex items-center gap-1 z-10">
                  <button
                    onClick={(e) => handleDeleteClick(e, quest.weekNumber)}
                    className="p-1.5 text-text-secondary hover:text-error hover:bg-error/10 rounded-md transition-colors"
                    title="Delete Quest"
                  >
                    <Trash2 className="size-4" />
                  </button>
                  <ArrowRight className="ml-1 size-4 text-text-secondary transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                </div>
              </div>
              <h3 className="mb-1 text-lg font-semibold text-primary">
                {quest.levelTracker}
              </h3>
              <div className="mb-4 flex items-center gap-1.5 text-sm text-text-secondary">
                <BookOpen className="size-4" />
                <span>{quest.weeklyChapterSpan}</span>
              </div>
              <p className="mt-auto line-clamp-2 text-sm text-text-secondary">
                {quest.weekIntro}
              </p>
              <ContentAttribution
                className="mt-3"
                createdBy={quest.createdBy}
                publishedBy={quest.publishedBy}
              />
            </Link>
          ))}
        </section>
      ) : (
        <section className="flex flex-col gap-3">
          {quests.map((quest) => (
            <Link
              key={quest.weekNumber}
              href={`/quests/${quest.weekNumber}`}
              className="group flex flex-col items-start gap-4 rounded-lg border border-border bg-bg-secondary p-4 transition-all hover:border-accent hover:shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex w-32 shrink-0 flex-col items-start gap-1">
                <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  Week {quest.weekNumber}
                </span>
                <span className={cn(
                  "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                  quest.status === "published"
                    ? "bg-green-500/10 text-green-600"
                    : "bg-orange-500/10 text-orange-600"
                )}>
                  {quest.status}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
                <div className="w-48 shrink-0">
                  <h3 className="text-sm font-semibold text-primary group-hover:text-accent">
                    {quest.levelTracker}
                  </h3>
                </div>
                <div className="flex w-48 shrink-0 items-center gap-1.5 text-sm text-text-secondary">
                  <BookOpen className="size-4" />
                  <span className="truncate">{quest.weeklyChapterSpan}</span>
                </div>
                <div className="flex-1">
                  <p className="line-clamp-1 text-sm text-text-secondary">
                    {quest.weekIntro}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:ml-4 z-10">
                <button
                  onClick={(e) => handleDeleteClick(e, quest.weekNumber)}
                  className="hidden p-1.5 text-text-secondary hover:text-error hover:bg-error/10 rounded-md transition-colors sm:block"
                  title="Delete Quest"
                >
                  <Trash2 className="size-4" />
                </button>
                <ArrowRight className="hidden size-4 text-text-secondary transition-transform group-hover:translate-x-1 group-hover:text-accent sm:block" />
              </div>
            </Link>
          ))}
        </section>
      )}

      {quests.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-primary disabled:opacity-50"
          >
            <ChevronLeft className="size-4" />
            Prev
          </button>
          <span className="text-sm text-text-secondary">
            Page <span className="font-medium text-text-primary">{page}</span> of{" "}
            <span className="font-medium text-text-primary">{totalPages}</span>
          </span>
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-primary disabled:opacity-50"
          >
            Next
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      {/* Pagination Controls */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4 border-t border-border mt-6">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            aria-label="Previous page"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md border border-border bg-bg-secondary text-text-secondary hover:bg-background hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="size-4" />
            Prev
          </button>

          {/* Page number pills */}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
            .reduce<(number | '...')[]>((acc, p, idx, arr) => {
              if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('...');
              acc.push(p);
              return acc;
            }, [])
            .map((item, idx) =>
              item === '...' ? (
                <span key={`ellipsis-${idx}`} className="px-1 text-text-secondary select-none">…</span>
              ) : (
                <button
                  key={item}
                  onClick={() => setPage(item as number)}
                  aria-current={page === item ? 'page' : undefined}
                  className={cn(
                    "min-w-9 h-9 px-3 text-sm font-medium rounded-md border transition-colors",
                    page === item
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-surface text-text-secondary hover:bg-background hover:text-primary"
                  )}
                >
                  {item}
                </button>
              )
            )}

          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            aria-label="Next page"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md border border-border bg-bg-secondary text-text-secondary hover:bg-background hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      <DeleteModal
        isOpen={deletingQuest !== null}
        onClose={() => setDeletingQuest(null)}
        onConfirm={confirmDelete}
        title="Delete Quest Week"
        description="Are you sure you want to delete this entire quest week? This action cannot be undone and will permanently remove all activities."
      />
    </div>
  );
}

export default function QuestsPage() {
  return (
    <Suspense fallback={
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-bg-secondary">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    }>
      <QuestsPageInner />
    </Suspense>
  );
}
