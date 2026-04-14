"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toastError, toastSuccess } from "@/lib/toast-config";
import { bodyFont, headingFont } from "@/lib/typography";

const PASSWORD_RESET_EMAIL_KEY = "recordhub:password-reset-email";
const PASSWORD_RESET_STAGE_KEY = "recordhub:password-reset-stage";
const PASSWORD_RESET_TOKEN_KEY = "recordhub:password-reset-token";
const PASSWORD_RESET_RESEND_AT_KEY = "recordhub:password-reset-resend-at";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedEmail = sessionStorage.getItem(PASSWORD_RESET_EMAIL_KEY) || "";
    const storedStage = sessionStorage.getItem(PASSWORD_RESET_STAGE_KEY);
    const storedToken = sessionStorage.getItem(PASSWORD_RESET_TOKEN_KEY) || "";

    if (!storedEmail || !storedToken || storedStage !== "verified") {
      router.replace("/auth/verify-otp");
      return;
    }

    setEmail(storedEmail);
    setResetToken(storedToken);
  }, [router]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.newPassword !== form.confirmPassword) {
      toastError("Passwords do not match");
      return;
    }

    if (form.newPassword.length < 8) {
      toastError("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/password-reset/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          newPassword: form.newPassword,
          resetToken,
        }),
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        toastError(data?.message || "Unable to reset password");
        return;
      }

      sessionStorage.removeItem(PASSWORD_RESET_EMAIL_KEY);
      sessionStorage.removeItem(PASSWORD_RESET_STAGE_KEY);
      sessionStorage.removeItem(PASSWORD_RESET_TOKEN_KEY);
      sessionStorage.removeItem(PASSWORD_RESET_RESEND_AT_KEY);

      toastSuccess("Password updated successfully");
      router.replace("/auth/login");
    } catch (error) {
      console.error("Reset password error:", error);
      toastError("Unable to reset password");
    } finally {
      setLoading(false);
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
              <p className={`${bodyFont.className} text-xs uppercase tracking-[0.18em] text-indigo-300`}>Password update</p>
              <h1 className={`${headingFont.className} mt-3 text-3xl font-bold leading-tight text-slate-100 sm:text-4xl lg:text-[2.65rem]`}>
                Choose a password that is
                <span className="block bg-linear-to-r from-indigo-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">hard to guess</span>
                <span className="block text-slate-100">and easy to remember.</span>
              </h1>
              <p className={`${bodyFont.className} mt-3 max-w-md text-sm leading-relaxed text-slate-300/80 sm:text-base`}>
                Your reset session is verified for <span className="font-semibold text-slate-100">{email || "your account"}</span> and will close automatically after use.
              </p>
            </div>

            <div className="space-y-2.5">
              <article className="rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>Session rotation</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>Resetting the password invalidates old login sessions</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200`}>Fresh</span>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>Bcrypt hashing</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>Your new password is stored as a hash, never plain text</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-indigo-400/15 px-3 py-1 text-xs font-semibold text-indigo-200`}>Secure</span>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>Single-use completion</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>Once updated, the reset token and OTP state are cleared</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-semibold text-cyan-200`}>One time</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="flex items-center bg-[#060e20]/55 px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="w-full">
            <div className="max-w-xl rounded-[28px] border border-slate-700/70 bg-[rgba(6,12,26,0.88)] p-6 shadow-[0_30px_90px_-55px_rgba(15,23,42,1)] backdrop-blur-xl sm:p-8">
              <div>
                <p className={`${bodyFont.className} text-xs uppercase tracking-[0.2em] text-indigo-300`}>// Reset Password</p>
                <h2 className={`${headingFont.className} mt-2 text-3xl font-bold leading-tight text-white sm:text-[2rem]`}>Set a new password</h2>
                <p className={`${bodyFont.className} mt-2 text-base text-slate-400`}>Create a new password and use it the next time you sign in.</p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className={`${bodyFont.className} mb-2 block text-xs font-semibold tracking-[0.14em] text-slate-400`}>NEW PASSWORD</label>
                  <div className="flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0a1023]/90 px-4 py-3 focus-within:border-indigo-400/70">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={form.newPassword}
                      onChange={(event) => setForm((current) => ({ ...current, newPassword: event.target.value }))}
                      placeholder="Enter a new password"
                      className={`${bodyFont.className} w-full bg-transparent text-[0.95rem] text-slate-100 outline-none placeholder:text-slate-500`}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className={`${bodyFont.className} text-sm text-slate-400 transition hover:text-indigo-300`}
                    >
                      {showPassword ? "hide" : "show"}
                    </button>
                  </div>
                </div>

                <div>
                  <label className={`${bodyFont.className} mb-2 block text-xs font-semibold tracking-[0.14em] text-slate-400`}>CONFIRM PASSWORD</label>
                  <div className="flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0a1023]/90 px-4 py-3 focus-within:border-indigo-400/70">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={(event) => setForm((current) => ({ ...current, confirmPassword: event.target.value }))}
                      placeholder="Confirm your password"
                      className={`${bodyFont.className} w-full bg-transparent text-[0.95rem] text-slate-100 outline-none placeholder:text-slate-500`}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`${bodyFont.className} flex w-full items-center justify-center rounded-2xl bg-linear-to-r from-indigo-500 to-indigo-400 px-6 py-3 text-base font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {loading ? "Updating password..." : "Update password"}
                </button>

                <div className="flex items-center gap-3 py-1 text-slate-500">
                  <span className="h-px flex-1 bg-slate-700/80" />
                  <span className={`${bodyFont.className} text-sm`}>Need to verify again?</span>
                  <span className="h-px flex-1 bg-slate-700/80" />
                </div>

                <p className={`${bodyFont.className} text-center text-sm text-slate-400`}>
                  <Link href="/auth/verify-otp" className="font-semibold text-indigo-300 transition hover:text-indigo-200">
                    Return to OTP verification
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