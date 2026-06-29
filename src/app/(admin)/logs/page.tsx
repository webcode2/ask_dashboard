"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Clock,
  Loader2,
  Pin,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  useDeliveryLogs,
  useDispatchRuns,
  useMorningDeliverySummary,
  usePinDeliveryLog,
} from "@/lib/api/delivery-logs";
import { formatLogTimestamp, statusBadgeClass } from "@/lib/delivery-logs";
import {
  type DeliveryLogStatus,
  type DeliveryLogType,
} from "@/types/delivery-logs";
import { cn } from "@/lib/utils";

type Tab = "failures" | "all" | "dispatch";

const STATUS_OPTIONS: Array<"All" | DeliveryLogStatus> = [
  "All",
  "failed",
  "sent",
  "skipped",
  "dispatched",
];

const TYPE_OPTIONS: Array<"All" | DeliveryLogType> = [
  "All",
  "MORNING_CARD",
  "REMINDER",
  "QUEST",
  "KNOCK",
  "QUIZ",
];

export default function DeliveryLogsPage() {
  const [tab, setTab] = useState<Tab>("failures");
  const [statusFilter, setStatusFilter] = useState<"All" | DeliveryLogStatus>("failed");
  const [typeFilter, setTypeFilter] = useState<"All" | DeliveryLogType>("All");
  const [userQuery, setUserQuery] = useState("");
  const [dutyFilter, setDutyFilter] = useState<"All" | "morning" | "reminder" | "quest">("All");

  const logFilters = useMemo(
    () => ({
      status: tab === "failures" ? ("failed" as const) : statusFilter === "All" ? undefined : statusFilter,
      type: typeFilter === "All" ? undefined : typeFilter,
      userId: userQuery.trim() || undefined,
      limit: 150,
    }),
    [tab, statusFilter, typeFilter, userQuery],
  );

  const {
    data: logs = [],
    isLoading: logsLoading,
    error: logsError,
    refetch: refetchLogs,
    isFetching: logsFetching,
  } = useDeliveryLogs(logFilters);

  const {
    data: summary,
    isLoading: summaryLoading,
    error: summaryError,
  } = useMorningDeliverySummary();

  const {
    data: dispatchRuns = [],
    isLoading: runsLoading,
    error: runsError,
  } = useDispatchRuns(dutyFilter === "All" ? undefined : dutyFilter);

  const pinLog = usePinDeliveryLog();

  const isLoading = tab === "dispatch" ? runsLoading : logsLoading;
  const error = tab === "dispatch" ? runsError : logsError;

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-medium text-text-secondary">Operations</p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">
            Delivery & Error Logs
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Outbound message attempts, Twilio failures, and minuteTick dispatch runs. Logs
            auto-expire after 30 days unless pinned.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refetchLogs()}
          disabled={logsFetching}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-primary transition-colors hover:bg-accent/10 disabled:opacity-60"
        >
          <RefreshCw className={cn("size-4", logsFetching && "animate-spin")} />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard label="Failed today" value={summary?.failed ?? 0} tone="danger" loading={summaryLoading} />
        <SummaryCard label="Sent today" value={summary?.sent ?? 0} tone="success" loading={summaryLoading} />
        <SummaryCard label="Dispatched" value={summary?.dispatched ?? 0} loading={summaryLoading} />
        <SummaryCard label="Skipped" value={summary?.skipped ?? 0} loading={summaryLoading} />
        <SummaryCard label="Dispatch runs" value={summary?.dispatchRuns ?? 0} loading={summaryLoading} />
      </section>

      {summaryError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
          {(summaryError as Error).message || "Failed to load today&apos;s summary."}
        </div>
      ) : null}

      <section className="rounded-lg border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex rounded-lg border border-border bg-background p-1">
            {(
              [
                ["failures", "Failures"],
                ["all", "All logs"],
                ["dispatch", "Dispatch runs"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  tab === key ? "bg-primary text-background" : "text-text-secondary hover:text-primary",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {tab !== "dispatch" ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary" />
                <input
                  value={userQuery}
                  onChange={(event) => setUserQuery(event.target.value)}
                  placeholder="Filter by user ID"
                  className="h-9 w-44 rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}
                className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-text-secondary outline-none focus:border-accent"
              >
                {TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option === "All" ? "All types" : option}
                  </option>
                ))}
              </select>
              {tab === "all" ? (
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                  className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-text-secondary outline-none focus:border-accent"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option === "All" ? "All statuses" : option}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          ) : (
            <select
              value={dutyFilter}
              onChange={(event) => setDutyFilter(event.target.value as typeof dutyFilter)}
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-text-secondary outline-none focus:border-accent"
            >
              <option value="All">All duties</option>
              <option value="morning">Morning</option>
              <option value="reminder">Reminder</option>
              <option value="quest">Quest</option>
            </select>
          )}
        </div>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="size-8 animate-spin text-accent" />
          </div>
        ) : error ? (
          <div className="px-5 py-10 text-center text-sm text-red-600">
            {(error as Error).message || "Failed to load logs."}
          </div>
        ) : tab === "dispatch" ? (
          <DispatchRunsTable runs={dispatchRuns} />
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <AlertTriangle className="mb-3 size-8 text-accent" />
            <p className="text-sm text-text-secondary">No delivery logs match your filters.</p>
          </div>
        ) : (
          <DeliveryLogsTable logs={logs} onPin={(logId) => pinLog.mutate(logId)} pinning={pinLog.isPending} />
        )}
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone = "default",
  loading,
}: {
  label: string;
  value: number;
  tone?: "default" | "success" | "danger";
  loading?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-4">
      <p className="text-xs font-medium text-text-secondary">{label}</p>
      {loading ? (
        <Loader2 className="mt-2 size-5 animate-spin text-accent" />
      ) : (
        <p
          className={cn(
            "mt-1 text-2xl font-semibold",
            tone === "danger" && value > 0 && "text-red-600 dark:text-red-400",
            tone === "success" && "text-primary",
            tone === "default" && "text-primary",
          )}
        >
          {value.toLocaleString()}
        </p>
      )}
    </div>
  );
}

function DeliveryLogsTable({
  logs,
  onPin,
  pinning,
}: {
  logs: Array<{
    id: string;
    userId: string;
    type: string;
    status: string;
    stage: string;
    error?: string;
    skipReason?: string;
    twilioSid?: string;
    twilioStatus?: string;
    twilioErrorCode?: string;
    twilioErrorMessage?: string;
    sentAt?: unknown;
    pinned?: boolean;
  }>;
  onPin: (logId: string) => void;
  pinning: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[960px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-background/50 text-xs uppercase text-text-secondary">
            <th className="px-5 py-3 font-semibold">Time</th>
            <th className="px-5 py-3 font-semibold">User</th>
            <th className="px-5 py-3 font-semibold">Type</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 font-semibold">Stage</th>
            <th className="px-5 py-3 font-semibold">Details</th>
            <th className="px-5 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {logs.map((log) => {
            const detail =
              log.error ||
              log.twilioErrorMessage ||
              log.skipReason ||
              (log.twilioStatus ? `Twilio: ${log.twilioStatus}` : "—");

            return (
              <tr key={log.id} className="align-top hover:bg-background/40">
                <td className="px-5 py-4 text-text-secondary">
                  <div className="flex items-center gap-1.5">
                    <Clock className="size-3.5 shrink-0" />
                    {formatLogTimestamp(log.sentAt)}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <Link
                    href={`/users/${encodeURIComponent(log.userId)}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {log.userId}
                  </Link>
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                    {log.type}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                      statusBadgeClass(log.status),
                    )}
                  >
                    {log.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-text-secondary">{log.stage}</td>
                <td className="max-w-xs px-5 py-4">
                  <p className="line-clamp-2 text-xs leading-5 text-text-secondary">{detail}</p>
                  {log.twilioErrorCode ? (
                    <p className="mt-1 text-[11px] text-text-secondary">
                      Code: {log.twilioErrorCode}
                    </p>
                  ) : null}
                  {log.twilioSid ? (
                    <p className="mt-1 truncate font-mono text-[11px] text-text-secondary">
                      SID: {log.twilioSid}
                    </p>
                  ) : null}
                </td>
                <td className="px-5 py-4 text-right">
                  {!log.pinned ? (
                    <button
                      type="button"
                      onClick={() => onPin(log.id)}
                      disabled={pinning}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-text-secondary transition-colors hover:text-primary disabled:opacity-50"
                    >
                      <Pin className="size-3.5" />
                      Pin
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-accent">Pinned</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function DispatchRunsTable({
  runs,
}: {
  runs: Array<{
    id: string;
    duty: string;
    eligible: number;
    dispatched: number;
    leaseBlocked: number;
    publishErrors: number;
    startedAt?: unknown;
    completedAt?: unknown;
  }>;
}) {
  if (runs.length === 0) {
    return (
      <div className="px-5 py-16 text-center text-sm text-text-secondary">
        No dispatch runs in the last 24 hours.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-background/50 text-xs uppercase text-text-secondary">
            <th className="px-5 py-3 font-semibold">Started</th>
            <th className="px-5 py-3 font-semibold">Duty</th>
            <th className="px-5 py-3 font-semibold">Eligible</th>
            <th className="px-5 py-3 font-semibold">Dispatched</th>
            <th className="px-5 py-3 font-semibold">Lease blocked</th>
            <th className="px-5 py-3 font-semibold">Publish errors</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {runs.map((run) => (
            <tr key={run.id} className="hover:bg-background/40">
              <td className="px-5 py-4 text-text-secondary">{formatLogTimestamp(run.startedAt)}</td>
              <td className="px-5 py-4 capitalize text-primary">{run.duty}</td>
              <td className="px-5 py-4">{run.eligible}</td>
              <td className="px-5 py-4">{run.dispatched}</td>
              <td className="px-5 py-4">{run.leaseBlocked}</td>
              <td className="px-5 py-4">
                <span
                  className={cn(
                    "font-semibold",
                    run.publishErrors > 0 ? "text-red-600 dark:text-red-400" : "text-primary",
                  )}
                >
                  {run.publishErrors}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
