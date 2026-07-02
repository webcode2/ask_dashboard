import { cn } from "@/lib/utils";

export type StatCubeTone = "default" | "success" | "danger" | "accent" | "primary";

const valueToneClasses: Record<StatCubeTone, string> = {
  default: "text-primary",
  success: "text-success",
  danger: "text-red-600 dark:text-red-400",
  accent: "text-accent",
  primary: "text-primary",
};

const shellToneClasses: Record<StatCubeTone, string> = {
  default: "bg-surface",
  success: "bg-success/10 ring-1 ring-success/20",
  danger: "bg-red-500/8 ring-1 ring-red-500/15 dark:bg-red-500/10",
  accent: "bg-accent/10 ring-1 ring-accent/25",
  primary: "bg-surface",
};

type StatCubeProps = {
  label: string;
  value: string | number;
  tone?: StatCubeTone;
  className?: string;
};

export function StatCube({
  label,
  value,
  tone = "default",
  className,
}: StatCubeProps) {
  const displayValue = typeof value === "number" ? value.toLocaleString() : value;

  return (
    <div
      className={cn(
        "flex min-w-0 items-baseline justify-between gap-1.5 rounded-lg px-2.5 py-2",
        shellToneClasses[tone],
        className,
      )}
      title={`${label}: ${displayValue}`}
    >
      <span className="truncate text-[11px] leading-tight text-text-secondary">{label}</span>
      <span className={cn("shrink-0 text-sm font-bold tabular-nums", valueToneClasses[tone])}>
        {displayValue}
      </span>
    </div>
  );
}
