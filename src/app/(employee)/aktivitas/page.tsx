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

  const sortedTasks = useMemo(() => {
    const dir = severitySort === "desc" ? 1 : -1;
    return tasks.toSorted((a, b) => {
      const statusDiff =
        Number(a.status === "COMPLETED") - Number(b.status === "COMPLETED");
      if (statusDiff !== 0) return statusDiff;

      const sevA = SEVERITY_RANK[parseTaskSeverity(a.task_description).severity];
      const sevB = SEVERITY_RANK[parseTaskSeverity(b.task_description).severity];
      return (sevA - sevB) * dir;
    });
  }, [tasks, severitySort]);

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === "COMPLETED").length;
  const blockedCount = tasks.filter((t) => t.status === "BLOCKED").length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header & Refresh */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-ink tracking-[-0.02em]">
            Aktivitas Hari Ini
          </h1>
          <p className="text-xs text-ink-secondary">
            Catat dan laporkan progres tugas harian Anda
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

      {actionError && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-signal-danger-bg border border-signal-danger-border flex items-start gap-2 text-signal-danger text-xs font-medium"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="leading-relaxed">{actionError}</span>
        </div>
      )}

      {!isLoading && !hasClockedInToday && (
        <div className="bg-surface border border-border rounded-xl p-6 text-center flex flex-col items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-signal-warn-bg border border-signal-warn-border flex items-center justify-center text-signal-warn">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">
              Belum Clock-In Hari Ini
            </h2>
            <p className="text-xs text-ink-secondary mt-1 max-w-[260px] leading-relaxed">
              Lakukan Clock-In terlebih dahulu di tab Absen agar tugas harian
              dapat tercatat ke sesi kehadiran Anda.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 h-9 px-4 bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold rounded-lg transition-colors"
          >
            <span>Ke Halaman Absen</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {(!isLoading && hasClockedInToday) || isLoading ? (
        <>
          {/* New Task Composer */}
          <section className="bg-surface border border-border rounded-xl p-4">
            <form onSubmit={handleCreateTask} className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="new-task-desc"
                  className="text-xs font-semibold text-ink"
                >
                  Tambah Pekerjaan
                </label>

                {isOverLimit ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-signal-danger-bg text-signal-danger border border-signal-danger-border">
                    {parsedTasks.length}/{MAX_BULK_TASKS} tugas (maks{" "}
                    {MAX_BULK_TASKS})
                  </span>
                ) : parsedTasks.length > 1 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-accent-soft text-accent border border-accent-border">
                    {parsedTasks.length} tugas terdeteksi
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                    <FileText className="h-3 w-3" />
                    Bisa paste list .md
                  </span>
                )}
              </div>

              <textarea
                id="new-task-desc"
                rows={2}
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
                className="w-full field-sizing-content min-h-[4.5rem] max-h-[14rem] resize-y text-sm p-3 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
              />

              {isOverLimit ? (
                <p className="text-[11px] text-signal-danger">
                  Maksimal {MAX_BULK_TASKS} tugas dalam sekali simpan. Kurangi
                  beberapa baris terlebih dahulu.
                </p>
              ) : parsedSummary ? (
                <p className="text-[11px] text-ink-secondary">
                  Rincian: {parsedSummary}
                </p>
              ) : parsedTasks.length === 1 ? (
                <div className="flex items-center justify-between gap-2 text-[11px] text-ink-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <span>Level:</span>
                    <TaskSeverityBadge
                      severity={parsedTasks[0].severity}
                      compact
                    />
                  </span>
                  <span className="text-[10px] text-ink-muted font-mono">
                    [c] [h] [m] [l]
                  </span>
                </div>
              ) : (
                <p className="text-[11px] text-ink-muted">
                  Kode level: <code className="font-mono text-ink-secondary">[c]</code> Kritikal
                  (default) &bull; <code className="font-mono text-ink-secondary">[h]</code> High &bull;{" "}
                  <code className="font-mono text-ink-secondary">[m]</code> Medium &bull;{" "}
                  <code className="font-mono text-ink-secondary">[l]</code> Low
                </p>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5 text-xs">
                  <label
                    htmlFor="new-task-status"
                    className="text-[11px] text-ink-secondary font-medium"
                  >
                    Status:
                  </label>
                  <select
                    id="new-task-status"
                    value={selectedStatus}
                    onChange={(e) =>
                      setSelectedStatus(e.target.value as TaskStatus)
                    }
                    className="text-xs font-medium h-8 px-2 border border-border rounded-lg bg-canvas text-ink focus:border-accent"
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
                  className="h-9 px-3.5 bg-accent hover:bg-accent-hover active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-accent-fg text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                >
                  {isSubmitting ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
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

          {/* Task Ledger Sheet */}
          <section className="bg-surface border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border-subtle">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-ink">
                  <span>Daftar Tugas</span>
                  {!isLoading && totalCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px] font-medium text-ink-secondary">
                      {completedCount}/{totalCount} selesai
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!isLoading && blockedCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-signal-danger tabular-nums">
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
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-surface-subtle border border-border text-ink-secondary hover:text-ink transition-colors"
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
                  className="mt-2.5 h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden"
                  role="progressbar"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progres penyelesaian tugas harian"
                >
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-300 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="divide-y divide-border-subtle animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="px-4 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="h-5 w-5 rounded-full bg-surface-subtle shrink-0" />
                      <div className="h-4 w-48 bg-surface-subtle rounded" />
                    </div>
                    <div className="h-3 w-12 rounded bg-surface-subtle" />
                  </div>
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <div className="px-6 py-10 text-center flex flex-col items-center">
                <ListTodo className="h-7 w-7 text-ink-muted mb-2" />
                <p className="text-sm font-semibold text-ink">
                  Belum Ada Tugas
                </p>
                <p className="text-xs text-ink-secondary mt-1 max-w-[240px]">
                  Tulis tugas pertama atau paste daftar Markdown Anda di atas.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border-subtle">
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
                          ? "bg-signal-ok-bg/35"
                          : sevStyle.rowClassName
                      }`}
                    >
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
                                ? "bg-signal-ok border-signal-ok text-white"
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
                                ? "line-through text-ink-muted font-normal"
                                : "text-ink font-medium"
                            }`}
                          >
                            {title}
                          </span>

                          {!isCompleted && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleBlocked(task)}
                                aria-pressed={isBlocked}
                                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md transition-colors ${
                                  isBlocked
                                    ? "bg-signal-danger-bg text-signal-danger border border-signal-danger-border"
                                    : "text-ink-muted hover:text-signal-danger hover:bg-signal-danger-bg/60 -ml-2"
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

                      <div className="flex flex-col items-end justify-between self-stretch shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label={`Hapus tugas "${title}"`}
                          className="-mr-1.5 -mt-1 p-1.5 min-h-[28px] min-w-[28px] rounded-md flex items-center justify-center text-ink-muted hover:text-signal-danger hover:bg-signal-danger-bg transition-colors shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>

                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider select-none leading-none ${sevStyle.watermarkClassName}`}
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
