export type UserStatus = "Active" | "Paused";

export type ApiUser = {
  id?: string;
  phone?: string;
  name?: string;
  reminderTime?: string;
  reminderTimeLocal?: string;
  timezone?: string;
  reminderTimeUTC?: string;
  journeyStage?: number;
  journeyDayIndex?: number;
  vineStage?: string;
  streak?: number;
  paused?: boolean;
  questWeek?: number;
  questActive?: boolean;
  declarationsToday?: number;
  joinedAt?: FirestoreTimestamp | string | null;
  createdAt?: FirestoreTimestamp | string | null;
  updatedAt?: FirestoreTimestamp | string | null;
  awaitingOnboardingStep?: string | null;
  [key: string]: unknown;
};

export type FirestoreTimestamp = {
  _seconds: number;
  _nanoseconds?: number;
};

export type UserUpdatePayload = {
  name?: string;
  paused?: boolean;
  journeyStage?: number;
  journeyDayIndex?: number;
  streak?: number;
  timezone?: string;
  reminderTime?: string;
  reminderTimeLocal?: string;
};

export const JOURNEY_STAGES = [
  { value: 1, label: "Believe" },
  { value: 2, label: "Abide" },
  { value: 3, label: "Yield" },
  { value: 4, label: "Arise" },
  { value: 5, label: "Return" },
  { value: 6, label: "Renew" },
  { value: 7, label: "Flourish" },
  { value: 8, label: "Advance" },
  { value: 9, label: "Reign" },
] as const;

export const STAGE_FILTER_OPTIONS = ["All", ...JOURNEY_STAGES.map((stage) => stage.label)] as const;
export type StageFilter = (typeof STAGE_FILTER_OPTIONS)[number];
