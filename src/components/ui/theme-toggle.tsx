"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle({
  isCollapsed,
  variant = "sidebar",
}: {
  isCollapsed?: boolean;
  variant?: "sidebar" | "icon";
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return variant === "icon" ? (
      <div className="size-10 rounded-full" aria-hidden="true" />
    ) : (
      <div className="h-11 w-full" />
    );
  }

  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        title={label}
        aria-label={label}
        className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-bg-secondary text-text-secondary transition-colors hover:bg-accent/10 hover:text-primary"
      >
        {isDark ? (
          <Sun className="size-4 shrink-0" aria-hidden="true" />
        ) : (
          <Moon className="size-4 shrink-0" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      title={label}
      className={`flex w-full items-center rounded-lg py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-background hover:text-primary ${
        isCollapsed ? "justify-center px-0" : "gap-3 px-3"
      }`}
    >
      {isDark ? (
        <>
          <Sun className="size-4 shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>Light Mode</span>}
        </>
      ) : (
        <>
          <Moon className="size-4 shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>Dark Mode</span>}
        </>
      )}
    </button>
  );
}
