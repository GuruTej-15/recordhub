"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import OtpInput from "@/components/password-reset/OtpInput";
import { toastError, toastSuccess } from "@/lib/toast-config";
import { bodyFont, headingFont } from "@/lib/typography";

const PASSWORD_RESET_EMAIL_KEY = "recordhub:password-reset-email";
const PASSWORD_RESET_STAGE_KEY = "recordhub:password-reset-stage";
const PASSWORD_RESET_TOKEN_KEY = "recordhub:password-reset-token";
const PASSWORD_RESET_RESEND_AT_KEY = "recordhub:password-reset-resend-at";

export default function VerifyOtpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const storedEmail = sessionStorage.getItem(PASSWORD_RESET_EMAIL_KEY) || "";
    const storedStage = sessionStorage.getItem(PASSWORD_RESET_STAGE_KEY);
    const storedResendAt = Number(sessionStorage.getItem(PASSWORD_RESET_RESEND_AT_KEY) || 0);

    if (!storedEmail || storedStage !== "requested") {
      router.replace("/auth/forgot-password");
      return;
    }

    setEmail(storedEmail);
    setResendAt(storedResendAt || Date.now() + 60000);
  }, [router]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const secondsRemaining = useMemo(() => {
    if (!resendAt) return 0;
    return Math.max(0, Math.ceil((resendAt - now) / 1000));
  }, [now, resendAt]);

  const handleVerify = async (event) => {
    event.preventDefault();

    if (otp.length !== 6) {
      toastError("Enter the 6-digit code");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/password-reset/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otp }),
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        toastError(data?.message || "Invalid or expired verification code");
        return;
      }

      sessionStorage.setItem(PASSWORD_RESET_TOKEN_KEY, data.resetToken);
      sessionStorage.setItem(PASSWORD_RESET_EMAIL_KEY, data.email || email);
      sessionStorage.setItem(PASSWORD_RESET_STAGE_KEY, "verified");
      toastSuccess("Code verified successfully");
      router.push("/auth/reset-password");
    } catch (error) {
      console.error("OTP verification error:", error);
      toastError("Invalid or expired verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (secondsRemaining > 0 || resendLoading) return;

    setResendLoading(true);

    try {
      const response = await fetch("/api/auth/password-reset/resend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        toastError(data?.message || "Unable to resend code");
        return;
      }

      setOtp("");
      const nextResendAt = Number(data?.nextResendAt || Date.now() + 60000);
      setResendAt(nextResendAt);
      sessionStorage.setItem(PASSWORD_RESET_RESEND_AT_KEY, String(nextResendAt));
      toastSuccess("A new verification code has been sent");
    } catch (error) {
      console.error("OTP resend error:", error);
      toastError("Unable to resend code");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-84px)] overflow-hidden bg-[radial-gradient(circle_at_10%_10%,#143b5d_0%,#081526_45%,#02060f_100%)] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] bg-size-[72px_72px] opacity-25" />
      <div className="grid min-h-[calc(100vh-84px)] lg:grid-cols-2">
        <section className="relative bg-[linear-gradient(115deg,rgba(22,66,122,0.18),rgba(8,19,38,0.88)_38%,rgba(2,8,18,0.98))] px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(56,189,248,0.2),transparent_42%),radial-gradient(circle_at_70%_35%,rgba(37,99,235,0.18),transparent_48%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between gap-10">
            <div className="mt-6 max-w-lg">
              <p className={`${bodyFont.className} text-xs uppercase tracking-[0.18em] text-indigo-300`}>Two-step verification</p>
              <h1 className={`${headingFont.className} mt-3 text-3xl font-bold leading-tight text-slate-100 sm:text-4xl lg:text-[2.65rem]`}>
                Confirm ownership,
                <span className="block bg-linear-to-r from-indigo-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">then continue</span>
                <span className="block text-slate-100">without exposing your password.</span>
              </h1>
              <p className={`${bodyFont.className} mt-3 max-w-md text-sm leading-relaxed text-slate-300/80 sm:text-base`}>
                Enter the 6-digit code we sent to <span className="font-semibold text-slate-100">{email || "your email"}</span>.
              </p>
            </div>

            <div className="space-y-2.5">
              <article className="rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>Auto focus input</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>Six separate boxes make typing and pasting easy</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-semibold text-cyan-200`}>UX</span>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>Attempt-limited</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>Wrong codes are tracked and locked after repeated failures</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200`}>5 tries</span>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>Resend cooldown</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>Waiting between requests keeps inbox spam under control</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200`}>60s</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="flex items-center bg-[#060e20]/55 px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="w-full">
            <div className="max-w-xl rounded-[28px] border border-slate-700/70 bg-[rgba(6,12,26,0.88)] p-6 shadow-[0_30px_90px_-55px_rgba(15,23,42,1)] backdrop-blur-xl sm:p-8">
              <div>
                <p className={`${bodyFont.className} text-xs uppercase tracking-[0.2em] text-indigo-300`}>// Verify Code</p>
                <h2 className={`${headingFont.className} mt-2 text-3xl font-bold leading-tight text-white sm:text-[2rem]`}>Enter your OTP</h2>
                <p className={`${bodyFont.className} mt-2 text-base text-slate-400`}>The code expires quickly, so verify it before starting a new password.</p>
              </div>

              <form onSubmit={handleVerify} className="mt-6 space-y-4">
                <div>
                  <label className={`${bodyFont.className} mb-2 block text-xs font-semibold tracking-[0.14em] text-slate-400`}>6-DIGIT CODE</label>
                  <OtpInput value={otp} onChange={setOtp} disabled={loading} />
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className={`${bodyFont.className} flex w-full items-center justify-center rounded-2xl bg-linear-to-r from-indigo-500 to-indigo-400 px-6 py-3 text-base font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {loading ? "Verifying..." : "Verify code"}
                </button>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={secondsRemaining > 0 || resendLoading}
                  className={`${bodyFont.className} flex w-full items-center justify-center rounded-2xl border border-slate-700/80 bg-[#0a1023]/90 px-6 py-3 text-base font-semibold text-slate-100 transition hover:border-indigo-400/50 hover:bg-[#0d1530] disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {resendLoading
                    ? "Resending..."
                    : secondsRemaining > 0
                      ? `Resend code in ${secondsRemaining}s`
                      : "Resend code"}
                </button>

                <div className="flex items-center gap-3 py-1 text-slate-500">
                  <span className="h-px flex-1 bg-slate-700/80" />
                  <span className={`${bodyFont.className} text-sm`}>Need a different email?</span>
                  <span className="h-px flex-1 bg-slate-700/80" />
                </div>

                <p className={`${bodyFont.className} text-center text-sm text-slate-400`}>
                  <Link href="/auth/forgot-password" className="font-semibold text-indigo-300 transition hover:text-indigo-200">
                    Request another code
                  </Link>
                </p>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}