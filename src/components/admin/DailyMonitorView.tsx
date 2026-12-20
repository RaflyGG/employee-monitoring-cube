"use client";

import { Fragment, useState, useTransition } from "react";
import {
  Users,
  Search,
  RefreshCw,
  MapPin,
  ChevronDown,
  ChevronUp,
  ListTodo,
  ExternalLink,
  Calendar,
} from "lucide-react";
import {
  getAdminDailyOverview,
  type AdminDailyOverviewResult,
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

type FilterKey = "ALL" | "PRESENT" | "ONTIME" | "LATE" | "OUT_OF_AREA" | "ABSENT";

export function DailyMonitorView({
  initialData,
}: {
  initialData: AdminDailyOverviewResult;
}) {
  const [data, setData] = useState<AdminDailyOverviewResult>(initialData);
  const [selectedDate, setSelectedDate] = useState<string>(initialData.date);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("ALL");
  const [expandedUserIds, setExpandedUserIds] = useState<Set<string>>(
    new Set()
  );
  const [isPending, startTransition] = useTransition();

  const reloadForDate = (targetDate: string) => {
    startTransition(async () => {
      const fresh = await getAdminDailyOverview(targetDate);
      setData(fresh);
    });
  };

  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
    reloadForDate(newDate);
  };

  const toggleExpand = (userId: string) => {
    setExpandedUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const onTimeCount = data.rows.filter(
    (r) => r.attendance?.status === "ONTIME"
  ).length;

  const filterOptions: { key: FilterKey; label: string; count: number }[] = [
    { key: "ALL", label: "Semua", count: data.rows.length },
    { key: "PRESENT", label: "Sudah Absen", count: data.summary.presentCount },
    { key: "ONTIME", label: "Tepat Waktu", count: onTimeCount },
    { key: "LATE", label: "Terlambat", count: data.summary.lateCount },
    { key: "OUT_OF_AREA", label: "Luar Area", count: data.summary.outOfAreaCount },
    { key: "ABSENT", label: "Belum Absen", count: data.summary.absentCount },
  ];

  const query = searchQuery.trim().toLowerCase();
  const filteredRows = data.rows.filter((row) => {
    const matchesQuery =
      !query ||
      row.profile.full_name.toLowerCase().includes(query) ||
      row.profile.employee_id.toLowerCase().includes(query) ||
      (row.profile.department || "").toLowerCase().includes(query);

    if (!matchesQuery) return false;

    switch (activeFilter) {
      case "PRESENT":
        return Boolean(row.attendance);
      case "ONTIME":
        return row.attendance?.status === "ONTIME";
      case "LATE":
        return row.attendance?.status === "LATE";
      case "OUT_OF_AREA":
        return Boolean(row.attendance?.is_out_of_area);
      case "ABSENT":
        return !row.attendance;
      default:
        return true;
    }
  });

  const totalActive = Math.max(1, data.summary.totalActiveEmployees);
  const onTimePct = Math.round((onTimeCount / totalActive) * 100);
  const latePct = Math.round((data.summary.lateCount / totalActive) * 100);
  const absentPct = Math.max(0, 100 - onTimePct - latePct);

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink tracking-[-0.025em]">
            Monitoring Kehadiran Harian
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            {formatDateIndo(data.date)}
            {data.office
              ? ` • ${data.office.name} (Radius ${data.office.radius_meters}m)`
              : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-surface border border-border rounded-lg px-3 h-9">
            <label htmlFor="daily-monitor-date" className="sr-only">
              Pilih tanggal monitoring
            </label>
            <Calendar className="h-3.5 w-3.5 text-accent mr-2 shrink-0" aria-hidden="true" />
            <input
              id="daily-monitor-date"
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="text-xs font-medium text-ink bg-transparent"
            />
          </div>
          <button
            type="button"
            onClick={() => reloadForDate(selectedDate)}
            disabled={isPending}
            aria-label="Refresh Data"
            className="h-9 px-3 rounded-lg bg-surface border border-border text-xs font-semibold text-ink hover:bg-surface-subtle disabled:opacity-50 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                isPending ? "animate-spin text-accent" : "text-ink-secondary"
              }`}
            />
            <span className="hidden sm:inline">Segarkan</span>
          </button>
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

      {/* Unified Presence Ledger Strip + Signature Proportional Bar */}
      <section className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-border-subtle">
          <div className="p-4">
            <span className="text-xs text-ink-secondary block">
              Pegawai Aktif
            </span>
            <span className="font-mono tabular-nums text-2xl font-semibold text-ink mt-1 block">
              {data.summary.totalActiveEmployees}
            </span>
          </div>
          <div className="p-4">
            <span className="text-xs text-ink-secondary block">
              Sudah Absen
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-mono tabular-nums text-2xl font-semibold text-signal-ok">
                {data.summary.presentCount}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-ink-muted">
                {Math.round((data.summary.presentCount / totalActive) * 100)}%
              </span>
            </div>
          </div>
          <div className="p-4">
            <span className="text-xs text-ink-secondary block">
              Terlambat
            </span>
            <span className="font-mono tabular-nums text-2xl font-semibold text-signal-warn mt-1 block">
              {data.summary.lateCount}
            </span>
          </div>
          <div className="p-4">
            <span className="text-xs text-ink-secondary block">
              Luar Area
            </span>
            <span className="font-mono tabular-nums text-2xl font-semibold text-signal-danger mt-1 block">
              {data.summary.outOfAreaCount}
            </span>
          </div>
          <div className="p-4 col-span-2 sm:col-span-1">
            <span className="text-xs text-ink-secondary block">
              Belum Absen
            </span>
            <span className="font-mono tabular-nums text-2xl font-semibold text-ink-secondary mt-1 block">
              {data.summary.absentCount}
            </span>
          </div>
        </div>

        {/* Signature Presence Ratio Bar */}
        <div className="px-4 py-3 bg-surface-subtle/60 border-t border-border-subtle flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
          <div
            className="flex-1 h-2 rounded-full bg-border overflow-hidden flex"
            role="img"
            aria-label={`Proporsi kehadiran: ${onTimeCount} tepat waktu, ${data.summary.lateCount} terlambat, ${data.summary.absentCount} belum absen`}
          >
            {onTimePct > 0 && (
              <div
                className="h-full bg-signal-ok transition-all duration-300"
                style={{ width: `${onTimePct}%` }}
              />
            )}
            {latePct > 0 && (
              <div
                className="h-full bg-signal-warn transition-all duration-300"
                style={{ width: `${latePct}%` }}
              />
            )}
            {absentPct > 0 && (
              <div
                className="h-full bg-ink-muted/25 transition-all duration-300"
                style={{ width: `${absentPct}%` }}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-ink-secondary shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-signal-ok" />
              Tepat Waktu ({onTimeCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-signal-warn" />
              Terlambat ({data.summary.lateCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-ink-muted/40" />
              Belum ({data.summary.absentCount})
            </span>
          </div>
        </div>
      </section>

      {/* Toolbar: Search + Quick Filter Chips with Live Counts */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative w-full lg:max-w-xs">
          <label htmlFor="daily-monitor-search" className="sr-only">
            Cari pegawai
          </label>
          <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="daily-monitor-search"
            type="search"
            enterKeyHint="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, ID, atau divisi..."
            className="w-full pl-9 pr-3 h-9 text-xs bg-surface border border-border rounded-lg text-ink placeholder:text-ink-muted focus:border-accent transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {filterOptions.map((opt) => {
            const active = activeFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setActiveFilter(opt.key)}
                className={`h-8 px-2.5 rounded-lg text-xs font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors border ${
                  active
                    ? "bg-accent text-accent-fg border-accent"
                    : "bg-surface text-ink-secondary border-border hover:text-ink hover:bg-surface-subtle"
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded ${
                    active
                      ? "bg-white/20 text-accent-fg"
                      : "bg-surface-subtle text-ink-muted"
                  }`}
                >
                  {opt.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Operational Data Table (Desktop) + Stacked Rows (Mobile) */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {filteredRows.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-2">
            <Users className="h-7 w-7 text-ink-muted" />
            <p className="text-sm font-semibold text-ink">
              Tidak ada data yang cocok
            </p>
            <p className="text-xs text-ink-secondary">
              Ubah kata kunci pencarian atau pilih filter status lainnya.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Dense Ledger Table */}
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="daily-monitor-table-caption"
              className="hidden lg:block overflow-x-auto"
            >
              <table className="w-full text-left border-collapse">
                <caption id="daily-monitor-table-caption" className="sr-only">
                  Tabel kehadiran harian pegawai
                </caption>
                <thead>
                  <tr className="bg-surface-subtle/80 border-b border-border text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th scope="col" className="py-2.5 px-4">Pegawai</th>
                    <th scope="col" className="py-2.5 px-3">Divisi</th>
                    <th scope="col" className="py-2.5 px-3">Masuk</th>
                    <th scope="col" className="py-2.5 px-3">Keluar</th>
                    <th scope="col" className="py-2.5 px-3">Durasi</th>
                    <th scope="col" className="py-2.5 px-3">Status</th>
                    <th scope="col" className="py-2.5 px-3">Lokasi</th>
                    <th scope="col" className="py-2.5 px-4 text-right">Tugas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle text-xs">
                  {filteredRows.map(({ profile, attendance, tasks }) => {
                    const isExpanded = expandedUserIds.has(profile.id);
                    const mapsUrl =
                      attendance?.lat_in != null && attendance?.long_in != null
                        ? `https://www.google.com/maps?q=${attendance.lat_in},${attendance.long_in}`
                        : null;

                    return (
                      <Fragment key={profile.id}>
                        <tr
                          className={`transition-colors ${
                            isExpanded
                              ? "bg-accent-soft/45"
                              : "hover:bg-surface-subtle/50"
                          }`}
                        >
                          <th scope="row" className="py-3 px-4 text-left font-normal">
                            <p className="font-semibold text-ink text-[13px]">
                              {profile.full_name}
                            </p>
                            <p className="font-mono text-[11px] text-ink-muted mt-0.5">
                              {profile.employee_id}
                            </p>
                          </th>
                          <td className="py-3 px-3 text-ink-secondary">
                            {profile.department || "—"}
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums font-medium text-ink">
                            {formatTimeWIB(attendance?.clock_in)}
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums font-medium text-ink">
                            {formatTimeWIB(attendance?.clock_out)}
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums text-ink-secondary">
                            {calculateDurationLabel(
                              attendance?.clock_in,
                              attendance?.clock_out
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <AttendanceStatusBadge status={attendance?.status} />
                          </td>
                          <td className="py-3 px-3">
                            {attendance ? (
                              <div className="flex items-center gap-1.5">
                                <GeofenceBadge
                                  isOutOfArea={attendance.is_out_of_area}
                                />
                                {mapsUrl && (
                                  <a
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`Buka lokasi ${profile.full_name} di Google Maps`}
                                    title="Buka koordinat di Google Maps"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border border-border bg-surface text-signal-info hover:bg-signal-info-bg transition-colors"
                                  >
                                    <MapPin className="h-3 w-3" aria-hidden="true" />
                                    <span>Peta</span>
                                    <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            ) : (
                              <span className="text-ink-muted">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {attendance ? (
                              <button
                                type="button"
                                onClick={() => toggleExpand(profile.id)}
                                aria-expanded={isExpanded}
                                aria-label={`Lihat ${tasks.length} tugas ${profile.full_name}`}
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
                            ) : (
                              <span className="text-ink-muted">—</span>
                            )}
                          </td>
                        </tr>

                        {isExpanded && attendance && (
                          <tr className="bg-surface-subtle/40">
                            <td colSpan={8} className="px-4 py-3.5">
                              <div className="flex flex-col gap-2.5">
                                {attendance.notes && (
                                  <p className="text-xs text-ink-secondary bg-surface px-3 py-2 rounded-lg border border-border">
                                    <span className="font-semibold text-ink">
                                      Catatan:{" "}
                                    </span>
                                    {attendance.notes}
                                  </p>
                                )}
                                {tasks.length === 0 ? (
                                  <p className="text-xs text-ink-muted">
                                    Pegawai ini belum mencatat aktivitas harian pada tanggal ini.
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
                                          className={`flex items-start justify-between gap-2.5 border border-border rounded-lg px-3 py-2 transition-colors ${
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
                                              className={`text-[9px] font-semibold uppercase tracking-wider select-none ${sevStyle.watermarkClassName}`}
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

            {/* Mobile Stacked Rows */}
            <div className="lg:hidden divide-y divide-border-subtle">
              {filteredRows.map(({ profile, attendance, tasks }) => {
                const isExpanded = expandedUserIds.has(profile.id);
                const mapsUrl =
                  attendance?.lat_in != null && attendance?.long_in != null
                    ? `https://www.google.com/maps?q=${attendance.lat_in},${attendance.long_in}`
                    : null;

                return (
                  <div key={profile.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">
                          {profile.full_name}
                        </p>
                        <p className="text-xs text-ink-secondary">
                          <span className="font-mono text-ink-muted">
                            {profile.employee_id}
                          </span>
                          {profile.department ? ` • ${profile.department}` : ""}
                        </p>
                      </div>
                      <AttendanceStatusBadge status={attendance?.status} />
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-2.5 bg-surface-subtle rounded-lg text-xs">
                      <div>
                        <span className="block text-[10px] text-ink-muted">
                          Masuk
                        </span>
                        <span className="font-mono tabular-nums font-medium text-ink">
                          {formatTimeWIB(attendance?.clock_in)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-ink-muted">
                          Keluar
                        </span>
                        <span className="font-mono tabular-nums font-medium text-ink">
                          {formatTimeWIB(attendance?.clock_out)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-ink-muted">
                          Durasi
                        </span>
                        <span className="font-mono tabular-nums font-medium text-ink-secondary">
                          {calculateDurationLabel(
                            attendance?.clock_in,
                            attendance?.clock_out
                          )}
                        </span>
                      </div>
                    </div>

                    {attendance && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <GeofenceBadge isOutOfArea={attendance.is_out_of_area} />
                          {mapsUrl && (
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
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleExpand(profile.id)}
                          aria-expanded={isExpanded}
                          aria-label={`Lihat ${tasks.length} tugas ${profile.full_name}`}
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
                    )}

                    {isExpanded && attendance && (
                      <div className="pt-2 border-t border-border-subtle flex flex-col gap-2">
                        {attendance.notes && (
                          <p className="text-xs text-ink-secondary bg-surface-subtle px-3 py-2 rounded-lg">
                            <span className="font-semibold text-ink">
                              Catatan:{" "}
                            </span>
                            {attendance.notes}
                          </p>
                        )}
                        {tasks.length === 0 ? (
                          <p className="text-xs text-ink-muted">
                            Belum ada aktivitas tercatat.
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
