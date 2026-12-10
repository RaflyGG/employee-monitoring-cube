"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogOut, Loader2, Shield, KeyRound } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { ThemeToggle } from "@/components/common/ThemeToggle";

interface HeaderProps {
  companyName?: string;
  userName?: string;
  isAdmin?: boolean;
  onLogout?: () => void;
}

export function Header({
  companyName = "CUBE",
  userName = "Pegawai",
  isAdmin = false,
  onLogout,
}: HeaderProps) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <header
      className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border px-4 py-2.5 transition-colors duration-150"
      style={{ paddingTop: "max(0.625rem, env(safe-area-inset-top, 0.625rem))" }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative h-8 w-8 flex items-center justify-center shrink-0">
            <Image
              src="/cube-icon.png"
              alt="CUBE Logo"
              width={32}
              height={32}
              className="object-contain"
              unoptimized
              priority
            />
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold tracking-wider text-ink font-mono">
                {companyName}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
            <span className="text-xs text-ink-secondary truncate leading-tight">
              Halo, <span className="text-ink font-semibold">{userName}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle />
          <Link
            href="/reset-password"
            aria-label="Ganti Password"
            title="Ganti Password"
            className="h-8 w-8 rounded-lg border border-border bg-surface flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface-subtle transition-colors"
          >
            <KeyRound className="h-3.5 w-3.5" />
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              className="h-8 px-2.5 rounded-lg bg-rail text-rail-ink text-[11px] font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity"
            >
              <Shield className="h-3.5 w-3.5 text-accent" />
              <span>Admin</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            aria-label="Logout"
            className="h-8 w-8 rounded-lg border border-border bg-surface flex items-center justify-center text-ink-secondary hover:text-signal-danger hover:border-signal-danger-border hover:bg-signal-danger-bg disabled:opacity-50 transition-colors"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-ink" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
