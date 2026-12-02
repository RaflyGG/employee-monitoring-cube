import type { TaskSeverity, TaskStatus } from "@/types/database";

export const MAX_BULK_TASKS = 30;
export const DEFAULT_TASK_SEVERITY: TaskSeverity = "CRITICAL";
const MAX_TASK_LENGTH = 500;

const CODE_TO_SEVERITY: Record<string, TaskSeverity> = {
  c: "CRITICAL",
  h: "HIGH",
  m: "MEDIUM",
  l: "LOW",
};

const SEVERITY_TO_CODE: Record<TaskSeverity, string> = {
  CRITICAL: "C",
  HIGH: "H",
  MEDIUM: "M",
  LOW: "L",
};

export interface ParsedTaskItem {
  task_description: string;
  status: TaskStatus;
  severity: TaskSeverity;
}

function cleanInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

/**
 * Extracts [c], [h], [m], [l] tag (start or end of text) and returns clean title + severity.
 */
export function extractSeverityTag(
  text: string,
  fallback: TaskSeverity = DEFAULT_TASK_SEVERITY
): { severity: TaskSeverity; title: string; hasExplicitTag: boolean } {
  const trimmed = text.trim();

  // Leading tag: e.g. "[h] Fix bug" (ignore markdown link like "[h](url)")
  const leadingMatch = trimmed.match(/^\[([chmlCHML])\](?!\()\s*(.*)$/);
  if (leadingMatch) {
    const code = leadingMatch[1].toLowerCase();
    return {
      severity: CODE_TO_SEVERITY[code] ?? fallback,
      title: leadingMatch[2].trim(),
      hasExplicitTag: true,
    };
  }

  // Trailing tag: e.g. "Fix bug [m]"
  const trailingMatch = trimmed.match(/^(.*?)\s*\[([chmlCHML])\]$/);
  if (trailingMatch) {
    const code = trailingMatch[2].toLowerCase();
    return {
      severity: CODE_TO_SEVERITY[code] ?? fallback,
      title: trailingMatch[1].trim(),
      hasExplicitTag: true,
    };
  }

  return {
    severity: fallback,
    title: trimmed,
    hasExplicitTag: false,
  };
}

/**
 * Formats task description with standardized prefix ([C], [H], [M], [L]) for DB storage.
 */
export function formatTaskWithSeverity(
  rawText: string,
  explicitSeverity?: TaskSeverity
): string {
  const { severity, title, hasExplicitTag } = extractSeverityTag(
    rawText,
    explicitSeverity ?? DEFAULT_TASK_SEVERITY
  );
  const finalSeverity = hasExplicitTag
    ? severity
    : explicitSeverity ?? DEFAULT_TASK_SEVERITY;
  const cleanTitle = title.slice(0, MAX_TASK_LENGTH - 4).trim();
  if (!cleanTitle) return "";
  return `[${SEVERITY_TO_CODE[finalSeverity]}] ${cleanTitle}`;
}

/**
 * Reads stored task_description and extracts severity + clean display title.
 * Defaults to CRITICAL when legacy rows have no prefix.
 */
export function parseTaskSeverity(storedDescription: string): {
  severity: TaskSeverity;
  title: string;
} {
  const { severity, title } = extractSeverityTag(
    storedDescription,
    DEFAULT_TASK_SEVERITY
  );
  return {
    severity,
    title: title || storedDescription,
  };
}

/**
 * Parses single-line plain text or multi-line Markdown lists/checklists
 * into structured daily task items with status and severity.
 */
export function parseMarkdownTasks(
  rawInput: string,
  defaultStatus: TaskStatus = "IN_PROGRESS"
): ParsedTaskItem[] {
  if (!rawInput.trim()) return [];

  const contentLines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !line.startsWith("```") &&
        !/^(?:[-*_]\s*){3,}$/.test(line)
    );

  if (contentLines.length === 0) return [];

  const hasNonHeadingLine = contentLines.some(
    (line) => !/^#{1,6}\s+/.test(line)
  );

  const results: ParsedTaskItem[] = [];

  for (const rawLine of contentLines) {
    if (/^#{1,6}\s*/.test(rawLine) && hasNonHeadingLine) {
      continue;
    }

    const line = rawLine
      .replace(/^#{1,6}\s+/, "")
      .replace(/^>\s*/, "")
      .trim();

    if (!line) continue;

    let status: TaskStatus = defaultStatus;
    let rawDescription = line;

    // 1. Match Markdown task checkbox: "- [x] Task", "* [ ] [h] Task", "1. [!] Task"
    const checkboxMatch = line.match(
      /^(?:(?:[-*+•]|\d+[.)])\s+)?\[([ xX!-])\]\s*(.*)$/
    );

    if (checkboxMatch) {
      const marker = checkboxMatch[1].toLowerCase();
      if (marker === "x") {
        status = "COMPLETED";
      } else if (marker === "!" || marker === "-") {
        status = "BLOCKED";
      } else {
        status = "IN_PROGRESS";
      }
      rawDescription = checkboxMatch[2];
    } else {
      // 2. Match standard unordered/ordered bullets: "- Task", "- [h] Task", "1. Task"
      const bulletMatch = line.match(/^(?:[-*+•]|\d+[.)])\s*(.*)$/);
      if (bulletMatch && /^(?:[-*+•]|\d+[.)])(?:\s+|$)/.test(line)) {
        rawDescription = bulletMatch[1];
      }
    }

    // Extract severity ([c], [h], [m], [l]) before or after inline markdown cleanup
    const preExtracted = extractSeverityTag(
      rawDescription,
      DEFAULT_TASK_SEVERITY
    );

    // Support reversed order e.g. "- [h] [x] Task" where checkbox comes after severity tag
    let candidateTitle = preExtracted.title;
    const postCheckboxMatch = candidateTitle.match(/^\[([ xX!-])\]\s*(.*)$/);
    if (!checkboxMatch && postCheckboxMatch) {
      const marker = postCheckboxMatch[1].toLowerCase();
      status =
        marker === "x"
          ? "COMPLETED"
          : marker === "!" || marker === "-"
          ? "BLOCKED"
          : "IN_PROGRESS";
      candidateTitle = postCheckboxMatch[2];
    }

    const cleanedInline = cleanInlineMarkdown(candidateTitle);
    const finalExtracted = preExtracted.hasExplicitTag
      ? { severity: preExtracted.severity, title: cleanedInline }
      : extractSeverityTag(cleanedInline, DEFAULT_TASK_SEVERITY);

    const finalTitle = finalExtracted.title.slice(0, MAX_TASK_LENGTH - 4).trim();
    if (!finalTitle) continue;

    results.push({
      task_description: finalTitle,
      status,
      severity: finalExtracted.severity,
    });
  }

  return results;
}
