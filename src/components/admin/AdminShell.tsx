"use client";

import { ReactNode, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileSpreadsheet,
  Users,
  MapPin,
  Smartphone,
  KeyRound,
  LogOut,
  Loader2,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { RoleBadge } from "@/components/admin/StatusBadges";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import type { UserRole } from "@/types/database";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Monitoring Hari Ini", icon: LayoutDashboard },
  { href: "/admin/riwayat", label: "Rekap & Export", icon: FileSpreadsheet },
  { href: "/admin/pegawai", label: "Data Pegawai", icon: Users },
  { href: "/admin/kantor", label: "Kantor & Geofence", icon: MapPin },
];

interface AdminShellProps {
  userName: string;
  role: UserRole;
  children: ReactNode;
}

export function AdminShell({ userName, role, children }: AdminShellProps) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row transition-colors duration-150">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-accent focus:text-accent-fg focus:text-xs focus:font-semibold"
      >
        Lewati ke konten utama
      </a>
      {/* Committed Deep Pine-Slate Desktop Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-rail text-rail-ink border-r border-rail-border z-30">
        <div className="px-4 py-4 border-b border-rail-border flex items-center gap-3">
          <Image
            src="/cube-icon.png"
            alt="CUBE Logo"
            width={32}
            height={32}
            className="object-contain shrink-0"
            unoptimized
            priority
          />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-bold tracking-wider text-rail-ink">
                CUBE ADMIN
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
            <span className="text-[11px] text-rail-muted truncate">
              Employee Management
            </span>
          </div>
        </div>

        <nav aria-label="Navigasi Admin" className="flex-1 p-3 flex flex-col gap-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? "bg-accent text-accent-fg"
                    : "text-rail-muted hover:bg-rail-surface hover:text-rail-ink"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-accent-fg" : "text-rail-muted"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-rail-border flex flex-col gap-2.5">
          <div className="bg-rail-surface rounded-lg p-3 border border-rail-border">
            <p className="text-xs font-semibold text-rail-ink truncate">
              {userName}
            </p>
            <div className="mt-1.5">
              <RoleBadge role={role} />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <ThemeToggle variant="rail" className="w-full justify-start px-3" showLabel />
            <Link
              href="/reset-password"
              className="w-full h-8 px-3 rounded-lg border border-rail-border bg-rail-surface text-xs font-medium text-rail-muted hover:text-rail-ink hover:bg-rail-hover flex items-center gap-2 transition-colors"
            >
              <KeyRound className="h-3.5 w-3.5 shrink-0" />
              <span>Ganti Password</span>
            </Link>
            <Link
              href="/"
              className="w-full h-8 px-3 rounded-lg border border-rail-border bg-rail-surface text-xs font-medium text-rail-ink hover:bg-rail-hover flex items-center gap-2 transition-colors"
            >
              <Smartphone className="h-3.5 w-3.5 text-accent shrink-0" />
              <span>Mode Pegawai</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isPending}
              className="w-full h-8 px-3 rounded-lg text-xs font-medium text-rail-muted hover:text-red-300 hover:bg-red-500/10 disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
              ) : (
                <LogOut className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header & Navigation (Pine-Slate Identity) */}
      <header className="lg:hidden sticky top-0 z-30 bg-rail text-rail-ink border-b border-rail-border">
        <div className="px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Image
              src="/cube-icon.png"
              alt="CUBE Logo"
              width={28}
              height={28}
              className="object-contain shrink-0"
              unoptimized
              priority
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-bold tracking-wider text-rail-ink">
                  CUBE ADMIN
                </span>
                <RoleBadge role={role} />
              </div>
              <p className="text-[11px] text-rail-muted truncate max-w-[140px]">
                {userName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <ThemeToggle variant="rail" />
            <Link
              href="/reset-password"
              aria-label="Ganti Password"
              title="Ganti Password"
              className="h-8 w-8 rounded-lg border border-rail-border bg-rail-surface flex items-center justify-center text-rail-muted hover:text-rail-ink transition-colors"
            >
              <KeyRound className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/"
              className="h-8 px-2.5 rounded-lg border border-rail-border bg-rail-surface text-xs font-medium text-rail-ink flex items-center gap-1.5 hover:bg-rail-hover transition-colors"
            >
              <Smartphone className="h-3.5 w-3.5 text-accent" />
              <span>Pegawai</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isPending}
              aria-label="Logout"
              className="h-8 w-8 rounded-lg border border-rail-border bg-rail-surface flex items-center justify-center text-rail-muted hover:text-red-300 transition-colors"
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label="Navigasi Admin Mobile"
          className="px-3 pb-2.5 flex items-center gap-1.5 overflow-x-auto"
        >
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? "bg-accent text-accent-fg"
                    : "bg-rail-surface text-rail-muted hover:text-rail-ink border border-rail-border"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace */}
      <main id="admin-main-content" tabIndex={-1} className="flex-1 lg:pl-60 min-w-0">
        <div className="max-w-[1360px] mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
