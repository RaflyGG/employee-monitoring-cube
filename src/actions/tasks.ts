"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { getJakartaTodayDate } from "@/lib/date";
import {
  DEFAULT_TASK_SEVERITY,
  formatTaskWithSeverity,
  MAX_BULK_TASKS,
  type ParsedTaskItem,
} from "@/lib/markdown-tasks";
import type { DailyTask, TaskSeverity, TaskStatus } from "@/types/database";

const VALID_STATUSES = new Set<TaskStatus>([
  "IN_PROGRESS",
  "COMPLETED",
  "BLOCKED",
]);

const VALID_SEVERITIES = new Set<TaskSeverity>([
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
]);

export interface TasksResult {
  tasks: DailyTask[];
  hasClockedInToday: boolean;
  attendanceId: string | null;
  error?: string | null;
}

/**
 * Fetch daily tasks linked to today's attendance
 */
export async function getTodayTasks(): Promise<TasksResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      tasks: [],
      hasClockedInToday: false,
      attendanceId: null,
      error: "Sesi telah berakhir.",
    };
  }

  const todayStr = getJakartaTodayDate();

  // 1. Get today's attendance
  const { data: attendance } = await supabase
    .from("attendances")
    .select("id")
    .eq("user_id", user.id)
    .eq("date", todayStr)
    .maybeSingle();

  if (!attendance) {
    return {
      tasks: [],
      hasClockedInToday: false,
      attendanceId: null,
    };
  }

  // 2. Fetch tasks for this attendance
  const { data: tasks, error: tasksError } = await supabase
    .from("daily_tasks")
    .select("*")
    .eq("attendance_id", attendance.id);

  if (tasksError) {
    console.error("Gagal mengambil daftar tugas:", tasksError);
    return {
      tasks: [],
      hasClockedInToday: true,
      attendanceId: attendance.id,
      error: tasksError.message,
    };
  }

  return {
    tasks: (tasks as DailyTask[]) || [],
    hasClockedInToday: true,
    attendanceId: attendance.id,
  };
}

/**
 * Action: Create one or multiple daily tasks in a single batch insert
 */
export async function createBulkTasksAction(payload: {
  items: ParsedTaskItem[];
}): Promise<{ success?: boolean; error?: string | null; tasks?: DailyTask[] }> {
  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return { error: "Deskripsi tugas tidak boleh kosong." };
  }

  if (payload.items.length > MAX_BULK_TASKS) {
    return {
      error: `Maksimal ${MAX_BULK_TASKS} tugas dalam sekali simpan.`,
    };
  }

  const sanitized = payload.items
    .map((item) => {
      const validSeverity =
        item.severity && VALID_SEVERITIES.has(item.severity)
          ? item.severity
          : undefined;
      return {
        task_description: formatTaskWithSeverity(
          item.task_description || "",
          validSeverity
        ),
        status: VALID_STATUSES.has(item.status) ? item.status : "IN_PROGRESS",
      };
    })
    .filter((item) => item.task_description.length > 0);

  if (sanitized.length === 0) {
    return { error: "Deskripsi tugas tidak boleh kosong." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sesi telah berakhir. Silakan login kembali." };
  }

  const todayStr = getJakartaTodayDate();

  // Verify today's attendance exists
  const { data: attendance } = await supabase
    .from("attendances")
    .select("id")
    .eq("user_id", user.id)
    .eq("date", todayStr)
    .maybeSingle();

  if (!attendance) {
    return {
      error:
        "Anda belum melakukan Clock-In hari ini. Silakan Clock-In di tab Absen terlebih dahulu.",
    };
  }

  const rows = sanitized.map((item) => ({
    user_id: user.id,
    attendance_id: attendance.id,
    task_description: item.task_description,
    status: item.status,
  }));

  const { data: newTasks, error: insertError } = await supabase
    .from("daily_tasks")
    .insert(rows)
    .select("*");

  if (insertError) {
    return { error: insertError.message || "Gagal menambahkan tugas." };
  }

  revalidatePath("/aktivitas");
  revalidatePath("/tim");
  revalidatePath("/admin");

  return { success: true, tasks: (newTasks as DailyTask[]) || [] };
}

/**
 * Action: Create a single daily task (delegates to bulk action)
 */
export async function createTaskAction(payload: {
  task_description: string;
  status?: TaskStatus;
  severity?: TaskSeverity;
}): Promise<{ success?: boolean; error?: string | null; task?: DailyTask }> {
  const res = await createBulkTasksAction({
    items: [
      {
        task_description: payload.task_description,
        status: payload.status || "IN_PROGRESS",
        severity: payload.severity || DEFAULT_TASK_SEVERITY,
      },
    ],
  });

  if (res.error) {
    return { error: res.error };
  }

  return { success: true, task: res.tasks?.[0] };
}

/**
 * Action: Update task status (IN_PROGRESS, COMPLETED, BLOCKED)
 */
export async function updateTaskStatusAction(
  taskId: string,
  newStatus: TaskStatus
): Promise<{ success?: boolean; error?: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sesi telah berakhir." };
  }

  const { error } = await supabase
    .from("daily_tasks")
    .update({ status: newStatus })
    .eq("id", taskId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message || "Gagal memperbarui status tugas." };
  }

  revalidatePath("/aktivitas");
  revalidatePath("/tim");
  revalidatePath("/admin");
  return { success: true };
}

/**
 * Action: Delete a daily task
 */
export async function deleteTaskAction(
  taskId: string
): Promise<{ success?: boolean; error?: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sesi telah berakhir." };
  }

  const { error } = await supabase
    .from("daily_tasks")
    .delete()
    .eq("id", taskId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message || "Gagal menghapus tugas." };
  }

  revalidatePath("/aktivitas");
  revalidatePath("/tim");
  revalidatePath("/admin");
  return { success: true };
}
