export type DeliveryLogStatus = "sent" | "failed" | "skipped" | "dispatched";

export type DeliveryPipelineStage = "dispatcher" | "worker";

export type TwilioDeliveryStatus =
  | "accepted"
  | "queued"
  | "sending"
  | "sent"
  | "delivered"
  | "undelivered"
  | "failed"
  | "read";

export type DeliveryLogType =
  | "ASK"
  | "SEEK"
  | "KNOCK"
  | "JOURNAL"
  | "QUEST"
  | "WATCH"
  | "QUIZ"
  | "PROGRESS"
  | "MORNING_CARD"
  | "REMINDER"
  | "CHECKIN";

export type FirestoreTimestamp = {
  _seconds: number;
  _nanoseconds?: number;
};

export type DeliveryLog = {
  id: string;
  userId: string;
  type: DeliveryLogType;
  status: DeliveryLogStatus;
  stage: DeliveryPipelineStage;
  deliveryId?: string;
  skipReason?: string;
  error?: string;
  twilioSid?: string;
  twilioStatus?: TwilioDeliveryStatus;
  twilioErrorCode?: string;
  twilioErrorMessage?: string;
  twilioStatusAt?: FirestoreTimestamp | string | null;
  metadata?: Record<string, unknown>;
  sentAt?: FirestoreTimestamp | string | null;
  expiresAt?: FirestoreTimestamp | string | null;
  pinned?: boolean;
};

export type DispatchRun = {
  id: string;
  duty: "morning" | "reminder" | "quest";
  eligible: number;
  dispatched: number;
  leaseBlocked: number;
  publishErrors: number;
  startedAt?: FirestoreTimestamp | string | null;
  completedAt?: FirestoreTimestamp | string | null;
};

export type MorningDeliverySummary = {
  date: string;
  dispatched: number;
  sent: number;
  failed: number;
  skipped: number;
  dispatchRuns: number;
  totalEligible: number;
  totalLeaseBlocked: number;
  recentFailures: DeliveryLog[];
};

export type DeliveryLogFilters = {
  type?: DeliveryLogType;
  status?: DeliveryLogStatus;
  userId?: string;
  since?: string;
  limit?: number;
  page?: number;
};
