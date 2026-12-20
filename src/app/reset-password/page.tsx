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
    <div className="min-h-screen bg-canvas flex flex-col justify-center relative p-4 sm:p-6 transition-colors duration-150">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto bg-surface rounded-xl border border-border p-6 sm:p-8 relative transition-colors duration-150">
        {!isRecovery && (
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink mb-6 self-start transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        )}

        <div className="flex items-center gap-3 mb-6">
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
            <h1 className="text-xl font-semibold text-ink tracking-[-0.02em]">
              {isRecovery ? "Atur Ulang Kata Sandi" : "Ganti Kata Sandi"}
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              {isRecovery
                ? "Masukkan kata sandi baru untuk memulihkan akses akun CUBE."
                : "Perbarui kata sandi akun Anda secara berkala."}
            </p>
          </div>
        </div>

        {state?.error && (
          <div
            role="alert"
            className="mb-5 p-3 rounded-lg bg-signal-danger-bg border border-signal-danger-border flex items-start gap-2.5 text-signal-danger text-xs font-medium"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">{state.error}</span>
          </div>
        )}

        {state?.success ? (
          <div
            role="status"
            aria-live="polite"
            className="p-5 rounded-lg bg-signal-ok-bg border border-signal-ok-border flex flex-col items-center text-center gap-3"
          >
            <div className="h-10 w-10 rounded-full bg-surface border border-signal-ok-border flex items-center justify-center text-signal-ok">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Kata Sandi Diperbarui
              </h2>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                {state.message}
              </p>
            </div>
            <Link
              href="/"
              className="mt-1 w-full h-10 bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-xs rounded-lg flex items-center justify-center gap-2 transition-colors"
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
                className="text-xs font-semibold text-ink"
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
                  enterKeyHint="next"
                  className="w-full text-sm h-11 px-3.5 pr-11 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle tampilkan kata sandi baru"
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

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-password"
                className="text-xs font-semibold text-ink"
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
                  enterKeyHint="done"
                  className="w-full text-sm h-11 px-3.5 pr-11 border border-border rounded-lg bg-canvas focus:bg-surface focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle tampilkan konfirmasi kata sandi"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink rounded transition-colors"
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
              className="mt-2 w-full h-11 bg-accent hover:bg-accent-hover active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-accent-fg font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors"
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

        <div className="mt-7 pt-4 border-t border-border-subtle text-center">
          <p className="text-[11px] text-ink-muted font-mono">
            CUBE Ecosystem &bull; Internal Company Only
          </p>
        </div>
      </div>
    </div>
  );
}
