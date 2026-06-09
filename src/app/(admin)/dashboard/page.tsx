"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import {
  Activity,
  BotMessageSquare,
  CheckCircle2,
  Smartphone,
} from "lucide-react";
import {
  JourneyDistributionChart,
  PlatformGrowthChart,
  UserSourceChart,
} from "@/components/dashboard/dashboard-charts";
import { DraggableScroll } from "@/components/ui/draggable-scroll";
import {
  groupedDashboardMetrics,
  journeyDistributionData,
  recentActivities,
  userSourceData,
} from "@/lib/mock-data/dashboard";
import { cn } from "@/lib/utils";

const toneClasses = {
  primary: "bg-primary text-background",
  accent: "bg-accent/25 text-primary",
  success: "bg-success/20 text-primary",
};

const panelClass =
  "rounded-lg border border-border bg-surface p-5 shadow-[0_14px_42px_rgba(109,68,38,0.08)]";

export default function DashboardPage() {
  const { user } = useAuth();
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
          Here is your combined ASK bot and Mobile app performance overview.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groupedDashboardMetrics.map((group) => {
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
                      <span className="max-w-[100px] text-right text-xs text-text-secondary">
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

      <section className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <article className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-primary">
                User Growth by Platform
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                ASK bot users compared with Mobile app users.
              </p>
            </div>
            <Activity className="size-5 text-accent" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <PlatformGrowthChart />
          </div>
        </article>

        <article className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-primary">
                Overall User Split
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Current user source distribution.
              </p>
            </div>
            <BotMessageSquare className="size-5 text-accent" aria-hidden="true" />
          </div>
          <UserSourceChart />
          <div className="mt-2 space-y-2">
            {userSourceData.map((source) => (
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
                Believe, Trust, and Reign stage totals.
              </p>
            </div>
            <Smartphone className="size-5 text-accent" aria-hidden="true" />
          </div>
          <JourneyDistributionChart />
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {journeyDistributionData.map((stage) => (
              <div key={stage.name} className="rounded-lg bg-background p-3">
                <p className="text-sm text-text-secondary">{stage.name}</p>
                <p className="mt-1 font-semibold text-primary">
                  {stage.value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </article>

        <article className={panelClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-primary">
                Recent Activity
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Today&apos;s most important system events.
              </p>
            </div>
            <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
          </div>
          <div className="mt-5 max-h-80 space-y-3 overflow-y-auto pr-1">
            {recentActivities.map((activity, index) => (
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
    </div>
  );
}
