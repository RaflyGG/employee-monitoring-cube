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
    <div className="min-h-screen bg-[#ECEFE5] dark:bg-[#06080F] flex flex-col justify-center relative p-3 sm:p-4 transition-colors duration-150">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto min-h-screen sm:min-h-0 bg-white dark:bg-[#141926] sm:rounded-3xl flex flex-col justify-center px-6 py-10 shadow-sm border border-[#060057]/10 dark:border-white/10 relative transition-colors duration-150">
        {/* CUBE Studio Brand Header */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="mb-3">
            <Image
              src="/cube-logo.png"
              alt="Cube Studio Logo"
              width={196}
              height={138}
              className="object-contain"
              unoptimized
              priority
            />
          </div>

          <span className="text-xs font-bold uppercase tracking-wider text-[#D74D0D] dark:text-[#FF6B2B] mt-0.5">
            Employee Monitoring
          </span>
          <p className="text-xs text-[#060057]/60 dark:text-[#F6F8F1]/60 mt-1">
            Presensi akurat, transparan & anti-kecurangan
          </p>
        </div>

        {/* Tab Switcher: Login vs Register */}
        {mode !== "forgot" && (
          <div className="flex bg-[#F6F8F1] dark:bg-[#0B0E17] p-1 rounded-xl mb-6 border border-[#060057]/10 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setUrlError(null);
                setMode("login");
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                mode === "login"
                  ? "bg-white dark:bg-[#1B2234] text-[#060057] dark:text-[#F6F8F1] shadow-xs"
                  : "text-[#060057]/50 dark:text-[#F6F8F1]/50 hover:text-[#060057] dark:hover:text-[#F6F8F1]"
              }`}
            >
              Masuk (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setUrlError(null);
                setMode("register");
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                mode === "register"
                  ? "bg-white dark:bg-[#1B2234] text-[#D74D0D] dark:text-[#FF6B2B] shadow-xs"
                  : "text-[#060057]/50 dark:text-[#F6F8F1]/50 hover:text-[#060057] dark:hover:text-[#F6F8F1]"
              }`}
            >
              Daftar Akun
            </button>
          </div>
        )}

        {/* Error Alert */}
        {activeError && (
          <div className="mb-5 p-3 rounded-xl bg-[#C92121]/10 border border-[#C92121]/30 flex items-start gap-2.5 text-[#C92121] dark:text-[#EF4444] text-xs font-medium">
            <AlertCircle className="h-4 w-4 text-[#C92121] dark:text-[#EF4444] shrink-0 mt-0.5" />
            <span className="leading-tight">{activeError}</span>
          </div>
        )}

        {/* Success Alert (Register) */}
        {mode === "register" && registerState?.success && registerState?.message && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800 flex flex-col gap-2 text-emerald-900 dark:text-emerald-200 text-xs">
            <span className="font-semibold">{registerState.message}</span>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="self-start text-[11px] font-bold text-emerald-800 dark:text-emerald-300 underline"
            >
              Klik di sini untuk Masuk &rarr;
            </button>
          </div>
        )}

        {/* Success Alert (Forgot Password) */}
        {mode === "forgot" && forgotState?.success && forgotState?.message && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800 flex flex-col gap-2 text-emerald-900 dark:text-emerald-200 text-xs">
            <span className="font-semibold leading-relaxed">
              {forgotState.message}
            </span>
            <button
              type="button"
              onClick={() => setMode("login")}
              className="self-start text-[11px] font-bold text-emerald-800 dark:text-emerald-300 underline"
            >
              &larr; Kembali ke Halaman Masuk
            </button>
          </div>
        )}

        {/* Form Container */}
        {mode === "forgot" ? (
          <form action={forgotFormAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  setUrlError(null);
                  setMode("login");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#060057]/60 dark:text-[#F6F8F1]/60 hover:text-[#D74D0D] dark:hover:text-[#FF6B2B] self-start mb-1 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke Masuk</span>
              </button>
              <h2 className="text-sm font-extrabold text-[#060057] dark:text-[#F6F8F1]">
                Lupa Kata Sandi?
              </h2>
              <p className="text-xs text-[#060057]/60 dark:text-[#F6F8F1]/60 leading-relaxed">
                Masukkan email perusahaan yang terdaftar. Kami akan mengirimkan
                link untuk mengatur ulang kata sandi Anda.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="forgot-email"
                className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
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
                className="w-full text-sm h-12 px-3.5 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="mt-1 w-full h-13 min-h-[52px] bg-[#D74D0D] hover:bg-[#b83e08] dark:bg-[#FF6B2B] dark:hover:bg-[#e05517] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-[#D74D0D]/20 transition-all"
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
                className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
              >
                Email Perusahaan
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                placeholder="nama@perusahaan.com"
                autoComplete="email"
                className="w-full text-sm h-12 px-3.5 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
                >
                  Kata Sandi (Password)
                </label>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  className="w-full text-sm h-12 px-3.5 pr-11 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#060057]/55 dark:text-[#F6F8F1]/55 hover:text-[#060057] dark:hover:text-[#F6F8F1] rounded-md"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>

                                <button
                  type="button"
                  onClick={() => {
                    setUrlError(null);
                    setMode("forgot");
                  }}
                  className="text-[11px] font-bold text-[#D74D0D] dark:text-[#FF6B2B] hover:underline"
                >
                  Lupa password?
                </button>

            </div>

            <button
              type="submit"
              disabled={isPending}
              className="mt-2 w-full h-13 min-h-[52px] bg-[#060057] dark:bg-[#1B2234] hover:bg-[#04003d] dark:hover:bg-[#232B42] border border-transparent dark:border-white/10 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white dark:text-[#F6F8F1] font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-[#060057]/20 transition-all"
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
            <div className="flex flex-col gap-1">
              <label
                htmlFor="reg-fullname"
                className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
              >
                Nama Lengkap
              </label>
              <input
                id="reg-fullname"
                name="full_name"
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                className="w-full text-sm h-11 px-3.5 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="reg-empid"
                className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
              >
                ID Pegawai (NIK / NIP)
              </label>
              <input
                id="reg-empid"
                name="employee_id"
                type="text"
                required
                placeholder="Contoh: EMP-001"
                className="w-full text-sm h-11 px-3.5 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="reg-email"
                className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
              >
                Email Perusahaan
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                placeholder="nama@perusahaan.com"
                className="w-full text-sm h-11 px-3.5 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="reg-password"
                className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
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
                  placeholder="Minimal 6 karakter"
                  className="w-full text-sm h-11 px-3.5 pr-11 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#060057]/55 dark:text-[#F6F8F1]/55 hover:text-[#060057] dark:hover:text-[#F6F8F1] rounded-md"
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
              className="mt-2 w-full h-13 min-h-[52px] bg-[#D74D0D] hover:bg-[#b83e08] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-[#D74D0D]/20 transition-all"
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

        <div className="mt-8 text-center">
          <p className="text-[11px] text-[#060057]/45 dark:text-[#F6F8F1]/45 font-medium">
            CUBE Ecosystem &bull; Internal Company Only
          </p>
        </div>
      </div>
    </div>
  );
}
