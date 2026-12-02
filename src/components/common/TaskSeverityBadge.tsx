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
      "bg-[#C92121]/10 dark:bg-[#EF4444]/15 text-[#C92121] dark:text-[#F87171] border-[#C92121]/25 dark:border-[#EF4444]/35",
    checkboxClassName:
      "border-[#C92121] dark:border-[#EF4444] hover:bg-[#C92121]/10 dark:hover:bg-[#EF4444]/15",
    dotClassName: "bg-[#C92121] dark:bg-[#EF4444]",
    rowClassName:
      "bg-red-50/80 hover:bg-red-50 dark:bg-red-950/35 dark:hover:bg-red-950/45",
    watermarkClassName: "text-[#C92121]/50 dark:text-[#F87171]/50",
  },
  HIGH: {
    label: "High",
    badgeClassName:
      "bg-[#D74D0D]/10 dark:bg-[#FF6B2B]/15 text-[#D74D0D] dark:text-[#FB923C] border-[#D74D0D]/25 dark:border-[#FF6B2B]/35",
    checkboxClassName:
      "border-[#D74D0D] dark:border-[#FF6B2B] hover:bg-[#D74D0D]/10 dark:hover:bg-[#FF6B2B]/15",
    dotClassName: "bg-[#D74D0D] dark:bg-[#FF6B2B]",
    rowClassName:
      "bg-orange-50/80 hover:bg-orange-50 dark:bg-orange-950/30 dark:hover:bg-orange-950/40",
    watermarkClassName: "text-[#D74D0D]/50 dark:text-[#FB923C]/50",
  },
  MEDIUM: {
    label: "Medium",
    badgeClassName:
      "bg-sky-500/10 dark:bg-sky-400/15 text-sky-700 dark:text-sky-300 border-sky-500/25 dark:border-sky-400/30",
    checkboxClassName:
      "border-sky-500 dark:border-sky-400 hover:bg-sky-500/10 dark:hover:bg-sky-400/15",
    dotClassName: "bg-sky-500 dark:bg-sky-400",
    rowClassName:
      "bg-sky-50/80 hover:bg-sky-50 dark:bg-sky-950/30 dark:hover:bg-sky-950/40",
    watermarkClassName: "text-sky-700/50 dark:text-sky-300/50",
  },
  LOW: {
    label: "Low",
    badgeClassName:
      "bg-[#060057]/5 dark:bg-white/10 text-[#060057]/65 dark:text-[#F6F8F1]/65 border-[#060057]/15 dark:border-white/15",
    checkboxClassName:
      "border-[#060057]/35 dark:border-white/35 hover:bg-[#060057]/5 dark:hover:bg-white/10",
    dotClassName: "bg-[#060057]/35 dark:bg-white/35",
    rowClassName:
      "bg-white hover:bg-[#F6F8F1]/60 dark:bg-[#141926] dark:hover:bg-white/[0.03]",
    watermarkClassName: "text-[#060057]/50 dark:text-[#F6F8F1]/50",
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
      className={`inline-flex items-center rounded font-extrabold uppercase tracking-wider border shrink-0 ${
        compact ? "px-1.5 py-0.5 text-[9px]" : "px-1.5 py-0.5 text-[10px]"
      } ${config.badgeClassName}`}
    >
      {config.label}
    </span>
  );
}
