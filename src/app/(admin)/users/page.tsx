"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  UserRoundCheck,
} from "lucide-react";
import { useUsers } from "@/lib/api/users";
import {
  formatPhone,
  formatTimestamp,
  getStageLabel,
  getUserId,
  getUserStatus,
  matchesStageFilter,
} from "@/lib/users";
import { STAGE_FILTER_OPTIONS, type UserStatus } from "@/types/users";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 5;
const statusFilters: Array<"All" | UserStatus> = ["All", "Active", "Paused"];

export default function UsersPage() {
  const { data: users = [], isLoading, error } = useUsers();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | UserStatus>("All");
  const [stageFilter, setStageFilter] = useState<(typeof STAGE_FILTER_OPTIONS)[number]>("All");
  const [page, setPage] = useState(1);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return users.filter((user) => {
      const status = getUserStatus(user);
      const name = (user.name || "").toLowerCase();
      const phone = formatPhone(user.phone).toLowerCase();

      const matchesStatus = statusFilter === "All" || status === statusFilter;
      const matchesStage = matchesStageFilter(user, stageFilter);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        name.includes(normalizedQuery) ||
        phone.includes(normalizedQuery);

      return matchesStatus && matchesStage && matchesQuery;
    });
  }, [users, query, statusFilter, stageFilter]);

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

  function updateStage(stage: (typeof STAGE_FILTER_OPTIONS)[number]) {
    setStageFilter(stage);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Search users by name or phone, review journey progress, and open
            profiles for account actions and journal history.
          </p>
        </div>

      </section>

      <section className="rounded-lg border border-border bg-bg-secondary shadow-sm">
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
              onChange={(e) => updateStage(e.target.value as (typeof STAGE_FILTER_OPTIONS)[number])}
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium text-text-secondary outline-none transition focus:border-accent focus:ring-1 focus:ring-accent hover:text-primary focus:bg-accent/5 focus:text-primary"
            >
              {STAGE_FILTER_OPTIONS.map((stage) => (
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

        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="size-8 animate-spin text-accent" />
          </div>
        ) : error ? (
          <div className="px-5 py-10 text-center text-sm text-red-600">
            {(error as Error).message || "Failed to load users."}
          </div>
        ) : visibleUsers.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-text-secondary">
            No users match your current filters.
          </div>
        ) : (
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
                {visibleUsers.map((user) => {
                  const userId = getUserId(user);
                  const status = getUserStatus(user);

                  return (
                    <tr key={userId} className="border-b border-border/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-primary">{user.name || "Unnamed user"}</p>
                        <p className="mt-1 text-xs text-text-secondary">
                          Joined {formatTimestamp(user.joinedAt || user.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-text-secondary">
                        {formatPhone(user.phone)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-background px-2.5 py-1 text-xs font-semibold text-primary">
                          {getStageLabel(user.journeyStage, user.journeyDayIndex)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-text-secondary">
                        {user.streak ?? 0} days
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold",
                            status === "Active"
                              ? "bg-success/20 text-primary"
                              : "bg-accent/20 text-primary",
                          )}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/users/${encodeURIComponent(userId)}`}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-background"
                        >
                          <UserRoundCheck className="size-4" aria-hidden="true" />
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !error && filteredUsers.length > 0 && (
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
        )}
      </section>
    </div>
  );
}
