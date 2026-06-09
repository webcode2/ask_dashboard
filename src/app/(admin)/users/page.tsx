"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  UserRoundCheck,
  Users,
} from "lucide-react";
import { crmUsers, type UserStatus } from "@/lib/mock-data/users";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 5;
const statusFilters: Array<"All" | UserStatus> = ["All", "Active", "Paused"];
const stageFilters: Array<"All" | "Believe" | "Trust" | "Reign"> = ["All", "Believe", "Trust", "Reign"];

export default function UsersPage() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | UserStatus>("All");
  const [stageFilter, setStageFilter] = useState<"All" | "Believe" | "Trust" | "Reign">("All");
  const [page, setPage] = useState(1);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return crmUsers.filter((user) => {
      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;
      const matchesStage =
        stageFilter === "All" || user.stage.startsWith(stageFilter);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        user.name.toLowerCase().includes(normalizedQuery) ||
        user.phone.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesStage && matchesQuery;
    });
  }, [query, statusFilter, stageFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function updateQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function updateStatus(status: "All" | UserStatus) {
    setStatusFilter(status);
    setPage(1);
  }

  function updateStage(stage: "All" | "Believe" | "Trust" | "Reign") {
    setStageFilter(stage);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-medium text-text-secondary">
            User management CRM
          </p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">
            ASK Users
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Search users by name or phone, review journey progress, and open
            profiles for account actions and journal history.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface px-4 py-3">
          <p className="text-xs text-text-secondary">Registered Users</p>
          <p className="mt-1 text-2xl font-semibold text-primary">
            {crmUsers.length}
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              placeholder="Search by name or phone"
              className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-3 text-sm text-text-primary outline-none transition focus:border-accent"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={stageFilter}
              onChange={(e) => updateStage(e.target.value as any)}
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium text-text-secondary outline-none transition focus:border-accent focus:ring-1 focus:ring-accent hover:text-primary focus:bg-accent/5 focus:text-primary"
            >
              {stageFilters.map((stage) => (
                <option key={stage} value={stage} className="bg-background text-text-primary checked:bg-accent/20 checked:text-primary">
                  {stage === "All" ? "All Stages" : `${stage} Stage`}
                </option>
              ))}
            </select>

            <div className="flex rounded-lg border border-border bg-background p-1">
              {statusFilters.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => updateStatus(status)}
                  className={cn(
                    "h-9 rounded-md px-3 text-sm font-semibold transition-colors",
                    statusFilter === status
                      ? "bg-primary text-background"
                      : "text-text-secondary hover:text-primary",
                  )}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-text-secondary">
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Phone Number</th>
                <th className="px-5 py-3 font-semibold">Journey Stage</th>
                <th className="px-5 py-3 font-semibold">Current Streak</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Profile</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => (
                <tr key={user.id} className="border-b border-border/70">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-primary">{user.name}</p>
                    <p className="mt-1 text-xs text-text-secondary">
                      Joined {user.joinedAt}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-text-secondary">
                    {user.phone}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-lg bg-background px-2.5 py-1 text-xs font-semibold text-primary">
                      {user.stage}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-text-secondary">
                    {user.streak} days
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold",
                        user.status === "Active"
                          ? "bg-success/20 text-primary"
                          : "bg-accent/20 text-primary",
                      )}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/users/${user.id}`}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-background"
                    >
                      <UserRoundCheck className="size-4" aria-hidden="true" />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-text-secondary">
            Showing {visibleUsers.length} of {filteredUsers.length} users
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={currentPage === 1}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-primary transition-colors hover:bg-accent/20 disabled:cursor-not-allowed disabled:opacity-45"
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <span className="rounded-lg bg-background px-3 py-2 text-sm font-semibold text-primary">
              Page {currentPage} of {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
              disabled={currentPage === pageCount}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-primary transition-colors hover:bg-accent/20 disabled:cursor-not-allowed disabled:opacity-45"
              aria-label="Next page"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
