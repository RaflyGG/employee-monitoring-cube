"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

const STORAGE_KEY = "cube-theme";

type ColorScheme = "light" | "dark";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
  variant?: "default" | "rail";
}

function getSystemScheme(): ColorScheme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredOverride(): ColorScheme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "dark" || stored === "light" ? stored : null;
  } catch {
    return null;
  }
}

function syncMetaColorScheme(override: ColorScheme | null) {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = override ?? "light dark";
  }
}

export function ThemeToggle({
  className = "",
  showLabel = false,
  variant = "default",
}: ThemeToggleProps) {
  const [renderedScheme, setRenderedScheme] = useState<ColorScheme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const syncState = () => {
      const override = getStoredOverride();
      syncMetaColorScheme(override);
      setRenderedScheme(override ?? getSystemScheme());
      setMounted(true);
    };

    queueMicrotask(syncState);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = () => {
      if (!getStoredOverride()) {
        setRenderedScheme(getSystemScheme());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        syncState();
      }
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const toggleTheme = () => {
    const systemScheme = getSystemScheme();
    const targetScheme: ColorScheme =
      renderedScheme === "dark" ? "light" : "dark";
    const nextOverride: ColorScheme | null =
      targetScheme === systemScheme ? null : targetScheme;

    setRenderedScheme(targetScheme);
    syncMetaColorScheme(nextOverride);

    try {
      if (nextOverride) {
        localStorage.setItem(STORAGE_KEY, nextOverride);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // localStorage may fail in private mode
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

  const isDark = renderedScheme === "dark";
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
