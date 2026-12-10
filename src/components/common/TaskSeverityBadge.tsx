import type { TaskSeverity } from "@/types/database";

export interface SeverityStyleConfig {
  label: string;
  badgeClassName: string;
  checkboxClassName: string;
  dotClassName: string;
  rowClassName: string;
  watermarkClassName: string;
}

const SEVERITY_STYLE_MAP: Record<TaskSeverity, SeverityStyleConfig> = {
  CRITICAL: {
    label: "Kritikal",
    badgeClassName:
      "bg-signal-danger-bg text-signal-danger border-signal-danger-border",
    checkboxClassName:
      "border-signal-danger hover:bg-signal-danger-bg",
    dotClassName: "bg-signal-danger",
    rowClassName:
      "bg-signal-danger-bg/45 hover:bg-signal-danger-bg/75",
    watermarkClassName: "text-signal-danger/70",
  },
  HIGH: {
    label: "High",
    badgeClassName:
      "bg-signal-warn-bg text-signal-warn border-signal-warn-border",
    checkboxClassName:
      "border-signal-warn hover:bg-signal-warn-bg",
    dotClassName: "bg-signal-warn",
    rowClassName:
      "bg-signal-warn-bg/45 hover:bg-signal-warn-bg/75",
    watermarkClassName: "text-signal-warn/75",
  },
  MEDIUM: {
    label: "Medium",
    badgeClassName:
      "bg-signal-info-bg text-signal-info border-signal-info-border",
    checkboxClassName:
      "border-signal-info hover:bg-signal-info-bg",
    dotClassName: "bg-signal-info",
    rowClassName:
      "bg-signal-info-bg/40 hover:bg-signal-info-bg/70",
    watermarkClassName: "text-signal-info/70",
  },
  LOW: {
    label: "Low",
    badgeClassName:
      "bg-surface-subtle text-ink-secondary border-border",
    checkboxClassName:
      "border-ink-muted hover:bg-surface-subtle",
    dotClassName: "bg-ink-muted",
    rowClassName:
      "bg-surface hover:bg-surface-subtle/60",
    watermarkClassName: "text-ink-muted/75",
  },
};

export function getSeverityStyle(severity: TaskSeverity): SeverityStyleConfig {
  return SEVERITY_STYLE_MAP[severity] ?? SEVERITY_STYLE_MAP.CRITICAL;
}

export function TaskSeverityBadge({
  severity,
  compact = false,
}: {
  severity: TaskSeverity;
  compact?: boolean;
}) {
  const config = getSeverityStyle(severity);

  return (
    <span
      className={`inline-flex items-center rounded-md font-semibold uppercase tracking-wider border shrink-0 ${
        compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]"
      } ${config.badgeClassName}`}
    >
      {config.label}
    </span>
  );
}
