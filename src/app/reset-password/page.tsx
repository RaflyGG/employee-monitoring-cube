"use client";

import { useState, useEffect, useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { updatePasswordAction, type AuthState } from "@/actions/auth";
import {
  Eye,
  EyeOff,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";

export default function ResetPasswordPage() {
  const [isRecovery, setIsRecovery] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);

  const [state, formAction, isPending] = useActionState<AuthState, FormData>(
    updatePasswordAction,
    {}
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "recovery") {
      queueMicrotask(() => setIsRecovery(true));
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#ECEFE5] dark:bg-[#06080F] flex flex-col justify-center relative p-3 sm:p-4 transition-colors duration-150">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto min-h-screen sm:min-h-0 bg-white dark:bg-[#141926] sm:rounded-3xl flex flex-col justify-center px-6 py-10 shadow-sm border border-[#060057]/10 dark:border-white/10 relative transition-colors duration-150">
        {!isRecovery && (
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#060057]/60 dark:text-[#F6F8F1]/60 hover:text-[#D74D0D] dark:hover:text-[#FF6B2B] mb-6 self-start transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        )}

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-3">
            <Image
              src="/cube-logo.png"
              alt="Cube Studio Logo"
              width={140}
              height={98}
              className="object-contain"
              unoptimized
              priority
            />
          </div>

          <h1 className="text-lg font-extrabold text-[#060057] dark:text-[#F6F8F1] tracking-tight">
            {isRecovery ? "Atur Ulang Kata Sandi" : "Ganti Kata Sandi"}
          </h1>
          <p className="text-xs text-[#060057]/60 dark:text-[#F6F8F1]/60 mt-1 max-w-[280px]">
            {isRecovery
              ? "Masukkan kata sandi baru untuk memulihkan akses akun CUBE Anda."
              : "Perbarui kata sandi akun Anda untuk menjaga keamanan akses."}
          </p>
        </div>

        {/* Error Alert */}
        {state?.error && (
          <div className="mb-5 p-3 rounded-xl bg-[#C92121]/10 dark:bg-[#EF4444]/15 border border-[#C92121]/30 dark:border-[#EF4444]/30 flex items-start gap-2.5 text-[#C92121] dark:text-[#EF4444] text-xs font-medium">
            <AlertCircle className="h-4 w-4 text-[#C92121] dark:text-[#EF4444] shrink-0 mt-0.5" />
            <span className="leading-tight">{state.error}</span>
          </div>
        )}

        {/* Success State */}
        {state?.success ? (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800 flex flex-col items-center text-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                Kata Sandi Diperbarui
              </h2>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-1">
                {state.message}
              </p>
            </div>
            <Link
              href="/"
              className="mt-1 w-full h-11 bg-[#060057] dark:bg-[#1B2234] hover:bg-[#04003d] dark:hover:bg-[#232B42] border border-transparent dark:border-white/10 text-white dark:text-[#F6F8F1] font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <span>Lanjut ke Beranda</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-password"
                className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
              >
                Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                  autoComplete="new-password"
                  className="w-full text-sm h-12 px-3.5 pr-11 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle tampilkan kata sandi baru"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#060057]/40 dark:text-[#F6F8F1]/40 hover:text-[#060057] dark:hover:text-[#F6F8F1]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-password"
                className="text-xs font-bold text-[#060057] dark:text-[#F6F8F1]"
              >
                Konfirmasi Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  name="confirm_password"
                  type={showConfirm ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="Ulangi kata sandi baru"
                  autoComplete="new-password"
                  className="w-full text-sm h-12 px-3.5 pr-11 border border-[#060057]/15 dark:border-white/10 rounded-xl bg-[#F6F8F1]/40 dark:bg-[#0B0E17]/60 focus:bg-white dark:focus:bg-[#0B0E17] focus:outline-none focus:ring-2 focus:ring-[#D74D0D]/20 focus:border-[#D74D0D] text-[#060057] dark:text-[#F6F8F1] placeholder:text-[#060057]/35 dark:placeholder:text-[#F6F8F1]/30 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle tampilkan konfirmasi kata sandi"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#060057]/40 dark:text-[#F6F8F1]/40 hover:text-[#060057] dark:hover:text-[#F6F8F1]"
                >
                  {showConfirm ? (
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
              className="mt-2 w-full h-13 min-h-[52px] bg-[#D74D0D] hover:bg-[#b83e08] dark:bg-[#FF6B2B] dark:hover:bg-[#e05517] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-[#D74D0D]/20 transition-all"
            >
              {isPending ? (
                <span>Menyimpan Kata Sandi...</span>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  <span>Simpan Kata Sandi Baru</span>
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
