"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Check,
  Plus,
  RefreshCw,
  Trash2,
  AlertCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  ArrowUpDown,
  ListTodo,
  FileText,
} from "lucide-react";
import {
  getTodayTasks,
  createBulkTasksAction,
  updateTaskStatusAction,
  deleteTaskAction,
} from "@/actions/tasks";
import {
  MAX_BULK_TASKS,
  parseMarkdownTasks,
  parseTaskSeverity,
} from "@/lib/markdown-tasks";
import {
  getSeverityStyle,
  TaskSeverityBadge,
} from "@/components/common/TaskSeverityBadge";
import type { DailyTask, TaskSeverity, TaskStatus } from "@/types/database";

const SEVERITY_RANK: Record<TaskSeverity, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export default function AktivitasPage() {
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [hasClockedInToday, setHasClockedInToday] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [severitySort, setSeveritySort] = useState<"desc" | "asc">("desc");

  // New task form state
  const [taskInput, setTaskInput] = useState<string>("");
  const [selectedStatus, setSelectedStatus] =
    useState<TaskStatus>("IN_PROGRESS");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const loadTasks = useCallback(async () => {
    try {
      const data = await getTodayTasks();
      setActionError(data.error ?? null);
      setTasks(data.tasks);
      setHasClockedInToday(data.hasClockedInToday);
    } catch (err: unknown) {
      console.error("Gagal memuat tugas harian:", err);
      setActionError("Gagal memuat daftar tugas harian.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setActionError(null);
    void loadTasks();
  };

  useEffect(() => {
    queueMicrotask(() => {
      void loadTasks();
    });
  }, [loadTasks]);

  const parsedTasks = useMemo(
    () => parseMarkdownTasks(taskInput, selectedStatus),
    [taskInput, selectedStatus]
  );
  const isOverLimit = parsedTasks.length > MAX_BULK_TASKS;

  const parsedSummary = useMemo(() => {
    if (parsedTasks.length <= 1) return null;
    const statusParts: string[] = [];
    const inProg = parsedTasks.filter((t) => t.status === "IN_PROGRESS").length;
    const done = parsedTasks.filter((t) => t.status === "COMPLETED").length;
    const blocked = parsedTasks.filter((t) => t.status === "BLOCKED").length;
    if (inProg > 0) statusParts.push(`${inProg} Proses`);
    if (done > 0) statusParts.push(`${done} Selesai`);
    if (blocked > 0) statusParts.push(`${blocked} Terkendala`);

    const sevParts: string[] = [];
    const crit = parsedTasks.filter((t) => t.severity === "CRITICAL").length;
    const high = parsedTasks.filter((t) => t.severity === "HIGH").length;
    const med = parsedTasks.filter((t) => t.severity === "MEDIUM").length;
    const low = parsedTasks.filter((t) => t.severity === "LOW").length;
    if (crit > 0) sevParts.push(`${crit} Kritikal`);
    if (high > 0) sevParts.push(`${high} High`);
    if (med > 0) sevParts.push(`${med} Medium`);
    if (low > 0) sevParts.push(`${low} Low`);

    return `${statusParts.join(" • ")} (${sevParts.join(", ")})`;
  }, [parsedTasks]);

  const submitTasks = async () => {
    if (parsedTasks.length === 0 || isOverLimit || isSubmitting) return;

    setIsSubmitting(true);
    setActionError(null);

    const result = await createBulkTasksAction({
      items: parsedTasks,
    });

    setIsSubmitting(false);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    if (result.tasks && result.tasks.length > 0) {
      setTasks((prev) => [...prev, ...result.tasks!]);
      setTaskInput("");
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitTasks();
  };

  const handleToggleComplete = async (task: DailyTask) => {
    const nextStatus: TaskStatus =
      task.status === "COMPLETED" ? "IN_PROGRESS" : "COMPLETED";

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );

    const result = await updateTaskStatusAction(task.id, nextStatus);
    if (result.error) {
      setActionError(result.error);
      loadTasks();
    }
  };

  const handleToggleBlocked = async (task: DailyTask) => {
    const nextStatus: TaskStatus =
      task.status === "BLOCKED" ? "IN_PROGRESS" : "BLOCKED";

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );

    const result = await updateTaskStatusAction(task.id, nextStatus);
    if (result.error) {
      setActionError(result.error);
      loadTasks();
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    const result = await deleteTaskAction(taskId);
    if (result.error) {
      setActionError(result.error);
      loadTasks();
    }
  };

  // Sort: unfinished (IN_PROGRESS, BLOCKED) on top, COMPLETED at the bottom; then by severity
  const sortedTasks = useMemo(() => {
    const dir = severitySort === "desc" ? 1 : -1;
    return [...tasks].sort((a, b) => {
      const statusDiff =
        Number(a.status === "COMPLETED") - Number(b.status === "COMPLETED");
      if (statusDiff !== 0) return statusDiff;

      const sevA = SEVERITY_RANK[parseTaskSeverity(a.task_description).severity];
      const sevB = SEVERITY_RANK[parseTaskSeverity(b.task_description).severity];
      return (sevA - sevB) * dir;
    });
  }, [tasks, severitySort]);

  // Counters
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === "COMPLETED").length;
  const blockedCount = tasks.filter((t) => t.status === "BLOCKED").length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Header & Refresh */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-extrabold text-[#060057] dark:text-[#F6F8F1] tracking-tight">
            Aktivitas Hari Ini
          </h1>
          <p className="text-xs text-[#060057]/60 dark:text-[#F6F8F1]/60">
            Catat dan laporkan progres tugas harian Anda
          </p>
        </div>
        <button
          type="button"
          onClick={handleManualRefresh}
          disabled={isRefreshing || isLoading}
          aria-label="Refresh Data"
          className="h-9 w-9 rounded-xl bg-white dark:bg-[#141926] border border-[#060057]/12 dark:border-white/10 text-[#060057]/70 dark:text-[#F6F8F1]/70 hover:bg-[#F6F8F1] dark:hover:bg-[#1B2234] disabled:opacity-50 flex items-center justify-center transition-colors"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              isRefreshing
                ? "animate-spin text-[#D74D0D] dark:text-[#FF6B2B]"
                : ""
            }`}
          />
        </button>
      </div>

      {/* Action Error Banner */}
      {actionError && (
        <div className="p-3 rounded-xl bg-[#C92121]/10 dark:bg-[#EF4444]/15 border border-[#C92121]/30 dark:border-[#EF4444]/30 flex items-start gap-2.5 text-[#C92121] dark:text-[#EF4444] text-xs font-medium">
          <AlertCircle className="h-4 w-4 text-[#C92121] dark:text-[#EF4444] shrink-0 mt-0.5" />
          <span className="leading-tight">{actionError}</span>
        </div>
      )}

      {/* State: User has NOT clocked in today */}
      {!isLoading && !hasClockedInToday && (
        <div className="bg-white dark:bg-[#141926] border border-[#060057]/10 dark:border-white/10 rounded-2xl p-6 text-center flex flex-col items-center gap-3 transition-colors duration-150">
          <div className="h-12 w-12 rounded-2xl bg-[#E9B501]/20 dark:bg-[#E9B501]/15 border border-[#E9B501]/40 dark:border-[#E9B501]/30 flex items-center justify-center text-[#D74D0D] dark:text-[#FF6B2B]">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#060057] dark:text-[#F6F8F1]">
              Belum Clock-In Hari Ini
            </h2>
            <p className="text-xs text-[#060057]/60 dark:text-[#F6F8F1]/60 mt-1 max-w-[260px]">
              Lakukan Clock-In terlebih dahulu di tab Absen agar tugas harian
              dapat tercatat ke sesi kehadiran Anda.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D74D0D] hover:bg-[#b83e08] dark:bg-[#FF6B2B] dark:hover:bg-[#e05517] active:scale-[0.99] text-white text-xs font-bold rounded-xl transition"
          >
            <span>Ke Halaman Absen</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Main Flow: User has clocked in */}
      {(!isLoading && hasClockedInToday) || isLoading ? (
        <>
          {/* New Task Composer */}
          <section className="bg-white dark:bg-[#141926] border border-[#060057]/10 dark:border-white/10 rounded-2xl p-4 transition-colors duration-150">
            <form onSubmit={handleCreateTask} className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="new-task-desc"
                  className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
                >
                  Tambah Pekerjaan
                </label>

                {isOverLimit ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C92121]/10 dark:bg-[#EF4444]/15 text-[#C92121] dark:text-[#EF4444]">
                    {parsedTasks.length}/{MAX_BULK_TASKS} tugas (maks{" "}
                    {MAX_BULK_TASKS})
                  </span>
                ) : parsedTasks.length > 1 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D74D0D]/10 dark:bg-[#FF6B2B]/15 text-[#D74D0D] dark:text-[#FF6B2B]">
                    {parsedTasks.length} tugas terdeteksi
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#060057]/50 dark:text-[#F6F8F1]/50">
                    <FileText className="h-3 w-3" />
                    Bisa paste list .md
                  </span>
                )}
              </div>

              <textarea
                id="new-task-desc"
                rows={
                  taskInput.includes("\n")
                    ? Math.min(6, Math.max(3, taskInput.split("\n").length))
                    : 2
                }
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    void submitTasks();
                  }
                }}
                placeholder={
                  "Ketik tugas atau paste list .md (level: [c], [h], [m], [l]):\n- [ ] [h] Integrasi halaman laporan\n- [x] [m] Fix bug login"
                }
                required
                className="w-full text-sm p-3 border border-[#060057]/12 dark:border-white/10 rounded-xl bg-[#F6F8F1]/45 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/40 dark:placeholder:text-[#F6F8F1]/35 transition"
              />

              {isOverLimit ? (
                <p className="text-[11px] font-medium text-[#C92121] dark:text-[#EF4444]">
                  Maksimal {MAX_BULK_TASKS} tugas dalam sekali simpan. Kurangi
                  beberapa baris terlebih dahulu.
                </p>
              ) : parsedSummary ? (
                <p className="text-[11px] font-medium text-[#060057]/60 dark:text-[#F6F8F1]/60">
                  Rincian: {parsedSummary}
                </p>
              ) : parsedTasks.length === 1 ? (
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#060057]/60 dark:text-[#F6F8F1]/60">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span>Level:</span>
                    <TaskSeverityBadge
                      severity={parsedTasks[0].severity}
                      compact
                    />
                  </span>
                  <span className="text-[10px]">Kode: [c] [h] [m] [l]</span>
                </div>
              ) : (
                <p className="text-[10px] text-[#060057]/50 dark:text-[#F6F8F1]/50">
                  Kode level: <code className="font-bold">[c]</code> Kritikal
                  (default) • <code className="font-bold">[h]</code> High •{" "}
                  <code className="font-bold">[m]</code> Medium •{" "}
                  <code className="font-bold">[l]</code> Low
                </p>
              )}

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[11px] text-[#060057]/60 dark:text-[#F6F8F1]/60 font-semibold">
                    Status default:
                  </span>
                  <select
                    value={selectedStatus}
                    onChange={(e) =>
                      setSelectedStatus(e.target.value as TaskStatus)
                    }
                    className="text-xs font-semibold py-1.5 px-2.5 border border-[#060057]/12 dark:border-white/10 rounded-lg bg-[#F6F8F1] dark:bg-[#0B0E17] text-[#060057] dark:text-[#F6F8F1]"
                  >
                    <option value="IN_PROGRESS">Dalam Proses</option>
                    <option value="COMPLETED">Selesai</option>
                    <option value="BLOCKED">Terkendala</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={
                    isSubmitting || parsedTasks.length === 0 || isOverLimit
                  }
                  className="h-9 px-4 bg-[#D74D0D] hover:bg-[#b83e08] dark:bg-[#FF6B2B] dark:hover:bg-[#e05517] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
                >
                  {isSubmitting ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>
                        {parsedTasks.length > 1
                          ? `Simpan ${parsedTasks.length} Tugas`
                          : "Simpan"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Unified Task Sheet (Linear / Things 3 style) */}
          <section className="bg-white dark:bg-[#141926] border border-[#060057]/10 dark:border-white/10 rounded-2xl overflow-hidden transition-colors duration-150">
            {/* Compact Progress Header */}
            <div className="px-4 py-3 border-b border-[#060057]/[0.07] dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-[#060057] dark:text-[#F6F8F1]">
                  <span>Daftar Tugas</span>
                  {!isLoading && totalCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px] font-semibold text-[#060057]/55 dark:text-[#F6F8F1]/55">
                      {completedCount}/{totalCount} selesai
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!isLoading && blockedCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C92121] dark:text-[#F87171] tabular-nums">
                      <AlertTriangle className="h-3 w-3" />
                      {blockedCount} terkendala
                    </span>
                  )}
                  {!isLoading && totalCount > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSeveritySort((prev) =>
                          prev === "desc" ? "asc" : "desc"
                        )
                      }
                      aria-label={
                        severitySort === "desc"
                          ? "Urutkan dari severity terendah"
                          : "Urutkan dari severity tertinggi"
                      }
                      title="Ubah urutan tingkat severity"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-[#F6F8F1] dark:bg-[#0B0E17] border border-[#060057]/10 dark:border-white/10 text-[#060057]/70 dark:text-[#F6F8F1]/70 hover:text-[#060057] dark:hover:text-[#F6F8F1] transition-colors"
                    >
                      <ArrowUpDown className="h-3 w-3" />
                      <span>
                        {severitySort === "desc" ? "Kritikal → Low" : "Low → Kritikal"}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {!isLoading && totalCount > 0 && (
                <div
                  className="mt-2 h-1 w-full rounded-full bg-[#060057]/[0.07] dark:bg-white/[0.08] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progres penyelesaian tugas harian"
                >
                  <div
                    className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-300 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            {/* Sheet Body */}
            {isLoading ? (
              <div className="divide-y divide-[#060057]/[0.07] dark:divide-white/[0.07] animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="px-4 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="h-5 w-5 rounded-full bg-[#060057]/10 dark:bg-white/10 shrink-0" />
                      <div className="h-4 w-48 bg-[#060057]/10 dark:bg-white/10 rounded-md" />
                    </div>
                    <div className="h-3 w-12 rounded bg-[#060057]/5 dark:bg-white/5" />
                  </div>
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <div className="px-6 py-10 text-center flex flex-col items-center">
                <ListTodo className="h-7 w-7 text-[#060057]/25 dark:text-[#F6F8F1]/25 mb-2" />
                <p className="text-sm font-bold text-[#060057] dark:text-[#F6F8F1]">
                  Belum Ada Tugas
                </p>
                <p className="text-xs text-[#060057]/55 dark:text-[#F6F8F1]/55 mt-1 max-w-[240px]">
                  Tulis tugas pertama atau paste daftar Markdown Anda di atas.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#060057]/[0.07] dark:divide-white/[0.07]">
                {sortedTasks.map((task) => {
                  const isCompleted = task.status === "COMPLETED";
                  const isBlocked = task.status === "BLOCKED";
                  const { severity, title } = parseTaskSeverity(
                    task.task_description
                  );
                  const sevStyle = getSeverityStyle(severity);

                  return (
                    <li
                      key={task.id}
                      className={`px-4 py-3.5 flex items-start justify-between gap-3 transition-colors ${
                        isCompleted
                          ? "bg-emerald-50/40 dark:bg-emerald-950/20"
                          : sevStyle.rowClassName
                      }`}
                    >
                      {/* Left: Circular Severity Checkbox + Task Title */}
                      <div className="flex items-start gap-2.5 flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => handleToggleComplete(task)}
                          aria-label={
                            isCompleted
                              ? `Tandai "${title}" belum selesai`
                              : `Tandai "${title}" selesai`
                          }
                          title={`Level: ${sevStyle.label}`}
                          className="-ml-1.5 -mt-1 min-h-[32px] min-w-[32px] flex items-center justify-center rounded-full shrink-0 transition-transform active:scale-90"
                        >
                          <span
                            className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                              isCompleted
                                ? "bg-emerald-500 dark:bg-emerald-500 border-emerald-500 text-white"
                                : sevStyle.checkboxClassName
                            }`}
                          >
                            {isCompleted && (
                              <Check className="h-3 w-3 stroke-[3]" />
                            )}
                          </span>
                        </button>

                        <div className="flex flex-col flex-1 min-w-0 gap-1.5">
                          <span
                            className={`text-sm leading-snug break-words ${
                              isCompleted
                                ? "line-through text-[#060057]/40 dark:text-[#F6F8F1]/40 font-normal"
                                : "text-[#060057] dark:text-[#F6F8F1] font-semibold"
                            }`}
                          >
                            {title}
                          </span>

                          {/* Quiet Secondary Action: Single Blocker Toggle */}
                          {!isCompleted && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleBlocked(task)}
                                aria-pressed={isBlocked}
                                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md transition-colors ${
                                  isBlocked
                                    ? "bg-[#C92121]/12 dark:bg-[#EF4444]/20 text-[#C92121] dark:text-[#F87171]"
                                    : "text-[#060057]/45 dark:text-[#F6F8F1]/45 hover:text-[#C92121] dark:hover:text-[#F87171] hover:bg-[#C92121]/5 dark:hover:bg-[#EF4444]/10 -ml-2"
                                }`}
                              >
                                <AlertTriangle className="h-3 w-3" />
                                <span>
                                  {isBlocked
                                    ? "Terkendala"
                                    : "Tandai terkendala"}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Delete Action & 50%-Transparent Severity Label */}
                      <div className="flex flex-col items-end justify-between self-stretch shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label={`Hapus tugas "${title}"`}
                          className="-mr-1.5 -mt-1 p-1.5 min-h-[30px] min-w-[30px] rounded-lg flex items-center justify-center text-[#060057]/35 dark:text-[#F6F8F1]/35 hover:text-[#C92121] dark:hover:text-[#EF4444] hover:bg-[#C92121]/10 dark:hover:bg-[#EF4444]/15 transition-colors shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>

                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider select-none leading-none ${sevStyle.watermarkClassName}`}
                        >
                          {sevStyle.label}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
