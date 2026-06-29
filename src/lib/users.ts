import {
  type ApiUser,
  type FirestoreTimestamp,
  type UserStatus,
  JOURNEY_STAGES,
} from "@/types/users";

export function getUserId(user: Pick<ApiUser, "phone"> & { id?: string }): string {
  if (user.id) return user.id;
  const phone = user.phone || "";
  return phone.replace(/^\+/, "");
}

export function getStageLabel(stage?: number, dayIndex?: number): string {
  const stageConfig = JOURNEY_STAGES.find((item) => item.value === stage);
  const name = stageConfig?.label || "Unknown";
  const day = dayIndex && dayIndex > 0 ? ` ${dayIndex}` : "";
  return `${name}${day}`;
}

export function getStageName(stage?: number): string {
  return JOURNEY_STAGES.find((item) => item.value === stage)?.label || "Unknown";
}

export function getUserStatus(user: ApiUser): UserStatus {
  return user.paused ? "Paused" : "Active";
}

export function formatTimestamp(value: unknown): string {
  if (!value) return "—";

  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  if (typeof value === "object" && value !== null && "_seconds" in value) {
    const timestamp = value as FirestoreTimestamp;
    return new Date(timestamp._seconds * 1000).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return "—";
}

export function formatPhone(phone?: string): string {
  if (!phone) return "—";
  return phone.startsWith("+") ? phone : `+${phone}`;
}

export function matchesStageFilter(user: ApiUser, stageFilter: string): boolean {
  if (stageFilter === "All") return true;
  return getStageName(user.journeyStage) === stageFilter;
}
