"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  AlertTriangle,
  RefreshCw,
  History,
  ChevronDown,
  ChevronUp,
  ListTodo,
} from "lucide-react";
import { getAttendanceHistory } from "@/actions/attendance";
import { parseTaskSeverity } from "@/lib/markdown-tasks";
import { getSeverityStyle } from "@/components/common/TaskSeverityBadge";
import type { Attendance } from "@/types/database";

export default function RiwayatPage() {
  const [history, setHistory] = useState<Attendance[]>([]);
  const [stats, setStats] = useState({
    totalDays: 0,
    onTimeCount: 0,
    lateCount: 0,
    totalHoursMinutes: "0j 0m",
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [filterMode, setFilterMode] = useState<"all" | "this_month">("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const loadHistory = useCallback(async () => {
    try {
      const data = await getAttendanceHistory();
      setHistory(data.history);
      setStats(data.stats);
    } catch (err) {
      console.error("Gagal memuat riwayat:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    void loadHistory();
  };

  useEffect(() => {
    queueMicrotask(() => {
      void loadHistory();
    });
  }, [loadHistory]);

  const formatDateIndo = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split("-").map(Number);
      const date = new Date(year, month - 1, day);
      return date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formatTimeStr = (isoString?: string | null) => {
    if (!isoString) return "-";
    try {
      const date = new Date(isoString);
      return `${date.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })} WIB`;
    } catch {
      return "-";
    }
  };

  const getDuration = (clockIn?: string | null, clockOut?: string | null) => {
    if (!clockIn || !clockOut) return "Berlangsung";
    const start = new Date(clockIn).getTime();
    const end = new Date(clockOut).getTime();
    const diffMs = Math.max(0, end - start);
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}j ${minutes}m`;
  };

  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  const filteredHistory =
    filterMode === "this_month"
      ? history.filter((item) => item.date.startsWith(currentMonthPrefix))
      : history;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header & Refresh */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-ink tracking-[-0.02em]">
            Riwayat Presensi
          </h1>
          <p className="text-xs text-ink-secondary">
            Rekap kehadiran &amp; laporan aktivitas harian
          </p>
        </div>
        <button
          type="button"
          onClick={handleManualRefresh}
          disabled={isRefreshing || isLoading}
          aria-label="Refresh Data"
          className="h-8 w-8 rounded-lg bg-surface border border-border text-ink-secondary hover:text-ink hover:bg-surface-subtle disabled:opacity-50 flex items-center justify-center transition-colors"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${
              isRefreshing ? "animate-spin text-accent" : ""
            }`}
          />
        </button>
      </div>

      {/* Unified Summary Strip */}
      <section className="bg-surface border border-border rounded-xl grid grid-cols-4 divide-x divide-border-subtle text-center overflow-hidden">
        <div className="p-3">
          <span className="font-mono tabular-nums text-base font-semibold text-ink block">
            {stats.totalDays}
          </span>
          <span className="text-[10px] text-ink-secondary block mt-0.5">
            Hadir
          </span>
        </div>
        <div className="p-3">
          <span className="font-mono tabular-nums text-base font-semibold text-signal-ok block">
            {stats.onTimeCount}
          </span>
          <span className="text-[10px] text-ink-secondary block mt-0.5">
            Tepat
          </span>
        </div>
        <div className="p-3">
          <span className="font-mono tabular-nums text-base font-semibold text-signal-warn block">
            {stats.lateCount}
          </span>
          <span className="text-[10px] text-ink-secondary block mt-0.5">
            Telat
          </span>
        </div>
        <div className="p-3 flex flex-col justify-center">
          <span className="font-mono tabular-nums text-xs font-semibold text-accent block">
            {stats.totalHoursMinutes}
          </span>
          <span className="text-[10px] text-ink-secondary block mt-0.5">
            Jam Kerja
          </span>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="grid grid-cols-2 bg-surface-subtle p-1 rounded-lg border border-border-subtle">
        <button
          type="button"
          onClick={() => setFilterMode("all")}
          className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
            filterMode === "all"
              ? "bg-surface text-ink border border-border"
              : "text-ink-secondary hover:text-ink border border-transparent"
          }`}
        >
          Semua Data ({history.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterMode("this_month")}
          className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
            filterMode === "this_month"
              ? "bg-surface text-ink border border-border"
              : "text-ink-secondary hover:text-ink border border-transparent"
          }`}
        >
          Bulan Ini
        </button>
      </div>

      {/* History List */}
      {isLoading ? (
        <div className="flex flex-col gap-2.5 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-32 bg-surface-subtle rounded" />
                <div className="h-5 w-20 bg-surface-subtle rounded-md" />
              </div>
              <div className="grid grid-cols-3 gap-2 p-2.5 bg-surface-subtle rounded-lg">
                <div className="h-6 bg-canvas rounded" />
                <div className="h-6 bg-canvas rounded" />
                <div className="h-6 bg-canvas rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="bg-surface border border-border rounded-xl p-8 text-center flex flex-col items-center">
          <History className="h-7 w-7 text-ink-muted mb-2" />
          <p className="text-sm font-semibold text-ink">
            Belum Ada Riwayat
          </p>
          <p className="text-xs text-ink-secondary mt-1 max-w-[240px]">
            Catatan kehadiran akan muncul otomatis setelah Anda melakukan
            Clock-In.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredHistory.map((item) => {
            const isCompleted = !!item.clock_out;
            const isOnTime = item.status === "ONTIME";
            const tasks = item.daily_tasks || [];
            const taskCount = tasks.length;
            const completedTasks = tasks.filter(
              (t) => t.status === "COMPLETED"
            ).length;
            const isExpanded = expandedIds.has(item.id);

            return (
              <div
                key={item.id}
                className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Calendar className="h-3.5 w-3.5 text-accent shrink-0" />
                    <span className="text-xs font-semibold text-ink truncate">
                      {formatDateIndo(item.date)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                        isOnTime
                          ? "bg-signal-ok-bg text-signal-ok border-signal-ok-border"
                          : "bg-signal-warn-bg text-signal-warn border-signal-warn-border"
                      }`}
                    >
                      {isOnTime ? "Tepat Waktu" : "Terlambat"}
                    </span>

                    {item.is_out_of_area && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-signal-danger-bg text-signal-danger border border-signal-danger-border inline-flex items-center gap-0.5">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        Luar
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 p-2.5 bg-surface-subtle rounded-lg text-xs">
                  <div>
                    <span className="text-[10px] text-ink-muted block">
                      Jam Masuk
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-ink text-[11px]">
                      {formatTimeStr(item.clock_in)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted block">
                      Jam Pulang
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-ink text-[11px]">
                      {isCompleted
                        ? formatTimeStr(item.clock_out)
                        : "Belum Pulang"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted block">
                      Durasi
                    </span>
                    <span
                      className={`font-mono tabular-nums font-semibold text-[11px] ${
                        isCompleted ? "text-accent" : "text-signal-warn"
                      }`}
                    >
                      {getDuration(item.clock_in, item.clock_out)}
                    </span>
                  </div>
                </div>

                {item.notes && (
                  <div className="text-xs text-ink-secondary bg-surface-subtle/60 px-3 py-2 rounded-lg border border-border-subtle">
                    <span className="font-semibold text-ink">Catatan: </span>
                    {item.notes}
                  </div>
                )}

                <div className="border-t border-border-subtle pt-2.5">
                  <button
                    type="button"
                    onClick={() => toggleExpand(item.id)}
                    className="w-full flex items-center justify-between text-xs py-0.5 text-ink-secondary hover:text-ink transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <ListTodo className="h-3.5 w-3.5 text-accent" />
                      <span className="font-semibold text-ink">
                        Laporan Tugas ({taskCount})
                      </span>
                      {taskCount > 0 && (
                        <span className="text-[11px] text-signal-ok font-medium">
                          &bull; {completedTasks}/{taskCount} Selesai
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-xs text-ink-muted">
                      <span>{isExpanded ? "Tutup" : "Lihat"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-2.5 flex flex-col gap-1.5 bg-surface-subtle/60 rounded-lg p-2.5 border border-border-subtle">
                      {taskCount === 0 ? (
                        <p className="text-xs text-ink-muted text-center py-1">
                          Tidak ada catatan aktivitas di hari ini.
                        </p>
                      ) : (
                        tasks.map((task) => {
                          const isTaskDone = task.status === "COMPLETED";
                          const isTaskBlocked = task.status === "BLOCKED";
                          const { severity, title } = parseTaskSeverity(
                            task.task_description
                          );
                          const sevStyle = getSeverityStyle(severity);

                          return (
                            <div
                              key={task.id}
                              className={`flex items-start justify-between gap-2 p-2.5 rounded-lg border border-border ${
                                isTaskDone
                                  ? "bg-signal-ok-bg/35"
                                  : sevStyle.rowClassName
                              }`}
                            >
                              <div className="flex items-start gap-2 flex-1 min-w-0">
                                <span className="mt-1.5 shrink-0">
                                  <span
                                    className={`block h-2 w-2 rounded-full ${
                                      isTaskDone
                                        ? "bg-signal-ok"
                                        : sevStyle.dotClassName
                                    }`}
                                    aria-hidden="true"
                                  />
                                </span>
                                <span
                                  className={`text-xs leading-snug break-words ${
                                    isTaskDone
                                      ? "line-through text-ink-muted"
                                      : "text-ink font-medium"
                                  }`}
                                >
                                  {title}
                                </span>
                              </div>

                              <div className="flex flex-col items-end justify-between self-stretch shrink-0 gap-1">
                                <span
                                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border shrink-0 ${
                                    isTaskDone
                                      ? "bg-signal-ok-bg text-signal-ok border-signal-ok-border"
                                      : isTaskBlocked
                                      ? "bg-signal-danger-bg text-signal-danger border-signal-danger-border"
                                      : "bg-signal-warn-bg text-signal-warn border-signal-warn-border"
                                  }`}
                                >
                                  {isTaskDone
                                    ? "Selesai"
                                    : isTaskBlocked
                                    ? "Terkendala"
                                    : "Proses"}
                                </span>
                                <span
                                  className={`text-[9px] font-semibold uppercase tracking-wider select-none leading-none ${sevStyle.watermarkClassName}`}
                                >
                                  {sevStyle.label}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
