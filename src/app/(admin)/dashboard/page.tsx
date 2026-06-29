"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Loader2,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  JourneyDistributionChart,
  PlatformGrowthChart,
  UserSourceChart,
} from "@/components/dashboard/dashboard-charts";
import { useDashboardStats } from "@/lib/api/dashboard";
import { useMorningDeliverySummary } from "@/lib/api/delivery-logs";
import { formatLogTimestamp, statusBadgeClass } from "@/lib/delivery-logs";
import { cn } from "@/lib/utils";

const toneClasses = {
  primary: "bg-primary text-background",
  accent: "bg-accent/25 text-primary",
  success: "bg-success/20 text-primary",
};

const panelClass =
  "rounded-lg border border-border bg-surface p-5 shadow-[0_14px_42px_rgba(109,68,38,0.08)]";

const groupIcons: Record<string, LucideIcon> = {
  "Users & Audience": Users,
  "Engagement & Retention": Activity,
  "Daily Activity": FileText,
};

const groupTones: Record<string, "primary" | "accent" | "success"> = {
  "Users & Audience": "primary",
  "Engagement & Retention": "success",
  "Daily Activity": "accent",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, isLoading, error } = useDashboardStats();
  const { data: deliverySummary, isLoading: deliveryLoading, error: deliveryError } =
    useMorningDeliverySummary();
  const [greetingTime, setGreetingTime] = useState("Welcome back");
  const [greetingMessage, setGreetingMessage] = useState(", Admin!");

  useEffect(() => {
    const hour = new Date().getHours();
    const day = new Date().toLocaleDateString("en-US", { weekday: "long" });

    let timeGreeting = "Good evening";
    if (hour < 12) timeGreeting = "Good morning";
    else if (hour < 17) timeGreeting = "Good afternoon";

    const firstName = user?.name?.split(" ")[0] ?? "Admin";
    setGreetingTime(timeGreeting);
    setGreetingMessage(`, ${firstName}! Happy ${day}.`);
  }, [user?.name]);

  const metricGroups = useMemo(() => {
    if (!stats) return [];

    return stats.metricGroups.map((group) => ({
      ...group,
      icon: groupIcons[group.category] || Users,
      tone: groupTones[group.category] || "primary",
    }));
  }, [stats]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-surface">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-lg border border-border bg-surface px-5 py-10 text-center text-sm text-red-600">
        {(error as Error)?.message || "Failed to load dashboard stats."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-border bg-surface px-6 py-6 shadow-[0_14px_42px_rgba(109,68,38,0.07)]">
        <p className="text-sm font-medium text-accent">Live overview</p>
        <h2 className="mt-1 text-3xl font-bold text-primary sm:text-4xl flex flex-wrap items-baseline gap-1">
          <span>{greetingTime}</span>
          <span className="text-2xl font-semibold tracking-tight text-primary/80 sm:text-3xl">
            {greetingMessage}
          </span>
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
          Here is your ASK bot performance overview based on live user data.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {metricGroups.map((group) => {
          const Icon = group.icon;

          return (
            <article
              key={group.category}
              className="flex flex-col rounded-lg border border-border bg-surface p-5 shadow-[0_12px_34px_rgba(109,68,38,0.07)]"
            >
              <div className="flex items-center gap-3 border-b border-border pb-4">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
                    toneClasses[group.tone],
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold text-primary">
                  {group.category}
                </h3>
              </div>
              <div className="mt-4 flex flex-1 flex-col gap-4">
                {group.stats.map((stat) => (
                  <div key={stat.label} className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-text-secondary">
                        {stat.label}
                      </p>
                      <p className="mt-1 text-xl font-semibold text-primary">
                        {stat.value}
                      </p>
                    </div>
                    {stat.delta && (
                      <span className="max-w-[120px] text-right text-xs text-text-secondary">
                        {stat.delta}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <article className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-primary">Today&apos;s delivery pipeline</h3>
              <p className="mt-1 text-sm text-text-secondary">
                Morning card sends, failures, and dispatch activity.
              </p>
            </div>
            <AlertTriangle className="size-5 text-accent" aria-hidden="true" />
          </div>

          {deliveryLoading ? (
            <div className="mt-6 flex h-24 items-center justify-center">
              <Loader2 className="size-6 animate-spin text-accent" />
            </div>
          ) : deliveryError ? (
            <p className="mt-5 text-sm text-red-600 dark:text-red-400">
              {(deliveryError as Error).message || "Failed to load delivery summary."}
            </p>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Sent", value: deliverySummary?.sent ?? 0 },
                  { label: "Failed", value: deliverySummary?.failed ?? 0 },
                  { label: "Dispatched", value: deliverySummary?.dispatched ?? 0 },
                  { label: "Runs", value: deliverySummary?.dispatchRuns ?? 0 },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-background px-3 py-3">
                    <p className="text-xs text-text-secondary">{item.label}</p>
                    <p
                      className={cn(
                        "mt-1 text-xl font-semibold",
                        item.label === "Failed" && item.value > 0 && "text-red-600 dark:text-red-400",
                        item.label !== "Failed" && "text-primary",
                      )}
                    >
                      {item.value.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {(deliverySummary?.recentFailures.length ?? 0) > 0 ? (
                <div className="mt-5 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                    Recent failures
                  </p>
                  {deliverySummary?.recentFailures.slice(0, 5).map((log) => (
                    <div key={log.id} className="rounded-lg bg-background px-3 py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-primary">{log.userId}</span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                            statusBadgeClass(log.status),
                          )}
                        >
                          {log.type}
                        </span>
                        <span className="text-[11px] text-text-secondary">
                          {formatLogTimestamp(log.sentAt)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-text-secondary">
                        {log.error || log.twilioErrorMessage || log.skipReason || "Delivery failed"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-text-secondary">No morning delivery failures today.</p>
              )}

              <Link
                href="/logs"
                className="mt-5 inline-flex text-sm font-semibold text-accent transition-colors hover:text-primary"
              >
                View all delivery logs →
              </Link>
            </>
          )}
        </article>

        <article className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-primary">Recent Activity</h3>
              <p className="mt-1 text-sm text-text-secondary">
                Live highlights from current user activity.
              </p>
            </div>
            <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
          </div>
          <div className="mt-5 max-h-80 space-y-3 overflow-y-auto pr-1">
            {stats.recentActivities.map((activity, index) => (
              <div
                key={activity}
                className="flex gap-3 rounded-lg bg-background px-3 py-3"
              >
                <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-success/20 text-xs font-semibold text-primary">
                  {index + 1}
                </span>
                <p className="text-sm leading-6 text-text-secondary">
                  {activity}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <article className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-primary">Monthly Sign-ups</h3>
              <p className="mt-1 text-sm text-text-secondary">
                New registered users over the last six months.
              </p>
            </div>
            <Activity className="size-5 text-accent" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <PlatformGrowthChart data={stats.platformGrowthData} />
          </div>
        </article>

        <article className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-primary">User Status Split</h3>
              <p className="mt-1 text-sm text-text-secondary">
                Active, paused, and onboarding users.
              </p>
            </div>
            <Users className="size-5 text-accent" aria-hidden="true" />
          </div>
          <UserSourceChart data={stats.userSourceData} />
          <div className="mt-2 space-y-2">
            {stats.userSourceData.map((source) => (
              <div
                key={source.name}
                className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-sm"
              >
                <span className="text-text-secondary">{source.name}</span>
                <span className="font-semibold text-primary">
                  {source.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <article className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-primary">
                Journey Distribution
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Users grouped by current journey stage.
              </p>
            </div>
            <Smartphone className="size-5 text-accent" aria-hidden="true" />
          </div>
          <JourneyDistributionChart data={stats.journeyDistribution} />
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {stats.journeyDistribution.slice(0, 6).map((stage) => (
              <div key={stage.name} className="rounded-lg bg-background p-3">
                <p className="text-sm text-text-secondary">{stage.name}</p>
                <p className="mt-1 font-semibold text-primary">
                  {stage.value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
