"use client";

import { useState } from "react";
import { ShieldCheck, Menu, X, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { navItems } from "./sidebar";
import { canAccess } from "@/lib/auth";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

export function Header() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const role = user?.role ?? "editor";
  const visibleItems = navItems.filter((item) => canAccess(role, item.permission));

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <>
      <header className="flex min-h-20 items-center justify-between border-b border-border bg-background px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg text-text-secondary hover:bg-surface hover:text-primary lg:hidden"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="size-6" />
          </button>
          <div>
            <p className="hidden text-sm font-medium text-text-secondary sm:block">
              Secure admin workspace
            </p>
            <h1 className="text-xl font-semibold text-primary sm:text-2xl">
              ASK Dashboard
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/profile" className="hidden items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 sm:flex hover:border-primary transition-colors">
            <span className="flex size-9 items-center justify-center rounded-lg bg-accent/20 text-primary">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-text-primary">
                {user?.name ?? "Admin User"}
              </span>
              <span className="text-xs capitalize text-text-secondary">
                {user?.role ?? "editor"} access
              </span>
            </span>
          </Link>
        </div>
      </header>

      {/* Mobile Nav Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm lg:hidden">
          <div className="flex h-full w-4/5 max-w-sm flex-col bg-surface p-6 shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-primary">Menu</span>
              <button
                type="button"
                className="rounded-lg p-1 text-text-secondary hover:bg-background hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X className="size-6" />
              </button>
            </div>
            
            <nav className="mt-8 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-background hover:text-primary",
                      active
                        ? "bg-primary text-background hover:bg-primary hover:text-background"
                        : "text-text-secondary"
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
            
            <div className="mt-auto space-y-2 border-t border-border pt-4">
              <ThemeToggle isCollapsed={false} />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-background hover:text-primary"
              >
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}
    </>
  );
}
