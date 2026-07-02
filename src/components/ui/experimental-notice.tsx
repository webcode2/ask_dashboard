import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

const experimentalShellClass =
  "border-amber-500/55 bg-amber-50 dark:border-amber-400/45 dark:bg-amber-500/12";

const experimentalIconClass =
  "bg-amber-500/20 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300";

const experimentalTitleClass = "text-amber-950 dark:text-amber-200";

const experimentalTextClass = "text-amber-900/85 dark:text-amber-100/80";

const experimentalBadgeClass =
  "border border-amber-500/50 bg-amber-400/25 text-amber-950 dark:border-amber-400/45 dark:bg-amber-500/20 dark:text-amber-200";

export function ExperimentalNotice({
  title = "Experimental feature",
  description,
  className,
}: {
  title?: string;
  description: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-2xl border px-4 py-3 shadow-sm sm:items-start",
        experimentalShellClass,
        className,
      )}
      role="status"
    >
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
          experimentalIconClass,
        )}
      >
        <FlaskConical className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className={cn("text-sm font-semibold", experimentalTitleClass)}>{title}</p>
        <p className={cn("mt-1 text-sm leading-6", experimentalTextClass)}>{description}</p>
      </div>
    </div>
  );
}

export function ExperimentalBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
        experimentalBadgeClass,
        className,
      )}
    >
      <FlaskConical className="size-3" aria-hidden="true" />
      Experimental
    </span>
  );
}
