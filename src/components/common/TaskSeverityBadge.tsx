import type { TaskSeverity } from "@/types/database";

export interface SeverityStyleConfig {
  label: string;
  badgeClassName: string;
  cardClassName: string;
  completedCardClassName: string;
  watermarkClassName: string;
}

const SEVERITY_STYLE_MAP: Record<TaskSeverity, SeverityStyleConfig> = {
  CRITICAL: {
    label: "Kritikal",
    badgeClassName:
      "bg-[#C92121]/10 dark:bg-[#EF4444]/15 text-[#C92121] dark:text-[#F87171] border-[#C92121]/25 dark:border-[#EF4444]/35",
    cardClassName:
      "border-[#C92121]/20 dark:border-[#EF4444]/25 border-l-4 border-l-[#C92121] dark:border-l-[#EF4444] bg-[#C92121]/[0.03] dark:bg-[#EF4444]/[0.07]",
    completedCardClassName:
      "border-emerald-200 dark:border-emerald-800/60 border-l-4 border-l-[#C92121]/45 dark:border-l-[#EF4444]/45 bg-emerald-50/15 dark:bg-emerald-950/20",
    watermarkClassName: "text-[#C92121]/50 dark:text-[#F87171]/50",
  },
  HIGH: {
    label: "High",
    badgeClassName:
      "bg-[#D74D0D]/10 dark:bg-[#FF6B2B]/15 text-[#D74D0D] dark:text-[#FB923C] border-[#D74D0D]/25 dark:border-[#FF6B2B]/35",
    cardClassName:
      "border-[#D74D0D]/20 dark:border-[#FF6B2B]/25 border-l-4 border-l-[#D74D0D] dark:border-l-[#FF6B2B] bg-[#D74D0D]/[0.03] dark:bg-[#FF6B2B]/[0.07]",
    completedCardClassName:
      "border-emerald-200 dark:border-emerald-800/60 border-l-4 border-l-[#D74D0D]/45 dark:border-l-[#FF6B2B]/45 bg-emerald-50/15 dark:bg-emerald-950/20",
    watermarkClassName: "text-[#D74D0D]/50 dark:text-[#FB923C]/50",
  },
  MEDIUM: {
    label: "Medium",
    badgeClassName:
      "bg-sky-500/10 dark:bg-sky-400/15 text-sky-700 dark:text-sky-300 border-sky-500/25 dark:border-sky-400/30",
    cardClassName:
      "border-sky-500/20 dark:border-sky-400/25 border-l-4 border-l-sky-500 dark:border-l-sky-400 bg-sky-50/50 dark:bg-sky-950/25",
    completedCardClassName:
      "border-emerald-200 dark:border-emerald-800/60 border-l-4 border-l-sky-500/45 dark:border-l-sky-400/45 bg-emerald-50/15 dark:bg-emerald-950/20",
    watermarkClassName: "text-sky-700/50 dark:text-sky-300/50",
  },
  LOW: {
    label: "Low",
    badgeClassName:
      "bg-[#060057]/5 dark:bg-white/10 text-[#060057]/65 dark:text-[#F6F8F1]/65 border-[#060057]/15 dark:border-white/15",
    cardClassName:
      "border-[#060057]/10 dark:border-white/10 border-l-4 border-l-[#060057]/25 dark:border-l-white/25 bg-white dark:bg-[#141926]",
    completedCardClassName:
      "border-emerald-200 dark:border-emerald-800/60 border-l-4 border-l-[#060057]/20 dark:border-l-white/20 bg-emerald-50/15 dark:bg-emerald-950/20",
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
