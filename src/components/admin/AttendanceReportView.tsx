"use client";

import { Fragment, useState, useTransition } from "react";
import {
  Download,
  Filter,
  Calendar,
  MapPin,
  ExternalLink,
  ListTodo,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
} from "lucide-react";
import {
  getAdminAttendanceReport,
  type AdminAttendanceReportResult,
} from "@/actions/admin";
import {
  AttendanceStatusBadge,
  GeofenceBadge,
  TaskStatusBadge,
} from "@/components/admin/StatusBadges";
import {
  calculateDurationLabel,
  formatDateIndo,
  formatTimeWIB,
} from "@/lib/date";
import { parseTaskSeverity } from "@/lib/markdown-tasks";
import { getSeverityStyle } from "@/components/common/TaskSeverityBadge";

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function AttendanceReportView({
  initialData,
  defaultStartDate,
  defaultEndDate,
}: {
  initialData: AdminAttendanceReportResult;
  defaultStartDate: string;
  defaultEndDate: string;
}) {
  const [data, setData] = useState<AdminAttendanceReportResult>(initialData);
  const [startDate, setStartDate] = useState<string>(defaultStartDate);
  const [endDate, setEndDate] = useState<string>(defaultEndDate);
  const [selectedUserId, setSelectedUserId] = useState<string>("ALL");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("ALL");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();

  const applyFilters = () => {
    startTransition(async () => {
      const next = await getAdminAttendanceReport({
        startDate,
        endDate,
        userId: selectedUserId,
        department: selectedDepartment,
      });
      setData(next);
    });
  };

  const resetFilters = () => {
    setStartDate(defaultStartDate);
    setEndDate(defaultEndDate);
    setSelectedUserId("ALL");
    setSelectedDepartment("ALL");
    startTransition(async () => {
      const next = await getAdminAttendanceReport({
        startDate: defaultStartDate,
        endDate: defaultEndDate,
      });
      setData(next);
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExportCsv = () => {
    const headers = [
      "Tanggal",
      "ID Pegawai",
      "Nama Pegawai",
      "Departemen",
      "Jam Masuk",
      "Jam Keluar",
      "Durasi",
      "Status",
      "Area Geofence",
      "Koordinat Masuk",
      "Catatan",
      "Aktivitas Harian",
    ];

    const lines = [headers.map(escapeCsvCell).join(",")];

    for (const row of data.rows) {
      const tasksText = (row.daily_tasks || [])
        .map((t) => `[${t.status}] ${t.task_description}`)
        .join(" | ");

      const cells = [
        row.date,
        row.profile?.employee_id || "-",
        row.profile?.full_name || "-",
        row.profile?.department || "-",
        formatTimeWIB(row.clock_in),
        formatTimeWIB(row.clock_out),
        calculateDurationLabel(row.clock_in, row.clock_out),
        row.status,
        row.is_out_of_area ? "Luar Area" : "Dalam Area",
        `${row.lat_in},${row.long_in}`,
        row.notes || "-",
        tasksText || "-",
      ];
      lines.push(cells.map(escapeCsvCell).join(","));
    }

    const blob = new Blob([`\uFEFF${lines.join("\n")}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-presensi-cube-${startDate}_sd_${endDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalHours = Math.floor(data.summary.totalMinutes / 60);
  const totalRemMinutes = data.summary.totalMinutes % 60;
  const onTimeRate =
    data.summary.totalRecords > 0
      ? Math.round((data.summary.onTimeCount / data.summary.totalRecords) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Export CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink tracking-[-0.025em]">
            Rekap Presensi &amp; Aktivitas
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Filter riwayat lintas pegawai dan unduh laporan CSV untuk Excel
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={data.rows.length === 0}
          className="h-9 px-4 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-accent-fg text-xs font-semibold flex items-center justify-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV ({data.rows.length})</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border border-border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label
            htmlFor="report-start-date"
            className="block text-[11px] font-semibold text-ink-secondary mb-1"
          >
            Dari Tanggal
          </label>
          <div className="flex items-center bg-canvas border border-border rounded-lg px-3 h-9">
            <Calendar className="h-3.5 w-3.5 text-accent mr-2 shrink-0" aria-hidden="true" />
            <input
              id="report-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full text-xs font-medium text-ink bg-transparent"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="report-end-date"
            className="block text-[11px] font-semibold text-ink-secondary mb-1"
          >
            Sampai Tanggal
          </label>
          <div className="flex items-center bg-canvas border border-border rounded-lg px-3 h-9">
            <Calendar className="h-3.5 w-3.5 text-accent mr-2 shrink-0" aria-hidden="true" />
            <input
              id="report-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full text-xs font-medium text-ink bg-transparent"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="report-employee"
            className="block text-[11px] font-semibold text-ink-secondary mb-1"
          >
            Pegawai
          </label>
          <select
            id="report-employee"
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full bg-canvas border border-border rounded-lg px-3 h-9 text-xs font-medium text-ink focus:border-accent"
          >
            <option value="ALL">Semua Pegawai</option>
            {data.employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.full_name} ({emp.employee_id})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="report-department"
            className="block text-[11px] font-semibold text-ink-secondary mb-1"
          >
            Departemen
          </label>
          <select
            id="report-department"
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="w-full bg-canvas border border-border rounded-lg px-3 h-9 text-xs font-medium text-ink focus:border-accent"
          >
            <option value="ALL">Semua Departemen</option>
            {data.departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={applyFilters}
            disabled={isPending}
            className="flex-1 h-9 px-3 rounded-lg bg-rail text-rail-ink hover:opacity-90 disabled:opacity-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-opacity"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>{isPending ? "Memuat..." : "Terapkan"}</span>
          </button>
          <button
            type="button"
            onClick={resetFilters}
            disabled={isPending}
            className="h-9 px-3 rounded-lg border border-border bg-surface text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface-subtle transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Unified Summary Strip */}
      <div className="bg-surface border border-border rounded-xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border-subtle overflow-hidden">
        <div className="p-4">
          <span className="text-xs text-ink-secondary block">
            Total Kehadiran
          </span>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {data.summary.totalRecords}
          </p>
        </div>
        <div className="p-4">
          <span className="text-xs text-ink-secondary block">
            Tepat Waktu
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="font-mono tabular-nums text-2xl font-semibold text-signal-ok">
              {data.summary.onTimeCount}
            </p>
            <span className="font-mono text-[11px] text-ink-muted">
              {onTimeRate}%
            </span>
          </div>
        </div>
        <div className="p-4">
          <span className="text-xs text-ink-secondary block">
            Terlambat / Luar Area
          </span>
          <p className="font-mono tabular-nums text-2xl font-semibold text-signal-warn mt-1">
            {data.summary.lateCount}
            <span className="text-base text-signal-danger ml-1.5">
              / {data.summary.outOfAreaCount}
            </span>
          </p>
        </div>
        <div className="p-4">
          <span className="text-xs text-ink-secondary block">
            Akumulasi Jam Kerja
          </span>
          <p className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1">
            {totalHours}j {totalRemMinutes}m
          </p>
        </div>
      </div>

      {data.error && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-signal-danger-bg border border-signal-danger-border text-xs font-medium text-signal-danger"
        >
          {data.error}
        </div>
      )}

      {/* Records Ledger Table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {data.rows.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-2">
            <FileSpreadsheet className="h-7 w-7 text-ink-muted" />
            <p className="text-sm font-semibold text-ink">
              Belum ada data presensi pada periode ini
            </p>
            <p className="text-xs text-ink-secondary">
              Perluas rentang tanggal atau pilih filter pegawai lainnya.
            </p>
          </div>
        ) : (
          <>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="attendance-report-table-caption"
              className="hidden lg:block overflow-x-auto"
            >
              <table className="w-full text-left border-collapse">
                <caption id="attendance-report-table-caption" className="sr-only">
                  Tabel rekap presensi dan aktivitas pegawai
                </caption>
                <thead>
                  <tr className="bg-surface-subtle/80 border-b border-border text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th scope="col" className="py-2.5 px-4">Tanggal</th>
                    <th scope="col" className="py-2.5 px-3">Pegawai</th>
                    <th scope="col" className="py-2.5 px-3">Masuk</th>
                    <th scope="col" className="py-2.5 px-3">Keluar</th>
                    <th scope="col" className="py-2.5 px-3">Durasi</th>
                    <th scope="col" className="py-2.5 px-3">Status</th>
                    <th scope="col" className="py-2.5 px-3">Lokasi</th>
                    <th scope="col" className="py-2.5 px-4 text-right">Tugas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle text-xs">
                  {data.rows.map((row) => {
                    const isExpanded = expandedIds.has(row.id);
                    const tasks = row.daily_tasks || [];
                    const mapsUrl = `https://www.google.com/maps?q=${row.lat_in},${row.long_in}`;

                    return (
                      <Fragment key={row.id}>
                        <tr
                          className={`transition-colors ${
                            isExpanded
                              ? "bg-accent-soft/45"
                              : "hover:bg-surface-subtle/50"
                          }`}
                        >
                          <th scope="row" className="py-3 px-4 font-medium text-ink whitespace-nowrap text-left">
                            {formatDateIndo(row.date)}
                          </th>
                          <td className="py-3 px-3">
                            <p className="font-semibold text-ink">
                              {row.profile?.full_name || "Pegawai"}
                            </p>
                            <p className="text-[11px] text-ink-muted">
                              <span className="font-mono">
                                {row.profile?.employee_id || "-"}
                              </span>
                              {row.profile?.department
                                ? ` • ${row.profile.department}`
                                : ""}
                            </p>
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums font-medium text-ink">
                            {formatTimeWIB(row.clock_in)}
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums font-medium text-ink">
                            {formatTimeWIB(row.clock_out)}
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums text-ink-secondary">
                            {calculateDurationLabel(row.clock_in, row.clock_out)}
                          </td>
                          <td className="py-3 px-3">
                            <AttendanceStatusBadge status={row.status} />
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-1.5">
                              <GeofenceBadge isOutOfArea={row.is_out_of_area} />
                              <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Buka lokasi ${row.profile?.full_name || "Pegawai"} tanggal ${row.date} di Google Maps`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border border-border bg-surface text-signal-info hover:bg-signal-info-bg transition-colors"
                              >
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                <span>Peta</span>
                                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                              </a>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => toggleExpand(row.id)}
                              aria-expanded={isExpanded}
                              aria-label={`Lihat ${tasks.length} tugas ${row.profile?.full_name || "Pegawai"} tanggal ${row.date}`}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                                isExpanded
                                  ? "bg-accent text-accent-fg border-accent"
                                  : "bg-surface-subtle border-border text-ink hover:bg-surface-hover"
                              }`}
                            >
                              <ListTodo className="h-3.5 w-3.5" />
                              <span className="font-mono tabular-nums">
                                {tasks.length}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-surface-subtle/40">
                            <td colSpan={8} className="px-4 py-3.5">
                              <div className="flex flex-col gap-2.5">
                                {row.notes && (
                                  <p className="text-xs text-ink-secondary bg-surface px-3 py-2 rounded-lg border border-border">
                                    <span className="font-semibold text-ink">
                                      Catatan:{" "}
                                    </span>
                                    {row.notes}
                                  </p>
                                )}
                                {tasks.length === 0 ? (
                                  <p className="text-xs text-ink-muted">
                                    Tidak ada aktivitas tercatat pada tanggal ini.
                                  </p>
                                ) : (
                                  <ul className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                                    {tasks.map((task) => {
                                      const { severity, title } = parseTaskSeverity(
                                        task.task_description
                                      );
                                      const sevStyle = getSeverityStyle(severity);
                                      return (
                                        <li
                                          key={task.id}
                                          className={`flex items-start justify-between gap-2.5 border border-border rounded-lg px-3 py-2 ${
                                            task.status === "COMPLETED"
                                              ? "bg-signal-ok-bg/40"
                                              : sevStyle.rowClassName
                                          }`}
                                        >
                                          <div className="flex items-start gap-2 min-w-0">
                                            <span
                                              className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                                                task.status === "COMPLETED"
                                                  ? "bg-signal-ok"
                                                  : sevStyle.dotClassName
                                              }`}
                                              aria-hidden="true"
                                            />
                                            <span className="text-xs font-medium text-ink leading-snug">
                                              {title}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <span
                                              className={`text-[9px] font-semibold uppercase tracking-wider ${sevStyle.watermarkClassName}`}
                                            >
                                              {sevStyle.label}
                                            </span>
                                            <TaskStatusBadge status={task.status} />
                                          </div>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked View */}
            <div className="lg:hidden divide-y divide-border-subtle">
              {data.rows.map((row) => {
                const isExpanded = expandedIds.has(row.id);
                const tasks = row.daily_tasks || [];
                const mapsUrl = `https://www.google.com/maps?q=${row.lat_in},${row.long_in}`;

                return (
                  <div key={row.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-accent">
                          {formatDateIndo(row.date)}
                        </p>
                        <p className="text-sm font-semibold text-ink truncate">
                          {row.profile?.full_name || "Pegawai"}
                        </p>
                        <p className="text-xs text-ink-muted">
                          <span className="font-mono">
                            {row.profile?.employee_id || "-"}
                          </span>
                          {row.profile?.department
                            ? ` • ${row.profile.department}`
                            : ""}
                        </p>
                      </div>
                      <AttendanceStatusBadge status={row.status} />
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-2.5 bg-surface-subtle rounded-lg text-xs">
                      <div>
                        <span className="block text-[10px] text-ink-muted">
                          Masuk
                        </span>
                        <span className="font-mono tabular-nums font-medium text-ink">
                          {formatTimeWIB(row.clock_in)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-ink-muted">
                          Keluar
                        </span>
                        <span className="font-mono tabular-nums font-medium text-ink">
                          {formatTimeWIB(row.clock_out)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-ink-muted">
                          Durasi
                        </span>
                        <span className="font-mono tabular-nums font-medium text-ink-secondary">
                          {calculateDurationLabel(row.clock_in, row.clock_out)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <GeofenceBadge isOutOfArea={row.is_out_of_area} />
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border border-border bg-surface text-signal-info"
                        >
                          <MapPin className="h-3 w-3" />
                          <span>Peta</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleExpand(row.id)}
                        aria-expanded={isExpanded}
                        aria-label={`Lihat ${tasks.length} tugas ${row.profile?.full_name || "Pegawai"} tanggal ${row.date}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-surface-subtle border border-border text-ink"
                      >
                        <ListTodo className="h-3.5 w-3.5 text-accent" />
                        <span>{tasks.length} Tugas</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="pt-2 border-t border-border-subtle flex flex-col gap-2">
                        {row.notes && (
                          <p className="text-xs text-ink-secondary bg-surface-subtle px-3 py-2 rounded-lg">
                            <span className="font-semibold text-ink">
                              Catatan:{" "}
                            </span>
                            {row.notes}
                          </p>
                        )}
                        {tasks.length === 0 ? (
                          <p className="text-xs text-ink-muted">
                            Tidak ada aktivitas tercatat pada tanggal ini.
                          </p>
                        ) : (
                          <ul className="flex flex-col gap-1.5">
                            {tasks.map((task) => {
                              const { severity, title } = parseTaskSeverity(
                                task.task_description
                              );
                              const sevStyle = getSeverityStyle(severity);
                              return (
                                <li
                                  key={task.id}
                                  className="flex items-start justify-between gap-2 border border-border rounded-lg px-3 py-2 bg-surface-subtle/50"
                                >
                                  <span className="text-xs font-medium text-ink">
                                    {title}
                                  </span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span
                                      className={`text-[9px] font-semibold uppercase ${sevStyle.watermarkClassName}`}
                                    >
                                      {sevStyle.label}
                                    </span>
                                    <TaskStatusBadge status={task.status} />
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
