import type {
  AttendanceStatus,
  TaskStatus,
  UserRole,
} from "@/types/database";

const ATTENDANCE_BADGE_MAP: Record<
  AttendanceStatus,
  { label: string; dot: string; className: string }
> = {
  ONTIME: {
    label: "Tepat Waktu",
    dot: "bg-signal-ok",
    className:
      "bg-signal-ok-bg text-signal-ok border-signal-ok-border",
  },
  LATE: {
    label: "Terlambat",
    dot: "bg-signal-warn",
    className:
      "bg-signal-warn-bg text-signal-warn border-signal-warn-border",
  },
  ABSENT: {
    label: "Tidak Hadir",
    dot: "bg-signal-danger",
    className:
      "bg-signal-danger-bg text-signal-danger border-signal-danger-border",
  },
  LEAVE: {
    label: "Izin / Cuti",
    dot: "bg-signal-info",
    className:
      "bg-signal-info-bg text-signal-info border-signal-info-border",
  },
};

const TASK_BADGE_MAP: Record<
  TaskStatus,
  { label: string; className: string }
> = {
  COMPLETED: {
    label: "Selesai",
    className:
      "bg-signal-ok-bg text-signal-ok border-signal-ok-border",
  },
  IN_PROGRESS: {
    label: "Progres",
    className:
      "bg-signal-warn-bg text-signal-warn border-signal-warn-border",
  },
  BLOCKED: {
    label: "Kendala",
    className:
      "bg-signal-danger-bg text-signal-danger border-signal-danger-border",
  },
};

const ROLE_BADGE_MAP: Record<UserRole, { label: string; className: string }> = {
  HR_ADMIN: {
    label: "HR Admin",
    className:
      "bg-accent text-accent-fg border-accent",
  },
  SUPERVISOR: {
    label: "Supervisor",
    className:
      "bg-signal-info-bg text-signal-info border-signal-info-border",
  },
  EMPLOYEE: {
    label: "Pegawai",
    className:
      "bg-surface-subtle text-ink-secondary border-border",
  },
};

export function AttendanceStatusBadge({
  status,
}: {
  status?: AttendanceStatus | null;
}) {
  if (!status) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold border bg-surface-subtle text-ink-muted border-border whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-ink-muted/60" />
        Belum Absen
      </span>
    );
  }
  const badge = ATTENDANCE_BADGE_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${badge.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
      {badge.label}
    </span>
  );
}

export function GeofenceBadge({ isOutOfArea }: { isOutOfArea: boolean }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${
        isOutOfArea
          ? "bg-signal-danger-bg text-signal-danger border-signal-danger-border"
          : "bg-signal-ok-bg text-signal-ok border-signal-ok-border"
      }`}
    >
      {isOutOfArea ? "Luar Area" : "Dalam Area"}
    </span>
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const badge = TASK_BADGE_MAP[status];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border shrink-0 whitespace-nowrap ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const badge = ROLE_BADGE_MAP[role];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}
