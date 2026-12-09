"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";

export interface AuthState {
  error?: string | null;
  success?: boolean;
  message?: string;
}

function handleAuthErrorMessage(message: string): string {
  if (message.includes("Email not confirmed")) {
    return "Email belum dikonfirmasi. Buka Dashboard Supabase -> Authentication -> Providers -> Email, matikan opsi 'Confirm email'.";
  }
  if (message.includes("Invalid login credentials")) {
    return "Email atau kata sandi salah. Pastikan data yang dimasukkan benar.";
  }
  if (message.includes("User already registered")) {
    return "Email ini sudah terdaftar. Silakan langsung login pada tab Masuk.";
  }
  if (message.includes("New password should be different")) {
    return "Kata sandi baru harus berbeda dari kata sandi sebelumnya.";
  }
  if (
    message.toLowerCase().includes("rate limit") ||
    message.includes("For security purposes")
  ) {
    return "Terlalu banyak permintaan. Tunggu beberapa saat sebelum mencoba lagi.";
  }
  if (message.includes("fetch failed")) {
    return "Koneksi ke Supabase terputus (fetch failed). Periksa koneksi internet Anda atau coba restart server 'npm run dev'.";
  }
  return message;
}

function isRedirect(err: unknown): boolean {
  if (typeof err !== "object" || err === null) return false;
  const record = err as { message?: unknown; digest?: unknown };
  return (
    record.message === "NEXT_REDIRECT" ||
    (typeof record.digest === "string" &&
      record.digest.startsWith("NEXT_REDIRECT"))
  );
}

/**
 * Log in with Email and Password
 */
export async function loginAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  try {
    const supabase = await createClient();

    const { data: signInData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message.includes("fetch failed")) {
        console.error("[auth] Supabase auth fetch failed:", error);
      }
      return { error: handleAuthErrorMessage(error.message) };
    }

    let destination = "/";
    if (signInData.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", signInData.user.id)
        .maybeSingle();
      if (profile?.role === "HR_ADMIN" || profile?.role === "SUPERVISOR") {
        destination = "/admin";
      }
    }

    revalidatePath("/", "layout");
    redirect(destination);
  } catch (err: unknown) {
    if (isRedirect(err)) throw err;
    console.error("[auth] Unexpected error:", err);
    const msg =
      err instanceof Error ? err.message : "Gagal menghubungi server Supabase.";
    return {
      error: handleAuthErrorMessage(msg),
    };
  }
}

/**
 * Register a new employee account
 */
export async function registerAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("full_name") as string;
  const employeeId = formData.get("employee_id") as string;

  if (!email || !password || !fullName || !employeeId) {
    return { error: "Semua kolom wajib diisi lengkap." };
  }

  if (password.length < 6) {
    return { error: "Password minimal 6 karakter." };
  }

  try {
    const supabase = await createClient();

    // 1. Cek apakah employee_id sudah terdaftar di profiles
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .eq("employee_id", employeeId.trim())
      .maybeSingle();

    if (existingProfile) {
      return {
        error: "ID Pegawai ini sudah terdaftar. Gunakan ID Pegawai Anda yang valid.",
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          employee_id: employeeId.trim(),
        },
      },
    });

    if (error) {
      if (error.message.includes("fetch failed")) {
        console.error("[auth] Supabase auth fetch failed:", error);
      }
      return { error: handleAuthErrorMessage(error.message) };
    }

    // Supabase anti-enumeration: jika email sudah ada, data.user.identities bernilai []
    if (data.user && (!data.user.identities || data.user.identities.length === 0)) {
      return {
        error: "Email ini sudah terdaftar. Silakan langsung login pada tab Masuk.",
      };
    }

    // Jika session langsung aktif
    if (data?.session) {
      revalidatePath("/", "layout");
      redirect("/");
    }

    return {
      success: true,
      message:
        "Pendaftaran berhasil! Akun Anda telah dibuat. Silakan beralih ke tab Masuk untuk login.",
    };
  } catch (err: unknown) {
    if (isRedirect(err)) throw err;
    console.error("[auth] Unexpected error:", err);
    const msg =
      err instanceof Error ? err.message : "Gagal menghubungi server Supabase.";
    return {
      error: handleAuthErrorMessage(msg),
    };
  }
}

/**
 * Send password reset email via Supabase Auth
 */
export async function forgotPasswordAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = (formData.get("email") as string)?.trim();

  if (!email) {
    return { error: "Masukkan alamat email perusahaan Anda." };
  }

  try {
    const headerList = await headers();
    const originHeader = headerList.get("origin");
    const host = headerList.get("x-forwarded-host") || headerList.get("host");
    const proto = headerList.get("x-forwarded-proto") || "http";
    const origin =
      originHeader ||
      (host ? `${proto}://${host}` : process.env.NEXT_PUBLIC_SITE_URL) ||
      "http://localhost:3000";

    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(
        "/reset-password?mode=recovery"
      )}`,
    });

    if (error) {
      if (error.message.includes("fetch failed")) {
        console.error("[auth] Supabase auth fetch failed:", error);
      }
      return { error: handleAuthErrorMessage(error.message) };
    }

    return {
      success: true,
      message:
        "Jika email terdaftar, link reset kata sandi telah dikirim. Silakan cek kotak masuk atau folder spam Anda.",
    };
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Gagal menghubungi server Supabase.";
    return { error: handleAuthErrorMessage(msg) };
  }
}

/**
 * Update password for authenticated user (either logged in or via recovery link)
 */
export async function updatePasswordAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const newPassword = formData.get("password") as string;
  const confirmPassword = formData.get("confirm_password") as string;

  if (!newPassword || !confirmPassword) {
    return { error: "Kata sandi baru dan konfirmasi wajib diisi." };
  }

  if (newPassword.length < 6) {
    return { error: "Kata sandi minimal 6 karakter." };
  }

  if (newPassword !== confirmPassword) {
    return { error: "Konfirmasi kata sandi tidak cocok." };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error:
          "Sesi reset tidak valid atau sudah kedaluwarsa. Silakan minta link reset baru.",
      };
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      if (error.message.includes("fetch failed")) {
        console.error("[auth] Supabase auth fetch failed:", error);
      }
      return { error: handleAuthErrorMessage(error.message) };
    }

    revalidatePath("/", "layout");
    return {
      success: true,
      message: "Kata sandi berhasil diperbarui! Anda sudah bisa menggunakan kata sandi baru.",
    };
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Gagal memperbarui kata sandi.";
    return { error: handleAuthErrorMessage(msg) };
  }
}

/**
 * Log out current session
 */
export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

/**
 * Get current logged in user & profile
 */
export async function getCurrentUser(): Promise<{
  user: User | null;
  profile: Profile | null;
}> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { user: null, profile: null };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    return { user, profile: profile as Profile | null };
  } catch {
    return { user: null, profile: null };
  }
}
