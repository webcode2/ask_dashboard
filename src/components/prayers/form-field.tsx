import { cn } from "@/lib/utils";

export const prayerInputClassName =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

export function FormField({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{label}</p>
        {hint ? <span className="text-xs text-text-secondary">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

export function FormSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-background p-5">
      <div className="mb-4 flex items-start gap-3">
        {Icon ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
            <Icon className="size-4" />
          </span>
        ) : null}
        <div>
          <h3 className="text-sm font-semibold text-primary">{title}</h3>
          {description ? (
            <p className="mt-1 text-xs leading-5 text-text-secondary">{description}</p>
          ) : null}
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function ContentPreview({
  label,
  value,
  emptyLabel = "Not set",
  className,
}: {
  label: string;
  value?: string;
  emptyLabel?: string;
  className?: string;
}) {
  const trimmed = value?.trim();

  return (
    <div className={cn("rounded-lg border border-border/80 bg-surface/80 p-3", className)}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">{label}</p>
      <p
        className={cn(
          "mt-2 whitespace-pre-wrap text-sm leading-relaxed",
          trimmed ? "text-text-primary" : "italic text-text-secondary",
        )}
      >
        {trimmed || emptyLabel}
      </p>
    </div>
  );
}
