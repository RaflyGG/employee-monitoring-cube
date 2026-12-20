"use client";

import { useState, useEffect, useActionState } from "react";
import Image from "next/image";
import {
  loginAction,
  registerAction,
  forgotPasswordAction,
  type AuthState,
} from "@/actions/auth";
import {
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  AlertCircle,
  Mail,
  ArrowLeft,
  MapPin,
  CheckSquare,
  BarChart3,
} from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  const [loginState, loginFormAction, isLoginPending] = useActionState<
    AuthState,
    FormData
  >(loginAction, {});

  const [registerState, registerFormAction, isRegisterPending] = useActionState<
    AuthState,
    FormData
  >(registerAction, {});

  const [forgotState, forgotFormAction, isForgotPending] = useActionState<
    AuthState,
    FormData
  >(forgotPasswordAction, {});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "reset_expired") {
      queueMicrotask(() =>
        setUrlError(
          "Link reset kata sandi tidak valid atau sudah kedaluwarsa. Silakan minta link baru."
        )
      );
    }
  }, []);

  const activeError =
    mode === "login"
      ? loginState?.error || urlError
      : mode === "register"
      ? registerState?.error
      : forgotState?.error;
  const isPending =
    mode === "login"
      ? isLoginPending
      : mode === "register"
      ? isRegisterPending
      : isForgotPending;

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:grid lg:grid-cols-12 transition-colors duration-150">
      {/* Left Architectural Brand Column (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 bg-rail text-rail-ink flex-col justify-between p-10 xl:p-12 border-r border-rail-border">
        <div className="flex items-center gap-3">
          <Image
            src="/cube-icon.png"
            alt="CUBE Logo"
            width={36}
            height={36}
            className="object-contain shrink-0"
            unoptimized
            priority
          />
          <div>
            <span className="font-mono text-sm font-bold tracking-wider text-rail-ink block">
              CUBE
            </span>
            <span className="text-xs text-rail-muted">
              Employee Management
            </span>
          </div>
        </div>

        <div className="max-w-sm">
          <h1 className="text-3xl xl:text-4xl font-semibold tracking-[-0.03em] leading-[1.12] text-rail-ink">
            Presensi akurat dan progres tim dalam satu ruang kerja.
          </h1>
          <p className="text-sm text-rail-muted mt-4 leading-relaxed">
            Catat kehadiran berbasis radius GPS kantor, kelola daftar tugas
            harian, dan pantau rekap tim secara transparan.
          </p>

          <dl className="mt-8 pt-8 border-t border-rail-border flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <div>
                <dt className="text-xs font-semibold text-rail-ink">
                  Validasi Geofence GPS
                </dt>
                <dd className="text-xs text-rail-muted mt-0.5">
                  Verifikasi jarak presensi otomatis terhadap koordinat kantor.
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckSquare className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <div>
                <dt className="text-xs font-semibold text-rail-ink">
                  Pelaporan Tugas Terstruktur
                </dt>
                <dd className="text-xs text-rail-muted mt-0.5">
                  Mendukung paste daftar Markdown beserta level prioritas.
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <BarChart3 className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <div>
                <dt className="text-xs font-semibold text-rail-ink">
                  Monitoring &amp; Export HR
                </dt>
                <dd className="text-xs text-rail-muted mt-0.5">
                  Pantau kehadiran harian dan ekspor rekap CSV kapan saja.
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <p className="text-xs text-rail-muted font-mono">
          CUBE Ecosystem &bull; Internal Company Only
        </p>
      </aside>

      {/* Right Form Column */}
      <main className="flex-1 lg:col-span-7 xl:col-span-7 flex flex-col justify-center relative p-4 sm:p-8">
        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>

        <div className="max-w-md w-full mx-auto bg-surface rounded-xl border border-border p-6 sm:p-8 transition-colors duration-150">
          {/* Mobile Brand Header */}
          <div className="flex flex-col items-start mb-6">
            <div className="flex items-center gap-2.5 lg:hidden mb-4">
              <Image
                src="/cube-icon.png"
                alt="CUBE Logo"
                width={32}
                height={32}
                className="object-contain"
                unoptimized
                priority
              />
              <span className="font-mono text-sm font-bold tracking-wider text-ink">
                CUBE
              </span>
            </div>

            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-ink">
              {mode === "forgot"
                ? "Atur Ulang Kata Sandi"
                : mode === "register"
                ? "Daftar Akun Pegawai"
                : "Masuk ke Ruang Kerja"}
            </h2>
            <p className="text-xs text-ink-secondary mt-1">
              {mode === "forgot"
                ? "Masukkan email perusahaan terdaftar untuk menerima link pemulihan."
                : mode === "register"
                ? "Lengkapi identitas pegawai untuk membuat akun baru."
                : "Gunakan email perusahaan dan kata sandi Anda."}
            </p>
          </div>

          {/* Mode Switcher */}
          {mode !== "forgot" && (
            <div className="grid grid-cols-2 bg-surface-subtle p-1 rounded-lg mb-6 border border-border-subtle">
              <button
                type="button"
                onClick={() => {
                  setUrlError(null);
                  setMode("login");
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                  mode === "login"
                    ? "bg-surface text-ink border border-border"
                    : "text-ink-secondary hover:text-ink border border-transparent"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setUrlError(null);
                  setMode("register");
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                  mode === "register"
                    ? "bg-surface text-accent border border-border"
                    : "text-ink-secondary hover:text-ink border border-transparent"
                }`}
              >
                Daftar Akun
              </button>
            </div>
          )}

          {/* Error Alert */}
          {activeError && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-lg bg-signal-danger-bg border border-signal-danger-border flex items-start gap-2.5 text-signal-danger text-xs font-medium"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">{activeError}</span>
            </div>
          )}

          {/* Success Alert (Register) */}
          {mode === "register" &&
            registerState?.success &&
            registerState?.message && (
              <div
                role="status"
                aria-live="polite"
                className="mb-5 p-3.5 rounded-lg bg-signal-ok-bg border border-signal-ok-border flex flex-col gap-2 text-signal-ok text-xs"
              >
                <span className="font-semibold leading-relaxed">
                  {registerState.message}
                </span>
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="self-start text-xs font-semibold underline hover:opacity-75 transition-opacity"
                >
                  Klik di sini untuk Masuk &rarr;
                </button>
              </div>
            )}

          {/* Success Alert (Forgot Password) */}
          {mode === "forgot" && forgotState?.success && forgotState?.message && (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 p-3.5 rounded-lg bg-signal-ok-bg border border-signal-ok-border flex flex-col gap-2 text-signal-ok text-xs"
            >
              <span className="font-semibold leading-relaxed">
                {forgotState.message}
              </span>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="self-start text-xs font-semibold underline hover:opacity-75 transition-opacity"
              >
                &larr; Kembali ke Halaman Masuk
              </button>
            </div>
          )}

          {/* Form */}
          {mode === "forgot" ? (
            <form action={forgotFormAction} className="flex flex-col gap-4">
              <button
                type="button"
                onClick={() => {
                  setUrlError(null);
                  setMode("login");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink self-start transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke Masuk</span>
              </button>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="forgot-email"
                  className="text-xs font-semibold text-ink"
                >
                  Email Perusahaan
                </label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  required
                  placeholder="nama@perusahaan.com"
                  autoComplete="email"
                  spellCheck={false}
                  enterKeyHint="send"
                  className="w-full text-sm h-11 px-3.5 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="mt-1 w-full h-11 bg-accent hover:bg-accent-hover active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-accent-fg font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {isPending ? (
                  <span>Mengirim Link...</span>
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    <span>Kirim Link Reset Password</span>
                  </>
                )}
              </button>
            </form>
          ) : mode === "login" ? (
            <form action={loginFormAction} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="login-email"
                  className="text-xs font-semibold text-ink"
                >
                  Email Perusahaan
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  placeholder="nama@perusahaan.com"
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  className="w-full text-sm h-11 px-3.5 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="text-xs font-semibold text-ink"
                  >
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setUrlError(null);
                      setMode("forgot");
                    }}
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Lupa password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    enterKeyHint="done"
                    className="w-full text-sm h-11 px-3.5 pr-11 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink rounded transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="mt-2 w-full h-11 bg-accent hover:bg-accent-hover active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-accent-fg font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {isPending ? (
                  <span>Memverifikasi...</span>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    <span>Masuk ke Akun</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form action={registerFormAction} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-fullname"
                  className="text-xs font-semibold text-ink"
                >
                  Nama Lengkap
                </label>
                <input
                  id="reg-fullname"
                  name="full_name"
                  type="text"
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  placeholder="Contoh: Budi Santoso"
                  className="w-full text-sm h-10 px-3.5 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-empid"
                  className="text-xs font-semibold text-ink"
                >
                  ID Pegawai (NIK / NIP)
                </label>
                <input
                  id="reg-empid"
                  name="employee_id"
                  type="text"
                  required
                  spellCheck={false}
                  autoCapitalize="characters"
                  enterKeyHint="next"
                  placeholder="Contoh: EMP-001"
                  className="w-full text-sm h-10 px-3.5 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted font-mono transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-email"
                  className="text-xs font-semibold text-ink"
                >
                  Email Perusahaan
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="nama@perusahaan.com"
                  className="w-full text-sm h-10 px-3.5 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-password"
                  className="text-xs font-semibold text-ink"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    placeholder="Minimal 6 karakter"
                    className="w-full text-sm h-10 px-3.5 pr-11 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink rounded transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="mt-2 w-full h-11 bg-accent hover:bg-accent-hover active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-accent-fg font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {isPending ? (
                  <span>Mendaftarkan Akun...</span>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>Daftar Akun Pegawai</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
