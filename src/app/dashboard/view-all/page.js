import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import AllCompetitionsClient from "@/components/AllCompetitionsClient";
import { bodyFont, headingFont } from "@/lib/typography";

export default function ViewAllCompetitionsPage() {
  return (
    <div className="flex min-h-[calc(100vh-73px)] bg-[#040a18] text-slate-100">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <section className="mb-6 overflow-hidden rounded-3xl border border-slate-700/70 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.18),rgba(9,16,36,0.85)_45%,rgba(2,6,23,0.95)_75%)] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className={`${bodyFont.className} text-xs uppercase tracking-[0.2em] text-cyan-300`}>Competition Hub</p>
              <h1 className={`${headingFont.className} mt-2 text-3xl font-bold text-white`}>View Your All Competitions</h1>
            </div>

            <Link
              href="/dashboard"
              className={`${bodyFont.className} rounded-xl border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-400`}
            >
              Back to Dashboard
            </Link>
          </div>
        </section>

        <AllCompetitionsClient />
      </main>
    </div>
  );
}
