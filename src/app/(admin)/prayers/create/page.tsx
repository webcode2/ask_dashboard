"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { useCreateTheme } from "@/lib/api/themes";
import { THEME_CATEGORIES } from "@/types/prayers";

export default function CreateThemePage() {
  const router = useRouter();
  const createTheme = useCreateTheme();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    themeId: "",
    displayName: "",
    category: THEME_CATEGORIES[1] as string,
    menuOrder: 1,
    available: false,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    const themeId = form.themeId.trim().toLowerCase().replace(/\s+/g, "_");
    if (!themeId) {
      setError("Theme ID is required.");
      return;
    }

    createTheme.mutate(
      {
        themeId,
        data: {
          displayName: form.displayName.trim(),
          category: form.category,
          menuOrder: form.menuOrder,
          available: form.available,
        },
      },
      {
        onSuccess: () => router.push(`/prayers/${encodeURIComponent(themeId)}`),
        onError: (mutationError) => {
          setError((mutationError as Error).message || "Failed to create theme.");
        },
      },
    );
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/prayers"
        className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to themes
      </Link>

      <section className="rounded-lg border border-border bg-bg-secondary p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-primary">Create Prayer Theme</h2>
        <p className="mt-2 text-sm text-text-secondary">
          Add a new KNOCK theme. The theme ID becomes the Firestore document key.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Theme ID">
            <input
              value={form.themeId}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, themeId: event.target.value }))
              }
              placeholder="e.g. healing"
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-accent"
            />
          </Field>

          <Field label="Display name">
            <input
              value={form.displayName}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, displayName: event.target.value }))
              }
              placeholder="Healing — physical, emotional, mental"
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-accent"
            />
          </Field>

          <Field label="Category">
            <select
              value={form.category}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, category: event.target.value }))
              }
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-accent"
            >
              {THEME_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Menu order">
            <input
              type="number"
              min={1}
              value={form.menuOrder}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  menuOrder: Number(event.target.value),
                }))
              }
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-accent"
            />
          </Field>

          <label className="inline-flex items-center gap-2 text-sm text-text-primary">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, available: event.target.checked }))
              }
              className="size-4 rounded border-border"
            />
            Available in KNOCK menu
          </label>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={createTheme.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {createTheme.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            Create theme
          </button>
        </form>
      </section>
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
