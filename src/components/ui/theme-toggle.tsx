"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle({ isCollapsed }: { isCollapsed?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-11 w-full" />; // Placeholder
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      title={theme === "dark" ? "Light Mode" : "Dark Mode"}
      className={`flex w-full items-center rounded-lg py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-background hover:text-primary ${
        isCollapsed ? "justify-center px-0" : "gap-3 px-3"
      }`}
    >
      {theme === "dark" ? (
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
