import type { FirestoreTimestamp } from "@/types/delivery-logs";

export function formatLogTimestamp(value: unknown): string {
  if (!value) return "—";

  let date: Date | null = null;

  if (typeof value === "string") {
    const parsed = new Date(value);
    date = Number.isNaN(parsed.getTime()) ? null : parsed;
  } else if (typeof value === "object" && value !== null && "_seconds" in value) {
    const ts = value as FirestoreTimestamp;
    date = new Date(ts._seconds * 1000);
  }

  if (!date) return "—";

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case "sent":
    case "delivered":
      return "bg-success/20 text-primary";
    case "failed":
    case "undelivered":
      return "bg-red-500/15 text-red-700 dark:text-red-300";
    case "skipped":
      return "bg-accent/20 text-primary";
    case "dispatched":
      return "bg-background text-text-secondary";
    default:
      return "bg-border text-text-secondary";
  }
}
