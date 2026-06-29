"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronRight,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { DeleteModal } from "@/components/ui/delete-modal";
import {
  useDeleteTheme,
  useThemes,
  useUpdateTheme,
} from "@/lib/api/themes";
import { type PrayerTheme } from "@/types/prayers";
import { cn } from "@/lib/utils";

type ViewMode = "list" | "grid";

function ThemeCard({
  theme,
  viewMode,
  onToggleAvailability,
  onDelete,
  isUpdating,
}: {
  theme: PrayerTheme;
  viewMode: ViewMode;
  onToggleAvailability: (theme: PrayerTheme) => void;
  onDelete: (theme: PrayerTheme) => void;
  isUpdating: boolean;
}) {
  const badges = (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
        #{theme.menuOrder}
      </span>
      <span
        className={cn(
          "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
          theme.available ? "bg-success/20 text-primary" : "bg-accent/20 text-primary",
        )}
      >
        {theme.available ? "Available" : "Hidden"}
      </span>
    </div>
  );

  const actions = (
    <div className={cn("flex flex-wrap items-center gap-2", viewMode === "grid" && "w-full pt-1")}>
      <button
        type="button"
        onClick={() => onToggleAvailability(theme)}
        disabled={isUpdating}
        className="inline-flex h-9 items-center rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-primary transition-colors hover:bg-accent/10"
      >
        {theme.available ? "Hide" : "Show"}
      </button>
      <button
        type="button"
        onClick={() => onDelete(theme)}
        className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
        aria-label={`Delete ${theme.displayName}`}
      >
        <Trash2 className="size-4" />
      </button>
      <Link
        href={`/prayers/${encodeURIComponent(theme.themeId)}`}
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-primary px-3 text-xs font-semibold text-background transition-colors hover:bg-primary/90",
          viewMode === "grid" && "flex-1 justify-center",
        )}
      >
        Manage
        <ChevronRight className="size-4" />
      </Link>
    </div>
  );

  if (viewMode === "grid") {
    return (
      <div className="flex h-full flex-col rounded-lg border border-border bg-background p-4">
        {badges}
        <h4 className="mt-3 line-clamp-2 text-sm font-semibold text-primary">{theme.displayName}</h4>
        <p className="mt-1 truncate text-xs text-text-secondary">ID: {theme.themeId}</p>
        <div className="mt-auto pt-4">{actions}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        {badges}
        <h4 className="mt-2 text-base font-semibold text-primary">{theme.displayName}</h4>
        <p className="mt-1 text-xs text-text-secondary">ID: {theme.themeId}</p>
      </div>
      {actions}
    </div>
  );
}

export default function PrayersPage() {
  const router = useRouter();
  const { data: themes = [], isLoading, error } = useThemes();
  const updateTheme = useUpdateTheme();
  const deleteTheme = useDeleteTheme();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [deletingTheme, setDeletingTheme] = useState<PrayerTheme | null>(null);

  const categories = useMemo(() => {
    const values = new Set(themes.map((theme) => theme.category).filter(Boolean));
    return ["All", ...Array.from(values).sort()];
  }, [themes]);

  const filteredThemes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return themes.filter((theme) => {
      const matchesCategory =
        categoryFilter === "All" || theme.category === categoryFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        theme.displayName.toLowerCase().includes(normalizedQuery) ||
        theme.themeId.toLowerCase().includes(normalizedQuery) ||
        theme.category.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [themes, query, categoryFilter]);

  const groupedThemes = useMemo(() => {
    const groups = new Map<string, PrayerTheme[]>();

    for (const theme of filteredThemes) {
      const key = theme.category || "Uncategorized";
      const existing = groups.get(key) || [];
      existing.push(theme);
      groups.set(key, existing);
    }

    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredThemes]);

  const handleToggleAvailability = (theme: PrayerTheme) => {
    updateTheme.mutate({
      themeId: theme.themeId,
      data: { available: !theme.available },
    });
  };

  const confirmDelete = () => {
    if (!deletingTheme) return;

    deleteTheme.mutate(deletingTheme.themeId, {
      onSuccess: () => setDeletingTheme(null),
    });
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-medium text-text-secondary">
            KNOCK prayer themes
          </p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">
            Prayer Theme Management
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Manage theme ordering, availability toggles, and daily prayer content
            for the KNOCK menu and journey cards.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-border bg-surface px-4 py-3">
            <p className="text-xs text-text-secondary">Total Themes</p>
            <p className="mt-1 text-2xl font-semibold text-primary">
              {themes.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/prayers/create")}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary/90"
          >
            <Plus className="size-4" />
            Create Theme
          </button>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, ID, or category"
              className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-3 text-sm text-text-primary outline-none transition focus:border-accent"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-lg border border-border bg-background p-1"
              role="group"
              aria-label="Theme layout"
            >
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors",
                  viewMode === "list"
                    ? "bg-primary text-background"
                    : "text-text-secondary hover:text-primary",
                )}
              >
                <List className="size-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors",
                  viewMode === "grid"
                    ? "bg-primary text-background"
                    : "text-text-secondary hover:text-primary",
                )}
              >
                <LayoutGrid className="size-3.5" />
                Grid
              </button>
            </div>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium text-text-secondary outline-none transition focus:border-accent focus:ring-1 focus:ring-accent hover:text-primary focus:bg-accent/5 focus:text-primary"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All Categories" : category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="size-8 animate-spin text-accent" />
          </div>
        ) : error ? (
          <div className="px-5 py-10 text-center text-sm text-red-600">
            {(error as Error).message || "Failed to load themes."}
          </div>
        ) : filteredThemes.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-accent/10">
              <BookOpen className="size-8 text-accent" />
            </div>
            <p className="text-sm text-text-secondary">
              No themes match your current filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {groupedThemes.map(([category, categoryThemes]) => (
              <div key={category} className="px-5 py-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  {category}
                </h3>
                <div
                  className={cn(
                    viewMode === "grid"
                      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                      : "space-y-3",
                  )}
                >
                  {categoryThemes.map((theme) => (
                    <ThemeCard
                      key={theme.themeId}
                      theme={theme}
                      viewMode={viewMode}
                      onToggleAvailability={handleToggleAvailability}
                      onDelete={setDeletingTheme}
                      isUpdating={updateTheme.isPending}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <DeleteModal
        isOpen={deletingTheme !== null}
        onClose={() => setDeletingTheme(null)}
        onConfirm={confirmDelete}
        title="Delete Theme"
        description={`Are you sure you want to delete "${deletingTheme?.displayName}"? This will permanently remove the theme and all prayers inside it.`}
      />
    </div>
  );
}
