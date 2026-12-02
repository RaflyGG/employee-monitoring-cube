import type { TaskStatus } from "@/types/database";

export const MAX_BULK_TASKS = 30;
const MAX_TASK_LENGTH = 500;

export interface ParsedTaskItem {
  task_description: string;
  status: TaskStatus;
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
 * Parses single-line plain text or multi-line Markdown lists/checklists
 * into structured daily task items.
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
    if (/^#{1,6}\s*/.test(rawLine)) {
      if (hasNonHeadingLine) continue;
    }

    const line = rawLine
      .replace(/^#{1,6}\s+/, "")
      .replace(/^>\s*/, "")
      .trim();

    if (!line) continue;

    let status: TaskStatus = defaultStatus;
    let rawDescription = line;

    // 1. Match Markdown task list: "- [x] Task", "* [ ] Task", "1. [!] Task", "[x] Task"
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
      // 2. Match standard unordered/ordered bullets: "- Task", "* Task", "1. Task", "2) Task"
      const bulletMatch = line.match(/^(?:[-*+•]|\d+[.)])\s*(.*)$/);
      if (bulletMatch) {
        // Guard against treating something like "-5 derajat" as an empty/weird bullet only if followed by space or empty
        const hasSpaceAfterMarker = /^(?:[-*+•]|\d+[.)])(?:\s+|$)/.test(line);
        if (hasSpaceAfterMarker) {
          rawDescription = bulletMatch[1];
        }
      }
    }

    const cleaned = cleanInlineMarkdown(rawDescription).slice(
      0,
      MAX_TASK_LENGTH
    );
    if (!cleaned) continue;

    results.push({
      task_description: cleaned,
      status,
    });
  }

  return results;
}
