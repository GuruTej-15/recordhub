"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";
import { toastSuccess, toastError } from "@/lib/toast-config";
import { bodyFont, headingFont } from "@/lib/typography";

const TAB_SESSION_KEY = "recordhub:tab-session";

export default function Signup() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const passwordStrength = useMemo(() => {
    const value = form.password || "";
    let score = 0;

    if (value.length >= 8) score += 1;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score += 1;

    const levels = [
      { label: "Weak", color: "bg-red-400", text: "text-red-300" },
      { label: "Fair", color: "bg-amber-400", text: "text-amber-300" },
      { label: "Good", color: "bg-cyan-400", text: "text-cyan-300" },
      { label: "Strong", color: "bg-emerald-400", text: "text-emerald-300" },
    ];

    const safeIndex = Math.max(0, Math.min(score - 1, 3));
    return {
      score,
      level: levels[safeIndex],
    };
  }, [form.password]);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setGoogleLoading(true);
      const res = await fetch("/api/auth/google/callback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: credentialResponse.credential,
        }),
        credentials: "include",
        cache: "no-store",
      });

      const data = await res.json();

      if (data.success) {
        sessionStorage.setItem(TAB_SESSION_KEY, String(Date.now()));
        toastSuccess("Account created successfully!");
        router.replace("/dashboard");
        router.refresh();
      } else {
        toastError(data.message || "Signup failed");
      }
    } catch (error) {
      console.error("Google signup error:", error);
      toastError("Signup failed");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleError = () => {
    toastError("Google signup failed");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!acceptTerms) {
      toastError("Please accept the Terms and Privacy Policy");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(form),
      credentials: "include",
      cache: "no-store",
    });
  
    const data = await res.json();
  
    if (data.success) {
      sessionStorage.setItem(TAB_SESSION_KEY, String(Date.now()));
      toastSuccess("Account created successfully!");
      router.replace("/dashboard");
      router.refresh();
    } else {
      toastError(data.message || "Signup failed");
    }
    setLoading(false);
  };

  return (
    <div className="landing-reveal auth-3d-stage relative min-h-[calc(100vh-84px)] overflow-hidden bg-[radial-gradient(circle_at_10%_10%,#143b5d_0%,#081526_45%,#02060f_100%)] text-slate-100">
      <div className="auth-aurora auth-aurora-one" />
      <div className="auth-aurora auth-aurora-two" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] bg-size-[72px_72px] opacity-25" />
      <div className="auth-3d-grid grid min-h-[calc(100vh-84px)] lg:grid-cols-2">
        <section className="auth-3d-panel auth-3d-panel-left relative bg-[linear-gradient(115deg,rgba(22,66,122,0.18),rgba(8,19,38,0.88)_38%,rgba(2,8,18,0.98))] px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(56,189,248,0.2),transparent_42%),radial-gradient(circle_at_70%_35%,rgba(37,99,235,0.18),transparent_48%)]" />

          <div className="relative z-10 flex h-full flex-col">
            <div className="mt-6 max-w-lg">
              <p className={`${bodyFont.className} text-xs uppercase tracking-[0.18em] text-indigo-300`}>Competition Portfolio Platform</p>
              <h1 className={`${headingFont.className} mt-3 text-3xl font-bold leading-tight text-slate-100 sm:text-4xl lg:text-[2.65rem]`}>
                Build proof,
                <span className="block bg-linear-to-r from-indigo-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">before claims,</span>
                <span className="block text-slate-100">before interviews.</span>
              </h1>
              <p className={`${bodyFont.className} mt-3 max-w-md text-sm leading-relaxed text-slate-300/80 sm:text-base`}>
                Create your public competition record with projects, results, and credibility signals recruiters can verify.
              </p>
            </div>

            <div className="mt-5 space-y-2.5 sm:mt-6">
              <article className="auth-3d-card rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>One verified profile</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>Competitions, roles, and outcomes in one place</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-semibold text-cyan-200`}>New</span>
                </div>
              </article>

              <article className="auth-3d-card rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>Track every milestone</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>Problem solved, stack used, impact delivered</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-indigo-400/15 px-3 py-1 text-xs font-semibold text-indigo-200`}>Live</span>
                </div>
              </article>

              <article className="auth-3d-card rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>Share with confidence</p>
                    <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>A clean portfolio link for shortlisting</p>
                  </div>
                  <span className={`${bodyFont.className} shrink-0 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200`}>Ready</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="auth-3d-panel auth-3d-panel-right flex items-center bg-[#060e20]/55 px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <form onSubmit={handleSubmit} className="auth-3d-form w-full">
            <div className="auth-3d-tabs inline-flex w-full max-w-xl overflow-hidden rounded-full border border-indigo-500/20 bg-[#080f20]/60 p-1">
              <Link
                href="/auth/login"
                className={`${bodyFont.className} auth-3d-button flex-1 rounded-full px-4 py-2 text-center text-sm font-semibold text-slate-400 transition hover:text-slate-200`}
              >
                Log in
              </Link>
              <button
                type="button"
                className={`${bodyFont.className} auth-3d-button flex-1 rounded-full bg-linear-to-r from-indigo-500 to-indigo-400 px-4 py-2 text-sm font-semibold text-white`}
              >
                Create account
              </button>
            </div>

            <div>
              <p className={`${bodyFont.className} mt-6 text-xs uppercase tracking-[0.2em] text-indigo-300`}>// Create Account</p>
              <h2 className={`${headingFont.className} mt-2 text-3xl font-bold leading-tight text-white sm:text-[2rem]`}>Join<br />RecordHub</h2>
              <p className={`${bodyFont.className} mt-2 text-base text-slate-400`}>Start building your competition portfolio in minutes.</p>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className={`${bodyFont.className} mb-2 block text-xs font-semibold tracking-[0.14em] text-slate-400`}>
                  FULL NAME
                </label>
                <div className="auth-3d-input flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0a1023]/90 px-4 py-2.5 focus-within:border-indigo-400/70">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-slate-500" aria-hidden="true">
                    <circle cx="12" cy="8" r="3.3" />
                    <path d="M4.5 19.5a7.5 7.5 0 0 1 15 0" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Enter Your Full Name"
                    className={`${bodyFont.className} w-full bg-transparent text-[0.95rem] text-slate-100 placeholder:text-slate-500 focus:outline-none`}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={`${bodyFont.className} mb-2 block text-xs font-semibold tracking-[0.14em] text-slate-400`}>
                  EMAIL
                </label>
                <div className="auth-3d-input flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0a1023]/90 px-4 py-2.5 focus-within:border-indigo-400/70">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-slate-500" aria-hidden="true">
                    <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                    <path d="m4.5 7 7.5 6 7.5-6" />
                  </svg>
                  <input
                    type="email"
                    placeholder="Enter Your Email"
                    className={`${bodyFont.className} w-full bg-transparent text-[0.95rem] text-slate-100 placeholder:text-slate-500 focus:outline-none`}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={`${bodyFont.className} mb-2 block text-xs font-semibold tracking-[0.14em] text-slate-400`}>
                  PASSWORD
                </label>
                <div className="auth-3d-input flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0a1023]/90 px-4 py-2.5 focus-within:border-indigo-400/70">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-slate-500" aria-hidden="true">
                    <rect x="4" y="10" width="16" height="10" rx="2.5" />
                    <path d="M8 10V7.8a4 4 0 1 1 8 0V10" />
                  </svg>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a Password"
                    className={`${bodyFont.className} w-full bg-transparent text-[0.95rem] text-slate-100 placeholder:text-slate-500 focus:outline-none`}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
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

                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className={`${bodyFont.className} text-xs tracking-[0.08em] text-slate-400`}>PASSWORD STRENGTH</p>
                    <p className={`${bodyFont.className} text-xs font-semibold ${form.password ? passwordStrength.level.text : "text-slate-500"}`}>
                      {form.password ? passwordStrength.level.label : "-"}
                    </p>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 1, 2, 3].map((bar) => (
                      <span
                        key={bar}
                        className={`h-2 rounded-full ${bar < passwordStrength.score ? passwordStrength.level.color : "bg-slate-700"} transition-colors`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <label className={`${bodyFont.className} flex items-start gap-3 rounded-xl border border-slate-700/70 bg-[#0a1023]/70 px-3 py-2.5 text-sm text-slate-300`}>
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-500 bg-transparent accent-indigo-500"
                  required
                />
                <span>
                  I agree to the Terms of Service and Privacy Policy.
                </span>
              </label>

              <button
                disabled={loading}
                className={`${bodyFont.className} auth-3d-button mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-indigo-500 to-indigo-400 px-6 py-3 text-lg font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 ${loading ? "animate-pulse" : ""}`}
              >
                {loading ? "Creating account..." : "Create account ->"}
              </button>

              <div className="flex items-center gap-3 pt-1 text-slate-500">
                <span className="h-px flex-1 bg-slate-700/80" />
                <span className={`${bodyFont.className} text-sm`}>or continue with Google</span>
                <span className="h-px flex-1 bg-slate-700/80" />
              </div>

              <div className="flex w-full justify-center rounded-2xl">
                <GoogleLoginButton
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  width="370"
                  size="large"
                />
              </div>
            </div>

            <p className={`${bodyFont.className} mt-6 text-center text-base text-slate-400`}>
              Already have an account?{" "}
              <Link href="/auth/login" className={`${bodyFont.className} font-semibold text-indigo-300 hover:text-indigo-200`}>
                Sign in →
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}