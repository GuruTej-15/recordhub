import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { bodyFont, headingFont } from "@/lib/typography";

const DashboardClient = dynamic(() => import("@/components/DashboardClient"), {
  loading: () => (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-32 animate-pulse rounded-2xl border border-slate-800/80 bg-slate-900/50" />
      ))}
    </div>
  ),
});

function SidebarFallback() {
  return <aside className="hidden h-[calc(100vh-73px)] w-56 shrink-0 border-r border-slate-800 bg-[#080f1e] lg:block" aria-hidden="true" />;
}

async function getDashboardUserName() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return "User";

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const name = String(decoded?.name || "").trim();
    return name || "User";
  } catch {
    return "User";
  }
}

export default async function Dashboard() {
  const userName = await getDashboardUserName();
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="flex min-h-[calc(100vh-73px)] bg-[#040a18] text-slate-100">
      <Suspense fallback={<SidebarFallback />}>
        <Sidebar />
      </Suspense>

      <div className="flex-1">
        <section className="border-b border-slate-800/80 bg-[#0b1222]/90 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className={`${headingFont.className} text-2xl font-bold text-white`}>Dashboard</h2>

            <div>
              <Link
                href="/dashboard/add"
                className={`${bodyFont.className} inline-flex h-10 items-center rounded-xl bg-indigo-500 px-4 text-sm font-semibold text-white transition hover:bg-indigo-400`}
              >
                + Add Competition
              </Link>
            </div>
          </div>
        </section>

        <div className="p-4 sm:p-6 lg:p-8">
        <section className="mb-6 overflow-hidden rounded-3xl border border-slate-700/70 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.25),rgba(9,16,36,0.8)_40%,rgba(2,6,23,0.95)_75%)] p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className={`${headingFont.className} text-3xl font-bold text-white sm:text-4xl`}>
                Welcome back, {userName}
              </h1>
              <p className={`${bodyFont.className} mt-2 max-w-2xl text-sm text-slate-300 sm:text-base`}>
                Track entries, outcomes, deadlines, and insights in one professional workspace.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#141c31]/70 px-3.5 py-2.5 text-slate-300">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                <path d="M8 3.5v3" />
                <path d="M16 3.5v3" />
                <path d="M3.5 9.5h17" />
              </svg>
              <span className={`${bodyFont.className} text-sm`}>{todayLabel}</span>
            </div>
          </div>
        </section>

        <DashboardClient />
        </div>
      </div>
    </div>
  );
}