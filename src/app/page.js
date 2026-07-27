import Link from "next/link";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { bodyFont, headingFont } from "@/lib/typography";

export const dynamic = "force-dynamic";

const steps = [
  "Create your account and profile",
  "Add competitions with outcomes and proof",
  "Monitor progress through dashboard analytics",
  "Share your profile as your achievement portfolio",
];

const hackathonTickerItems = [
  { name: "Smart India Hackathon Winner", dot: "bg-indigo-400" },
  { name: "ICPC Amritapuri Finalist", dot: "bg-emerald-400" },
  { name: "HackIIIT Finalist", dot: "bg-amber-300" },
  { name: "Flipkart GRiD Semifinalist", dot: "bg-cyan-400" },
  { name: "Microsoft Imagine Cup Semifinalist", dot: "bg-cyan-300" },
  { name: "MLH Global Hack Winner", dot: "bg-yellow-300" },
  { name: "CodeChef Long Challenge Top 100", dot: "bg-pink-400" },
  { name: "HackMIT Participant", dot: "bg-violet-400" },
];

const proofStats = [
  {
    value: "12K+",
    description: "students building proof-based portfolios",
    insight: "growing daily",
    insightClass: "text-indigo-400",
  },
  {
    value: "48K+",
    description: "competition entries documented",
    insight: "with full problem records",
    insightClass: "text-cyan-300",
  },
  {
    value: "3.2K+",
    description: "hackathons tracked across India",
    insight: "SIH · ICPC · HackMIT and more",
    insightClass: "text-amber-200",
  },
  {
    value: "94%",
    description: "users got recruiter views within 30 days",
    insight: "after joining RecordHub",
    insightClass: "text-pink-300",
  },
];

async function getHomeAuthState() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return {
      isAuthenticated: false,
      userId: "",
    };
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded?.userId ? String(decoded.userId) : "";

    if (!userId) {
      return {
        isAuthenticated: false,
        userId: "",
      };
    }

    return {
      isAuthenticated: true,
      userId,
    };
  } catch {
    return {
      isAuthenticated: false,
      userId: "",
    };
  }
}

export default async function Home() {
  const { isAuthenticated, userId } = await getHomeAuthState();

  return (
    <main className={`min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_12%_16%,#101129_0%,#050815_26%,#02040b_60%,#010208_100%)] text-slate-100`}>
      <section className="relative overflow-hidden px-4 pb-22 pt-20 sm:px-6 lg:px-8 lg:pb-26 lg:pt-28">
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(70,65,198,0.03)_0,rgba(70,65,198,0.03)_1px,transparent_1px,transparent_30px)] opacity-10" />
        <div className="pointer-events-none absolute -left-20 top-24 h-48 w-48 rounded-full bg-indigo-500/8" />
        <div className="pointer-events-none absolute right-4 top-20 h-40 w-40 rounded-full bg-cyan-500/8" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1fr_minmax(390px,540px)] lg:gap-14">
          <div className="space-y-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-500/35 bg-indigo-500/10 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
              Competition Portfolio Platform
            </p>

            <h1 className={`${headingFont.className} max-w-xl leading-[0.94] text-white`}>
              <span className="block text-5xl font-extrabold sm:text-6xl lg:text-7xl">Your record,</span>
              <span className="mt-2 block bg-linear-to-r from-indigo-400 via-blue-400 to-cyan-300 bg-clip-text text-5xl font-extrabold text-transparent sm:text-6xl lg:text-7xl">
                your proof.
              </span>
              <span className="hero-story-line mt-1 block text-5xl font-medium sm:text-6xl lg:text-7xl">Your story.</span>
            </h1>

            <p className={`${bodyFont.className} max-w-xl text-[1.05rem] leading-relaxed text-slate-500 sm:text-[1.08rem]`}>
              Stop saying "I participated." Start showing what you built, solved,
              and learned in one professional portfolio that speaks louder
              than any resume line.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/dashboard"
                    className={`${bodyFont.className} button-pop inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-8 py-3.5 text-base font-extrabold text-slate-900 transition hover:bg-white`}
                  >
                    Go to dashboard
                    <span aria-hidden="true">-&gt;</span>
                  </Link>
                  <Link
                    href={userId ? `/profile/${userId}` : "/dashboard"}
                    className={`${bodyFont.className} link-slide inline-flex items-center gap-2 text-lg font-medium text-slate-500 transition hover:text-slate-200`}
                  >
                    View my profile
                    <span aria-hidden="true">-&gt;</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/signup"
                    className={`${bodyFont.className} button-pop inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-8 py-3.5 text-base font-extrabold text-slate-900 transition hover:bg-white`}
                  >
                    Start building
                    <span aria-hidden="true">-&gt;</span>
                  </Link>
                  <Link
                    href="/auth/login"
                    className={`${bodyFont.className} link-slide inline-flex items-center gap-2 text-lg font-medium text-slate-500 transition hover:text-slate-200`}
                  >
                    See a live profile
                    <span aria-hidden="true">-&gt;</span>
                  </Link>
                </>
              )}
            </div>

            <div className="pt-5">
              <div className="flex items-center gap-4">
                <div className="flex -space-x-2">
                  {[
                    { label: "A", color: "from-indigo-500 to-blue-400" },
                    { label: "G", color: "from-blue-500 to-cyan-400" },
                    { label: "R", color: "from-cyan-500 to-emerald-400" },
                    { label: "S", color: "from-indigo-500 to-violet-500" },
                    { label: "+", color: "from-sky-500 to-cyan-400" },
                  ].map((item) => (
                    <span
                      key={item.label}
                      className={`avatar-pop inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#091323] bg-linear-to-br ${item.color} text-xs font-bold text-white`}
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
                <p className={`${bodyFont.className} text-sm text-slate-600`}>
                  Trusted by students from IIIT, NIT, LPU, VIT, BITS and more
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="hero-floating-badge left-6 -top-5 rounded-full border border-amber-300/35 bg-amber-300/10 px-4 py-2 text-xs font-semibold text-amber-100 shadow-[0_14px_32px_-20px_rgba(251,191,36,0.8)]">
              🏆 SIH Winner
            </div>
            <div className="hero-floating-badge hero-floating-badge-delayed -left-10 bottom-2 rounded-full border border-emerald-300/35 bg-emerald-300/10 px-4 py-2 text-xs font-semibold text-emerald-100 shadow-[0_14px_32px_-20px_rgba(16,185,129,0.8)]">
              📈 +18% win rate this quarter
            </div>
            <div className="hero-floating-badge right-2 top-18 rounded-full border border-indigo-300/35 bg-indigo-300/10 px-3 py-1.5 text-[0.68rem] font-semibold text-indigo-100 shadow-[0_14px_32px_-20px_rgba(129,140,248,0.8)]">
              ⚡ Profile strength: High
            </div>
            <div className="hero-floating-badge hero-floating-badge-delayed right-6 -bottom-4 rounded-full border border-cyan-300/35 bg-cyan-300/10 px-3 py-1.5 text-[0.68rem] font-semibold text-cyan-100 shadow-[0_14px_32px_-20px_rgba(34,211,238,0.8)]">
              🧠 Skill depth verified
            </div>

            <div className="hero-preview-card group rounded-4xl border border-indigo-400/24 bg-[linear-gradient(145deg,rgba(11,16,34,0.97),rgba(8,13,29,0.95))] p-5 shadow-[0_36px_70px_-42px_rgba(68,65,221,0.68)] sm:p-6">
              <p className="text-[0.65rem] uppercase tracking-[0.3em] text-indigo-300">Live Dashboard Preview</p>
              <h2 className={`${headingFont.className} mt-3 text-3xl font-bold text-slate-100`}>Your Performance Cockpit</h2>

              <div className="mt-6">
                <div className="mb-3 flex h-18 items-end gap-2">
                  {[26, 22, 19, 32, 20, 44].map((height, index) => (
                    <span
                      key={index}
                      className={`w-full rounded-md ${index >= 3 ? "bg-linear-to-b from-indigo-400 to-indigo-700" : "bg-slate-800"}`}
                      style={{ height: `${height}px` }}
                    />
                  ))}
                </div>
                <div className="mb-5 flex justify-between text-[0.64rem] text-slate-600">
                  <span>Oct</span>
                  <span>Nov</span>
                  <span>Dec</span>
                  <span>Jan</span>
                  <span>Feb</span>
                  <span>Mar</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="hover-lift hover-glow-indigo rounded-2xl border border-white/7 bg-[#111a35]/80 p-4">
                    <p className="text-xs text-slate-500">Competitions</p>
                    <p className="mt-1 text-4xl font-bold text-indigo-300">42</p>
                  </div>
                  <div className="hover-lift hover-glow-cyan rounded-2xl border border-white/7 bg-[#111a35]/80 p-4">
                    <p className="text-xs text-slate-500">Certificates</p>
                    <p className="mt-1 text-4xl font-bold text-emerald-300">17</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-indigo-400/18 bg-indigo-500/8 px-4 py-2.5 text-sm text-slate-300">
                  <span className="truncate">Smart India Hackathon</span>
                  <span className="rounded-full border border-amber-300/35 bg-amber-300/10 px-2 py-0.5 text-xs font-semibold text-amber-100">Winner</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cv-auto landing-reveal-delayed relative border-y border-white/8 py-5">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-linear-to-r from-[#03050c] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-28 bg-linear-to-l from-[#03050c] to-transparent" />
        <div className="ticker-track flex min-w-max items-center gap-16 px-10">
          {[...hackathonTickerItems, ...hackathonTickerItems].map((item, index) => (
            <div key={`${item.name}-${index}`} className={`${bodyFont.className} ticker-item inline-flex items-center gap-2 text-[1rem] text-slate-500`}>
              <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
              <span className="whitespace-nowrap">{item.name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="cv-auto landing-reveal-delayed px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-none border border-white/6 bg-[#02060e]/92 shadow-[0_30px_70px_-48px_rgba(0,0,0,0.95)]">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-r from-indigo-300/16 via-indigo-300/8 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-emerald-300/14 via-emerald-300/7 to-transparent" />
          <div className="grid md:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-white/6">
            {proofStats.map((item, index) => (
              <article
                key={item.value}
                className={`hover-lift hover-glow-indigo px-8 py-12 md:px-10 md:py-12 ${index < proofStats.length - 1 ? "border-b border-white/6 md:border-b-0 xl:border-r xl:border-white/6" : ""}`}
              >
                <p className={`${headingFont.className} text-5xl font-extrabold leading-none text-slate-50 sm:text-6xl`}>{item.value}</p>
                <p className={`${bodyFont.className} mt-5 max-w-60 text-lg leading-snug text-slate-500/90`}>{item.description}</p>
                <p className={`${bodyFont.className} mt-5 text-[1.02rem] font-semibold ${item.insightClass}`}>{item.insight}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="cv-auto landing-reveal-delayed px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-9 text-center">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-indigo-400">What You Get</p>
            <h2 className={`${headingFont.className} mx-auto mt-2 max-w-3xl text-4xl font-extrabold leading-tight text-slate-100 sm:text-5xl`}>
              Everything to prove
              <span className="block">
                your skills are <span className="hero-story-line text-[0.95em]">real</span>
              </span>
            </h2>
            <p className={`${bodyFont.className} mx-auto mt-4 max-w-2xl text-[1.02rem] text-slate-500`}>
              Not just another portfolio. Proof-based, structured, and built for serious students.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-12">
            <article className="hover-lift hover-glow-indigo rounded-3xl border border-white/9 bg-[#050a16]/92 p-5 md:p-6 xl:col-span-5">
              <p className="text-[0.62rem] uppercase tracking-[0.28em] text-slate-600">01 · Timeline</p>
              <div className="mt-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">▤</div>
              <h3 className={`${headingFont.className} mt-4 text-3xl font-bold text-slate-100`}>Every competition, one clean record.</h3>
              <p className={`${bodyFont.className} mt-3 text-[0.98rem] leading-relaxed text-slate-500`}>
                Full history, problems, solutions, teams, outcomes in a structured timeline.
              </p>

              <div className="mt-5 space-y-2.5 rounded-2xl border border-white/8 bg-[#0b1123]/85 p-3.5">
                {[
                  { name: "Smart India Hackathon", tag: "Winner", tone: "text-amber-200 border-amber-300/30 bg-amber-300/10" },
                  { name: "HackIIIT Hyderabad", tag: "Runner-up", tone: "text-indigo-200 border-indigo-300/30 bg-indigo-300/10" },
                  { name: "ICPC Amritapuri", tag: "Finalist", tone: "text-slate-300 border-slate-400/25 bg-slate-400/8" },
                ].map((item) => (
                  <div key={item.name} className="motion-smooth hover:border-indigo-300/25 flex items-center justify-between rounded-xl border border-white/8 bg-[#070d1d] px-3 py-2.5">
                    <span className={`${bodyFont.className} truncate pr-2 text-[0.88rem] font-medium text-slate-200`}>{item.name}</span>
                    <span className={`${bodyFont.className} rounded-full border px-2 py-0.5 text-[0.66rem] font-semibold ${item.tone}`}>{item.tag}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="hover-lift hover-glow-cyan rounded-3xl border border-white/9 bg-[#050a16]/92 p-5 md:p-6 xl:col-span-4">
              <p className="text-[0.62rem] uppercase tracking-[0.28em] text-slate-600">02 · Analytics</p>
              <div className="mt-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">✓</div>
              <h3 className={`${headingFont.className} mt-4 text-3xl font-bold text-slate-100`}>Know exactly how you&apos;re improving.</h3>
              <p className={`${bodyFont.className} mt-3 text-[0.98rem] leading-relaxed text-slate-500`}>
                Win rates, domain analysis, performance score from your real data.
              </p>

              <div className="mt-5 space-y-3">
                {[
                  { label: "Win rate", value: "68%", width: "w-[68%]", color: "from-indigo-400 to-indigo-600" },
                  { label: "Docs", value: "89%", width: "w-[89%]", color: "from-cyan-300 to-emerald-400" },
                  { label: "Learning", value: "67%", width: "w-[67%]", color: "from-amber-300 to-amber-500" },
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="mb-1 flex items-center justify-between text-[0.78rem] text-slate-500">
                      <span>{metric.label}</span>
                      <span>{metric.value}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800">
                      <div className={`h-1.5 rounded-full bg-linear-to-r ${metric.color} ${metric.width}`} />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="hover-lift hover-glow-indigo rounded-3xl border border-white/9 bg-[#050a16]/92 p-5 md:p-6 xl:col-span-3">
              <p className="text-[0.62rem] uppercase tracking-[0.28em] text-slate-600">03 · Profile</p>
              <div className="mt-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">➜</div>
              <h3 className={`${headingFont.className} mt-4 text-3xl font-bold text-slate-100`}>One link. Full story.</h3>
              <p className={`${bodyFont.className} mt-3 text-[0.98rem] leading-relaxed text-slate-500`}>
                Your shareable portfolio URL, paste anywhere.
              </p>
              <div className="mt-6 rounded-xl border border-white/8 bg-[#0b1123] px-3 py-2.5">
                <p className={`${bodyFont.className} text-[0.82rem] text-indigo-300`}>recordhub.vercel.app/@you</p>
              </div>
            </article>

            <article className="hover-lift hover-glow-cyan rounded-3xl border border-white/9 bg-[#050a16]/92 p-5 md:p-6 xl:col-span-4">
              <p className="text-[0.62rem] uppercase tracking-[0.28em] text-slate-600">04 · Unique</p>
              <div className="mt-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300">A</div>
              <h3 className={`${headingFont.className} mt-4 text-3xl font-bold text-slate-100`}>Learning outcomes, your actual USP.</h3>
              <p className={`${bodyFont.className} mt-3 text-[0.98rem] leading-relaxed text-slate-500`}>
                Problem → Solution → Learning format makes your profile unforgettable to recruiters.
              </p>

              <div className="mt-5 space-y-2">
                <p className={`${bodyFont.className} rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-3 py-2 text-[0.8rem] text-emerald-300`}>
                  ✓ Learnt: Async architecture under pressure
                </p>
                <p className={`${bodyFont.className} rounded-lg border border-cyan-500/25 bg-cyan-500/8 px-3 py-2 text-[0.8rem] text-cyan-300`}>
                  ✓ Learnt: ML model deployment at scale
                </p>
              </div>
            </article>

            <article className="hover-lift hover-glow-indigo rounded-3xl border border-white/9 bg-[#050a16]/92 p-5 md:p-6 xl:col-span-4">
              <p className="text-[0.62rem] uppercase tracking-[0.28em] text-slate-600">05 · Achievements</p>
              <div className="mt-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">☆</div>
              <h3 className={`${headingFont.className} mt-4 text-3xl font-bold text-slate-100`}>Earn badges. Show growth.</h3>
              <p className={`${bodyFont.className} mt-3 text-[0.98rem] leading-relaxed text-slate-500`}>
                Milestone badges unlock as you compete, document, and achieve.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { icon: "🏆", tone: "bg-amber-400/18 text-amber-200" },
                  { icon: "🎯", tone: "bg-fuchsia-400/18 text-fuchsia-200" },
                  { icon: "🔥", tone: "bg-emerald-400/18 text-emerald-200" },
                  { icon: "⚡", tone: "bg-indigo-400/18 text-indigo-200" },
                ].map((badge) => (
                  <span
                    key={badge.icon}
                    className={`avatar-pop inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/8 ${badge.tone}`}
                  >
                    {badge.icon}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="cv-auto landing-reveal-delayed px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-8 rounded-4xl border border-white/8 bg-[#050912]/88 p-6 md:grid-cols-[minmax(280px,0.95fr)_minmax(0,1.15fr)] md:p-8 lg:p-10">
          <div className="max-w-xl">
            <p className="text-xs uppercase tracking-[0.22em] text-indigo-400">How it works</p>
            <h2 className={`${headingFont.className} mt-3 text-4xl font-extrabold leading-tight text-white sm:text-5xl`}>
              From entry
              <span className="block">
                to <span className="hero-story-line">opportunity</span>
              </span>
            </h2>
            <p className={`${bodyFont.className} mt-5 max-w-md text-[0.98rem] leading-relaxed text-slate-500 sm:text-[1.02rem]`}>
              Your homepage should invite exploration. Your dashboard should convert effort into evidence.
              RecordHub is built exactly for that.
            </p>
          </div>

          <div className="relative pt-2">
            <div className="absolute left-4.75 top-0 bottom-0 w-px bg-linear-to-b from-indigo-500 via-cyan-400 to-emerald-400 opacity-70" />
            <ol className="space-y-6">
              {[
                { title: "Create your account and profile", description: "Set up your public page in under 2 minutes. Add your college, skills, and bio." },
                { title: "Log competitions with full context", description: "Problem statement, solution, tech stack, outcome, and what you learnt." },
                { title: "Watch your dashboard show your growth", description: "Win rate trends, participation streaks, tech depth — real data from your real work." },
                { title: "Share your profile as proof", description: "One link. Your full competition story. Paste it on your resume, LinkedIn, cold emails." },
              ].map((step, index) => (
                <li key={step.title} className="motion-smooth hover:translate-x-1 relative flex items-start gap-5 pl-0 md:pl-0">
                  <span className="relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0b1122] text-[0.72rem] font-semibold text-indigo-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-0.5">
                    <h3 className={`${bodyFont.className} text-[1.08rem] font-extrabold text-slate-100`}>{step.title}</h3>
                    <p className={`${bodyFont.className} mt-1.5 max-w-xl text-[0.95rem] leading-relaxed text-slate-500`}>
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="cv-auto landing-reveal-delayed px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-5 rounded-4xl border border-white/8 bg-[radial-gradient(circle_at_top_right,rgba(68,65,221,0.18),rgba(10,14,27,0.98)_58%)] p-7 text-center sm:text-left md:flex-row">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-cyan-200">Ready To Start</p>
            <h3 className={`${headingFont.className} mt-2 text-3xl font-extrabold text-white sm:text-4xl`}>
              Stop participating.
              <span className="block">
                Start <span className="hero-story-line">proving it.</span>
              </span>
            </h3>
          </div>

          <div className="flex flex-wrap gap-3">
            {!isAuthenticated ? (
              <Link
                href="/auth/signup"
                className={`${bodyFont.className} button-pop rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400`}
              >
                Create Account
              </Link>
            ) : null}
            <Link
              href="/dashboard"
              className={`${bodyFont.className} button-pop rounded-xl border border-slate-600 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-400`}
            >
              {isAuthenticated ? "Go to Dashboard" : "View Dashboard"}
            </Link>
          </div>
        </div>
      </section>

      <footer className="cv-auto border-t border-white/8 bg-[#030713]/70 px-4 pb-8 pt-10 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-cyan-500 to-emerald-500 text-xs font-extrabold text-white shadow-[0_10px_22px_-14px_rgba(45,212,191,0.9)]">
                RH
              </span>
              <div className="leading-tight">
                <p className={`${headingFont.className} text-lg font-bold text-slate-100`}>RecordHub</p>
                <p className={`${bodyFont.className} text-xs text-slate-500`}>Competition Portfolio</p>
              </div>
            </div>
            <p className={`${bodyFont.className} mt-4 max-w-sm text-sm leading-relaxed text-slate-500`}>
              Build a proof-based portfolio from your real work and make your growth visible to recruiters.
            </p>
            <Link
              href={isAuthenticated ? "/dashboard" : "/auth/signup"}
              className={`${bodyFont.className} button-pop mt-5 inline-flex items-center gap-2 rounded-lg border border-indigo-400/35 bg-indigo-500/15 px-4 py-2 text-sm font-semibold text-indigo-200 hover:border-indigo-300/50`}
            >
              {isAuthenticated ? "Open dashboard" : "Start your profile"}
              <span aria-hidden="true">-&gt;</span>
            </Link>
          </div>

          <div>
            <p className={`${bodyFont.className} mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400`}>Explore</p>
            <div className="flex flex-col gap-2 text-sm text-slate-500">
              <Link href="#features" className="link-slide hover:text-slate-200">Features</Link>
              <Link href="#how-it-works" className="link-slide hover:text-slate-200">How it works</Link>
              <Link href="/dashboard" className="link-slide hover:text-slate-200">Dashboard</Link>
              <Link href="/auth/login" className="link-slide hover:text-slate-200">Log in</Link>
            </div>
          </div>

          <div>
            <p className={`${bodyFont.className} mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400`}>Resources</p>
            <div className="flex flex-col gap-2 text-sm text-slate-500">
              <Link href="/analytics" className="link-slide hover:text-slate-200">Analytics</Link>
              <Link href="/achievements" className="link-slide hover:text-slate-200">Achievements</Link>
              <Link href="/profile/edit" className="link-slide hover:text-slate-200">Profile settings</Link>
              {isAuthenticated ? (
                <Link href="/dashboard" className="link-slide hover:text-slate-200">Dashboard</Link>
              ) : (
                <Link href="/auth/signup" className="link-slide hover:text-slate-200">Create account</Link>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 flex w-full max-w-7xl flex-col gap-2 border-t border-white/8 pt-4 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p className={`${bodyFont.className}`}>© {new Date().getFullYear()} RecordHub. All rights reserved.</p>
          <p className={`${bodyFont.className}`}>Built for serious students.</p>
        </div>
      </footer>
    </main>
  );
}