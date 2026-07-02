"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, History, Search } from "lucide-react";
import { recentBroadcasts } from "@/lib/mock-data/broadcasts";
import { cn } from "@/lib/utils";

export default function BroadcastHistoryPage() {
  const [search, setSearch] = useState("");

  // Create an expanded mock dataset by duplicating the recentBroadcasts for the history page
  const fullHistory = [
    ...recentBroadcasts,
    {
      title: "Welcome to the Reign stage",
      track: "Journey Stage",
      sentAt: "May 28, 2026",
      status: "Delivered",
    },
    {
      title: "System Maintenance Alert",
      track: "Both",
      sentAt: "May 25, 2026",
      status: "Delivered",
    },
    {
      title: "New feature: Journey mapping",
      track: "Apps",
      sentAt: "May 20, 2026",
      status: "Delivered",
    },
    {
      title: "Weekly verse reflection",
      track: "Bots",
      sentAt: "May 18, 2026",
      status: "Delivered",
    },
    {
      title: "Come back to your journey",
      track: "Paused Bots",
      sentAt: "May 10, 2026",
      status: "Delivered",
    },
  ];

  const filteredHistory = fullHistory.filter(
    (broadcast) =>
      broadcast.title.toLowerCase().includes(search.toLowerCase()) ||
      broadcast.track.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/broadcasts"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-bg-secondary text-text-secondary transition-colors hover:bg-background hover:text-primary"
          title="Back to Broadcasts"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <p className="text-sm font-medium text-text-secondary">
            Broadcasts & communications
          </p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">
            Notification History
          </h2>
        </div>
      </div>

      <section className="rounded-lg border border-border bg-bg-secondary p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent/20 text-primary">
              <History className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-primary">
                All Broadcasts
              </h3>
              <p className="text-sm text-text-secondary">
                View the complete history of sent and queued notifications.
              </p>
            </div>
          </div>
          
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notifications..."
              className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-primary outline-none transition focus:border-accent"
            />
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-border bg-background/50 text-xs uppercase text-text-secondary">
                <th className="px-4 py-3 font-semibold">Notification Title</th>
                <th className="px-4 py-3 font-semibold">Target Track</th>
                <th className="px-4 py-3 font-semibold">Date Sent</th>
                <th className="px-4 py-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((broadcast, index) => (
                  <tr key={index} className="transition-colors hover:bg-background/50">
                    <td className="px-4 py-4 font-semibold text-primary">
                      {broadcast.title}
                    </td>
                    <td className="px-4 py-4 text-text-secondary">
                      {broadcast.track}
                    </td>
                    <td className="px-4 py-4 text-text-secondary">
                      {broadcast.sentAt}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span
                        className={cn(
                          "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold",
                          broadcast.status === "Delivered"
                            ? "bg-success/20 text-primary"
                            : "bg-accent/20 text-primary"
                        )}
                      >
                        {broadcast.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-text-secondary">
                    No notifications found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
