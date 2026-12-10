"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, CheckSquare, Users, History } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: typeof Clock;
}

const navItems: NavItem[] = [
  { label: "Absen", href: "/", icon: Clock },
  { label: "Aktivitas", href: "/aktivitas", icon: CheckSquare },
  { label: "Tim", href: "/tim", icon: Users },
  { label: "Riwayat", href: "/riwayat", icon: History },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi Utama"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface/95 backdrop-blur-md border-t border-border px-3 pt-1.5 z-40 transition-colors duration-150"
      style={{
        paddingBottom: "max(0.625rem, env(safe-area-inset-bottom, 0.625rem))",
      }}
    >
      <div className="grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              scroll={false}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-h-[46px] py-1.5 rounded-lg transition-colors active:scale-95 ${
                isActive
                  ? "bg-accent-soft text-accent font-semibold"
                  : "text-ink-secondary hover:text-ink hover:bg-surface-subtle font-medium"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isActive ? "stroke-[2.3]" : "stroke-[1.75]"
                }`}
              />
              <span className="text-[11px] leading-none tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
