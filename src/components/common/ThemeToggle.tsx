"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
  variant?: "default" | "rail";
}

export function ThemeToggle({
  className = "",
  showLabel = false,
  variant = "default",
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const isDark = document.documentElement.classList.contains("dark");
      setTheme(isDark ? "dark" : "light");
      setMounted(true);
    });
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem("cube-theme", nextTheme);
    } catch {
      // localStorage may fail in private mode
    }

    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  if (!mounted) {
    return (
      <div
        className={`h-8 w-8 rounded-lg border border-transparent ${className}`}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === "dark";
  const variantClass =
    variant === "rail"
      ? "border-rail-border bg-rail-surface text-rail-muted hover:text-rail-ink hover:bg-rail-hover"
      : "border-border bg-surface text-ink-secondary hover:text-ink hover:bg-surface-subtle";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Aktifkan Mode Terang" : "Aktifkan Mode Malam"}
      title={isDark ? "Mode Terang" : "Mode Malam"}
      className={`h-8 px-2 rounded-lg border transition-colors flex items-center justify-center gap-2 group ${variantClass} ${className}`}
    >
      {isDark ? (
        <Sun className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:rotate-45" />
      ) : (
        <Moon className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:-rotate-12" />
      )}
      {showLabel && (
        <span className="text-xs font-medium tracking-tight">
          {isDark ? "Mode Malam" : "Mode Terang"}
        </span>
      )}
    </button>
  );
}
