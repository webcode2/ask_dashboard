"use client";

import { useMemo, useState } from "react";
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  Megaphone,
  Send,
  ArrowRight,
} from "lucide-react";
import {
  notificationTemplates,
  notificationTracks,
  recentBroadcasts,
} from "@/lib/mock-data/broadcasts";
import { isExperimentalBroadcastsEnabled } from "@/lib/feature-flags";
import {
  ExperimentalBadge,
  ExperimentalNotice,
} from "@/components/ui/experimental-notice";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function BroadcastsPage() {
  const [selectedTrackId, setSelectedTrackId] = useState(notificationTracks[2].id);
  const [title, setTitle] = useState("Daily journey update");
  const [message, setMessage] = useState(notificationTemplates[0].message);
  const [sendMode, setSendMode] = useState("now");
  const [selectedJourneyStages, setSelectedJourneyStages] = useState<string[]>([]);

  const selectedTrack = useMemo(
    () => notificationTracks.find((track) => track.id === selectedTrackId),
    [selectedTrackId],
  );

  const experimentalEnabled = isExperimentalBroadcastsEnabled();

  return (
    <div className="space-y-6">
      {experimentalEnabled ? (
        <ExperimentalNotice
          title="Broadcast publishing is experimental"
          description="Compose and preview notifications here. Delivery is not connected to production yet — sends remain simulated until this feature graduates from preview."
        />
      ) : null}

      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <p className="max-w-2xl text-sm leading-6 text-text-secondary">
            Create and send notifications across up to five audience tracks:
            bots, apps, both, paused bot users, or journey-stage users.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-bg-secondary px-4 py-3">
          <p className="text-xs text-text-secondary">Selected Reach</p>
          <p className="mt-1 text-2xl font-semibold text-primary">
            {selectedTrack?.reach}
          </p>
        </div>
      </section>

      {!experimentalEnabled ? (
        <section className="rounded-2xl border border-dashed border-amber-500/50 bg-amber-50 px-6 py-14 text-center dark:border-amber-400/40 dark:bg-amber-500/10">
          <ExperimentalBadge className="mx-auto" />
          <h3 className="mt-4 text-lg font-semibold text-primary">Broadcasts preview is disabled</h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-text-secondary">
            Set <code className="rounded bg-background px-1.5 py-0.5 text-xs">NEXT_PUBLIC_EXPERIMENTAL_BROADCASTS=true</code> in{" "}
            <code className="rounded bg-background px-1.5 py-0.5 text-xs">.env.local</code> to enable the experimental composer.
          </p>
        </section>
      ) : (
      <div className="flex flex-col gap-6">
        <article className="rounded-lg border border-border bg-bg-secondary p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent/20 text-primary">
              <BellRing className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-primary">
                Delivery Tracks
              </h3>
              <p className="text-sm text-text-secondary">
                Choose one target track for this notification.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {notificationTracks.map((track) => {
              const Icon = track.icon;
              const active = selectedTrackId === track.id;

              return (
                <button
                  key={track.id}
                  type="button"
                  title={track.description}
                  onClick={() => setSelectedTrackId(track.id)}
                  className={cn(
                    "flex h-full w-full items-center gap-3 rounded-lg border p-4 text-left transition-colors",
                    active
                      ? "border-primary bg-primary text-background"
                      : "border-border bg-background text-text-primary hover:border-accent",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-lg",
                      active ? "bg-background/15" : "bg-accent/20 text-primary",
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-col items-start gap-1 w-full min-w-0">
                      <span className="font-semibold text-sm truncate w-full">{track.label}</span>
                      <span
                        className={cn(
                          "rounded-lg px-2 py-0.5 text-xs font-semibold",
                          active ? "bg-background/15" : "bg-surface text-primary",
                        )}
                      >
                        {track.reach}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </article>

        <article className="rounded-lg border border-border bg-bg-secondary p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-success/20 text-primary">
                <Megaphone className="size-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-primary">
                    Notification Composer
                  </h3>
                  <ExperimentalBadge />
                </div>
                <p className="text-sm text-text-secondary">
                  Publishing to {selectedTrack?.audience}.
                </p>
              </div>
            </div>
            <span className="hidden rounded-lg bg-background px-3 py-2 text-sm font-semibold text-primary sm:inline-flex">
              {selectedTrack?.label}
            </span>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_0.85fr]">
            <div className="space-y-4">
              {selectedTrackId === "journey" && (
                <div className="rounded-lg border border-accent/20 bg-accent/5 p-4">
                  <p className="text-sm font-medium text-primary">Targeted Journey Stages</p>
                  <p className="text-xs text-text-secondary mt-1">Select one or more stages to target</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Believe", "Trust", "Reign"].map((stage) => {
                      const isSelected = selectedJourneyStages.includes(stage);
                      return (
                        <button
                          key={stage}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setSelectedJourneyStages((prev) => prev.filter((s) => s !== stage));
                            } else {
                              setSelectedJourneyStages((prev) => [...prev, stage]);
                            }
                          }}
                          className={cn(
                            "inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium transition-colors",
                            isSelected
                              ? "border-primary bg-primary text-background"
                              : "border-border bg-background text-text-secondary hover:border-primary hover:text-primary"
                          )}
                        >
                          {stage}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <label className="block">
                <span className="text-sm font-medium text-text-primary">
                  Notification Title
                </span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none transition focus:border-accent"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-text-primary">
                  Message
                </span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={8}
                  className="mt-2 w-full resize-none rounded-lg border border-border bg-background px-3 py-3 text-sm leading-6 text-text-primary outline-none transition focus:border-accent"
                />
              </label>

              <div>
                <p className="text-sm font-medium text-text-primary">Templates</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {notificationTemplates.map((template) => {
                    const Icon = template.icon;

                    return (
                      <button
                        key={template.label}
                        type="button"
                        onClick={() => setMessage(template.message)}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-primary transition-colors hover:bg-accent/20"
                      >
                        <Icon className="size-4" aria-hidden="true" />
                        {template.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-text-primary">Send Mode</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {[
                    ["now", "Send Now", Send],
                    ["schedule", "Schedule", CalendarClock],
                  ].map(([mode, label, Icon]) => (
                    <button
                      key={String(mode)}
                      type="button"
                      onClick={() => setSendMode(String(mode))}
                      className={cn(
                        "inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors",
                        sendMode === mode
                          ? "border-primary bg-primary text-background"
                          : "border-border bg-background text-primary hover:bg-accent/20",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {String(label)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <aside className="rounded-lg border border-border bg-background p-4">
              <p className="text-sm font-semibold text-primary">Preview</p>
              <div className="mt-4 rounded-lg border border-border bg-bg-secondary p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-background">
                    <Megaphone className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {title || "Untitled notification"}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {selectedTrack?.audience}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-text-secondary">
                  {message || "Your message preview will appear here."}
                </p>
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between rounded-lg bg-surface px-3 py-2">
                  <span className="text-text-secondary">Track</span>
                  <span className="font-semibold text-primary">
                    {selectedTrack?.label}
                    {selectedTrackId === "journey" && selectedJourneyStages.length > 0 && (
                      <span className="text-xs ml-1 text-accent">({selectedJourneyStages.join(", ")})</span>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-surface px-3 py-2">
                  <span className="text-text-secondary">Audience</span>
                  <span className="font-semibold text-primary">
                    {selectedTrack?.reach}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-surface px-3 py-2">
                  <span className="text-text-secondary">Mode</span>
                  <span className="font-semibold capitalize text-primary">
                    {sendMode}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled
                title="Experimental preview — delivery is not live yet"
                className="mt-5 inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-primary/70 px-4 text-sm font-semibold text-background"
              >
                <Send className="size-4" aria-hidden="true" />
                Preview send (experimental)
              </button>
            </aside>
          </div>
        </article>

      <section className="rounded-lg border border-border bg-bg-secondary p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="size-5 text-success hidden sm:block" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-semibold text-primary">
                Recent Notifications
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Mock publishing history across notification tracks.
              </p>
            </div>
          </div>
          <Link
            href="/broadcasts/history"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-primary"
          >
            View all history
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-text-secondary">
                <th className="py-3 pr-4 font-semibold">Notification</th>
                <th className="px-4 py-3 font-semibold">Track</th>
                <th className="px-4 py-3 font-semibold">Sent</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentBroadcasts.map((broadcast) => (
                <tr key={broadcast.title} className="border-b border-border/70">
                  <td className="py-4 pr-4 font-semibold text-primary">
                    {broadcast.title}
                  </td>
                  <td className="px-4 py-4 text-text-secondary">
                    {broadcast.track}
                  </td>
                  <td className="px-4 py-4 text-text-secondary">
                    {broadcast.sentAt}
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex rounded-lg bg-success/20 px-2.5 py-1 text-xs font-semibold text-primary">
                      {broadcast.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </div>
      )}
    </div>
  );
}
