"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  LogOut,
  Megaphone,
  ScrollText,
  Settings,
  Sparkles,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { canAccess } from "@/lib/auth";
import { cn } from "@/lib/utils";

import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const navItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
    permission: "dashboard",
  },
  { title: "Users", href: "/users", icon: Users, permission: "users" },
  { title: "Prayers", href: "/prayers", icon: BookOpen, permission: "prayers" },
  { title: "Quests", href: "/quests", icon: Sparkles, permission: "quests" },
  {
    title: "Broadcasts",
    href: "/broadcasts",
    icon: Megaphone,
    permission: "broadcasts",
  },
  {
    title: "Staffs",
    href: "/staffs",
    icon: Users,
    permission: "staffs",
  },
  {
    title: "Logs",
    href: "/logs",
    icon: ScrollText,
    permission: "logs",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const role = user?.role ?? "editor";
  const visibleItems = navItems.filter((item) => canAccess(role, item.permission));
  const [isCollapsed, setIsCollapsed] = useState(false);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-border bg-bg-secondary py-5 transition-all duration-300 lg:flex",
        isCollapsed ? "w-20 px-2" : "w-72 px-4"
      )}
    >
      <div className="flex items-center justify-between px-2">
        <Link
          href="/dashboard"
          className={cn(
            "flex shrink-0 items-center gap-3",
            isCollapsed && "w-full justify-center"
          )}
        >
          {isCollapsed ? (
            <Logo width={40} height={40} className="size-10" />
          ) : (
            <Logo width={120} height={50} />
          )}
        </Link>
        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            className="text-text-secondary transition-colors hover:text-primary"
            title="Collapse Sidebar"
          >
            <PanelLeftClose className="size-5" />
          </button>
        )}
      </div>

      {isCollapsed && (
        <button
          onClick={() => setIsCollapsed(false)}
          className="mx-auto mt-4 text-text-secondary transition-colors hover:text-primary"
          title="Expand Sidebar"
        >
          <PanelLeftOpen className="size-5" />
        </button>
      )}

      <nav className="mt-8 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pr-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.title : undefined}
              className={cn(
                "flex h-11 items-center rounded-lg text-sm font-medium text-text-secondary transition-colors hover:bg-bg-primary hover:text-primary",
                isCollapsed ? "justify-center px-0" : "gap-3 px-3",
                active &&
                  "bg-primary text-background hover:bg-primary hover:text-background"
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>{item.title}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto shrink-0 space-y-1 pb-2">
        <ThemeToggle isCollapsed={isCollapsed} />
        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? "Logout" : undefined}
          className={cn(
            "flex w-full items-center rounded-lg py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-primary hover:text-primary",
            isCollapsed ? "justify-center px-0" : "gap-3 px-3"
          )}
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
