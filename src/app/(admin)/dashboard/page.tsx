"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  JourneyDistributionChart,
  PlatformGrowthChart,
  UserSourceChart,
  pieColorForIndex,
} from "@/components/dashboard/dashboard-charts";
import { StatCube, type StatCubeTone } from "@/components/dashboard/stat-cube";
import { useDashboardStats } from "@/lib/api/dashboard";
import { useMorningDeliverySummary } from "@/lib/api/delivery-logs";
import { statusBadgeClass } from "@/lib/delivery-logs";
import { cn } from "@/lib/utils";

const toneClasses = {
  primary: "bg-primary text-background",
  accent: "bg-[var(--glow-accent)] text-accent",
  success: "bg-[var(--glow-accent)] text-success",
};

const panelClass =
  "min-w-0 overflow-hidden rounded-2xl border border-border bg-bg-secondary p-5 shadow-sm";

const groupIcons: Record<string, LucideIcon> = {
  Users,
  "Engagement today": Activity,
};

const groupTones: Record<string, "primary" | "accent" | "success"> = {
  Users: "primary",
  "Engagement today": "accent",
};

const deliveryStatConfig: Array<{
  label: string;
  key: "sent" | "failed" | "dispatched" | "dispatchRuns";
  tone: StatCubeTone;
}> = [
  { label: "Sent", key: "sent", tone: "success" },
  { label: "Failed", key: "failed", tone: "danger" },
  { label: "Dispatched", key: "dispatched", tone: "accent" },
  { label: "Runs", key: "dispatchRuns", tone: "primary" },
];

function MetricGroupCard({
  category,
  stats,
  icon: Icon,
  tone,
}: {
  category: string;
  stats: Array<{ label: string; value: string; delta?: string }>;
  icon: LucideIcon;
  tone: "primary" | "accent" | "success";
}) {
  return (
    <article className={panelClass}>
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            toneClasses[tone],
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <h3 className="text-base font-semibold text-primary">{category}</h3>
      </div>

      <div
        className={cn(
          "mt-3 grid gap-1.5",
          stats.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3",
        )}
      >
        {stats.map((stat) => (
          <StatCube key={stat.label} label={stat.label} value={stat.value} />
        ))}
      </div>
    </article>
  );
}

function DonutLegend({
  data,
}: {
  data: Array<{ name: string; value: number }>;
}) {
  return (
    <div className="mt-2 grid w-full min-w-0 grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 xl:grid-cols-4">
      {data.map((item, index) => (
        <div
          key={item.name}
          className="flex min-w-0 items-center gap-1.5"
          title={`${item.name}: ${item.value.toLocaleString()}`}
        >
          <span
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: pieColorForIndex(index) }}
            aria-hidden="true"
          />
          <div className="flex min-w-0 items-baseline gap-1 overflow-hidden">
            <span className="truncate text-[11px] leading-tight text-text-secondary">
              {item.name}
            </span>
            <span className="shrink-0 text-[11px] font-semibold tabular-nums text-primary">
              {item.value.toLocaleString()}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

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
      <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-bg-secondary">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-lg border border-border bg-bg-secondary px-5 py-10 text-center text-sm text-red-600">
        {(error as Error)?.message || "Failed to load dashboard stats."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-bg-secondary px-6 py-6 shadow-sm">
        <p className="text-sm font-medium text-accent">Live overview</p>
        <h2 className="mt-1 font-serif text-3xl font-bold text-primary sm:text-4xl flex flex-wrap items-baseline gap-1">
          <span>{greetingTime}</span>
          <span className="text-2xl font-semibold tracking-tight text-primary/80 sm:text-3xl">
            {greetingMessage}
          </span>
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
          Here is your ASK bot performance overview based on live user data.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {metricGroups.map((group) => (
          <MetricGroupCard
            key={group.category}
            category={group.category}
            stats={group.stats}
            icon={group.icon}
            tone={group.tone}
          />
        ))}
      </div>

      <section className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="flex min-w-0 flex-col gap-4">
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

          <div className="grid gap-4 lg:grid-cols-2">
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
                  <div className="mt-4 grid grid-cols-2 gap-1.5">
                    {deliveryStatConfig.map((item) => (
                      <StatCube
                        key={item.label}
                        label={item.label}
                        value={deliverySummary?.[item.key] ?? 0}
                        tone={item.tone}
                      />
                    ))}
                  </div>

                  {(deliverySummary?.recentFailures.length ?? 0) > 0 ? (
                    <div className="mt-5 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        Recent failures
                      </p>
                      {deliverySummary?.recentFailures.slice(0, 3).map((log) => (
                        <div key={log.id} className="rounded-xl bg-surface px-3 py-2.5">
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
                          </div>
                          <p className="mt-1 line-clamp-1 text-xs text-text-secondary">
                            {log.error || log.twilioErrorMessage || log.skipReason || "Delivery failed"}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-5 text-sm text-text-secondary">
                      No morning delivery failures today.
                    </p>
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
              <div className="mt-5 max-h-64 space-y-3 overflow-y-auto pr-1">
                {stats.recentActivities.map((activity, index) => (
                  <div
                    key={activity}
                    className="flex gap-3 rounded-xl bg-surface px-3 py-3"
                  >
                    <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-6 text-text-secondary">{activity}</p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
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
            <DonutLegend data={stats.userSourceData} />
          </article>

          <article className={panelClass}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-primary">Journey Distribution</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  Users grouped by current journey stage.
                </p>
              </div>
              <Smartphone className="size-5 text-accent" aria-hidden="true" />
            </div>
            <JourneyDistributionChart data={stats.journeyDistribution} />
            <DonutLegend data={stats.journeyDistribution} />
          </article>
        </div>
      </section>
    </div>
  );
}
