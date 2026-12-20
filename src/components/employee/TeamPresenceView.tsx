"use client";

import { useState, useTransition } from "react";
import { Search, RefreshCw, Users, CheckCircle2, UserX } from "lucide-react";
import { getTeamPresence, type TeamPresenceResult } from "@/actions/team";
import { formatDateIndo } from "@/lib/date";

type FilterTab = "ALL" | "PRESENT" | "ABSENT";

export function TeamPresenceView({
  initialData,
}: {
  initialData: TeamPresenceResult;
}) {
  const [data, setData] = useState<TeamPresenceResult>(initialData);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [isPending, startTransition] = useTransition();

  const handleRefresh = () => {
    startTransition(async () => {
      const fresh = await getTeamPresence();
      setData(fresh);
    });
  };

  const q = searchQuery.trim().toLowerCase();
  const filtered = data.members.filter((member) => {
    const matchesSearch =
      !q ||
      member.full_name.toLowerCase().includes(q) ||
      member.employee_id.toLowerCase().includes(q) ||
      (member.department || "").toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeTab === "PRESENT") return member.isPresent;
    if (activeTab === "ABSENT") return !member.isPresent;
    return true;
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const presencePct =
    data.totalMembers > 0
      ? Math.round((data.presentCount / data.totalMembers) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header & Presence Ratio */}
      <section className="bg-surface border border-border rounded-xl p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-ink tracking-[-0.02em]">
              Kehadiran Tim Hari Ini
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              {formatDateIndo(data.date)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isPending}
            aria-label="Segarkan data tim"
            className="h-8 w-8 rounded-lg border border-border bg-surface text-ink-secondary hover:text-ink hover:bg-surface-subtle disabled:opacity-50 flex items-center justify-center transition-colors"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                isPending ? "animate-spin text-accent" : ""
              }`}
            />
          </button>
        </div>

        <div className="mt-3.5 pt-3 border-t border-border-subtle flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-ink-secondary">Rekan Masuk Kerja</span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold text-ink">
              <CheckCircle2 className="h-3.5 w-3.5 text-signal-ok" />
              <span>
                {data.presentCount} / {data.totalMembers} ({presencePct}%)
              </span>
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
            <div
              className="h-full rounded-full bg-signal-ok transition-all duration-300"
              style={{ width: `${presencePct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Search */}
      <div className="relative">
        <label htmlFor="team-search" className="sr-only">
          Cari rekan kerja
        </label>
        <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          id="team-search"
          type="search"
          enterKeyHint="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama atau divisi rekan..."
          className="w-full pl-9 pr-3 h-10 text-xs bg-surface border border-border rounded-lg text-ink placeholder:text-ink-muted focus:border-accent transition-colors"
        />
      </div>

      {/* Filter Tabs */}
      <div className="grid grid-cols-3 bg-surface-subtle p-1 rounded-lg border border-border-subtle">
        <button
          type="button"
          onClick={() => setActiveTab("ALL")}
          className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
            activeTab === "ALL"
              ? "bg-surface text-ink border border-border"
              : "text-ink-secondary hover:text-ink border border-transparent"
          }`}
        >
          Semua ({data.totalMembers})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("PRESENT")}
          className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
            activeTab === "PRESENT"
              ? "bg-surface text-signal-ok border border-border"
              : "text-ink-secondary hover:text-ink border border-transparent"
          }`}
        >
          Masuk ({data.presentCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("ABSENT")}
          className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
            activeTab === "ABSENT"
              ? "bg-surface text-ink border border-border"
              : "text-ink-secondary hover:text-ink border border-transparent"
          }`}
        >
          Belum ({Math.max(0, data.totalMembers - data.presentCount)})
        </button>
      </div>

      {data.error && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-signal-danger-bg border border-signal-danger-border text-xs font-medium text-signal-danger"
        >
          {data.error}
        </div>
      )}

      {/* Member Directory Sheet */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center gap-2">
            <Users className="h-7 w-7 text-ink-muted" />
            <p className="text-xs font-semibold text-ink">
              Tidak ada rekan ditemukan
            </p>
            <p className="text-[11px] text-ink-secondary">
              Coba gunakan kata kunci pencarian yang lain.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {filtered.map((member) => (
              <li
                key={member.id}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface-subtle/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-9 w-9 rounded-lg flex items-center justify-center font-mono font-semibold text-xs shrink-0 border ${
                      member.isPresent
                        ? "bg-signal-ok-bg text-signal-ok border-signal-ok-border"
                        : "bg-surface-subtle text-ink-secondary border-border"
                    }`}
                  >
                    {getInitials(member.full_name)}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink truncate">
                      {member.full_name}
                    </p>
                    <p className="text-[11px] text-ink-secondary truncate">
                      {member.department ? member.department : "Pegawai"}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {member.isPresent ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-signal-ok-bg text-signal-ok border border-signal-ok-border">
                      <span className="h-1.5 w-1.5 rounded-full bg-signal-ok animate-pulse" />
                      <span>Masuk Kerja</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-surface-subtle text-ink-muted border border-border">
                      <UserX className="h-3 w-3" />
                      <span>Belum Hadir</span>
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
