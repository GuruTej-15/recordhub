"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { bodyFont } from "@/lib/typography";

function SidebarIcon({ children }) {
  return (
    <span className="inline-flex h-4 w-4 items-center justify-center text-slate-400">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        {children}
      </svg>
    </span>
  );
}

function navClass(active) {
  return `${bodyFont.className} flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[0.8rem] font-semibold transition ${
    active
      ? "bg-indigo-500/20 text-indigo-100"
      : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
  }`;
}

export default function SidebarNavLinksClient({ userId, achievementCount }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sharePanel = searchParams.get("panel") === "share";

  const isActive = {
    dashboard: pathname === "/dashboard",
    addEntry: pathname === "/dashboard/add" || pathname.startsWith("/dashboard/add/"),
    profile: pathname.startsWith("/profile") && !pathname.startsWith("/profile/edit") && !sharePanel,
    analytics: pathname.startsWith("/analytics"),
    achievements: pathname.startsWith("/achievements"),
    timeline: pathname === "/dashboard/view-all" || pathname.startsWith("/dashboard/view-all/"),
    settings: pathname === "/profile/edit" || pathname.startsWith("/profile/edit/"),
    share: pathname.startsWith("/profile") && sharePanel,
  };

  return (
    <>
      <p className={`${bodyFont.className} mb-1.5 px-2 text-[0.62rem] uppercase tracking-[0.16em] text-slate-500`}>Main</p>

      <div className="space-y-1">
        <Link href="/dashboard" className={navClass(isActive.dashboard)}>
          <SidebarIcon>
            <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
            <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
            <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
            <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
          </SidebarIcon>
          Dashboard
        </Link>

        <Link href="/dashboard/add" className={navClass(isActive.addEntry)}>
          <SidebarIcon>
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </SidebarIcon>
          Add Entry
        </Link>

        <Link href={`/profile/${userId || "123"}`} className={`${navClass(isActive.profile)} justify-between`}>
          <span className="inline-flex items-center gap-2">
            <SidebarIcon>
              <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
              <path d="M4 20a8 8 0 0 1 16 0" />
            </SidebarIcon>
            My Profile
          </span>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[0.52rem] font-bold uppercase tracking-[0.08em] text-emerald-300">
            Live
          </span>
        </Link>
      </div>

      <p className={`${bodyFont.className} mt-4 mb-1.5 px-2 text-[0.62rem] uppercase tracking-[0.16em] text-slate-500`}>Insights</p>

      <div className="space-y-1">
        <Link href="/analytics" className={navClass(isActive.analytics)}>
          <SidebarIcon>
            <path d="M4 18 10 12l4 3 6-7" />
            <path d="M20 11V8h-3" />
          </SidebarIcon>
          Analytics
        </Link>

        <Link href="/achievements" className={`${navClass(isActive.achievements)} justify-between`}>
          <span className="inline-flex items-center gap-2">
            <SidebarIcon>
              <path d="m12 3 2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L3.5 9.2l5.9-.9L12 3Z" />
            </SidebarIcon>
            Achievements
          </span>
          <span className="inline-flex min-w-4.5 items-center justify-center rounded-full bg-indigo-500 px-1.5 text-[0.62rem] font-bold text-white">
            {achievementCount}
          </span>
        </Link>

        <Link href="/dashboard/view-all" className={navClass(isActive.timeline)}>
          <SidebarIcon>
            <path d="M6 6h12" />
            <path d="M6 12h12" />
            <path d="M6 18h12" />
          </SidebarIcon>
          Timeline
        </Link>
      </div>

      <p className={`${bodyFont.className} mt-4 mb-1.5 px-2 text-[0.62rem] uppercase tracking-[0.16em] text-slate-500`}>Account</p>

      <div className="space-y-1">
        <Link href="/profile/edit" className={navClass(isActive.settings)}>
          <SidebarIcon>
            <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
            <path d="M19.4 15a1.8 1.8 0 0 0 .4 2l.1.1a2 2 0 0 1 0 2.8 2 2 0 0 1-2.8 0l-.1-.1a1.8 1.8 0 0 0-2-.4 1.8 1.8 0 0 0-1 1.7V21a2 2 0 0 1-4 0v-.2a1.8 1.8 0 0 0-1-1.7 1.8 1.8 0 0 0-2 .4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.8 1.8 0 0 0 .4-2 1.8 1.8 0 0 0-1.7-1H3a2 2 0 1 1 0-4h.2a1.8 1.8 0 0 0 1.7-1 1.8 1.8 0 0 0-.4-2l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1a1.8 1.8 0 0 0 2 .4 1.8 1.8 0 0 0 1-1.7V3a2 2 0 1 1 4 0v.2a1.8 1.8 0 0 0 1 1.7 1.8 1.8 0 0 0 2-.4l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1.8 1.8 0 0 0-.4 2 1.8 1.8 0 0 0 1.7 1H21a2 2 0 0 1 0 4h-.2a1.8 1.8 0 0 0-1.7 1Z" />
          </SidebarIcon>
          Settings
        </Link>

        <Link href={`/profile/${userId || "123"}?panel=share`} className={navClass(isActive.share)}>
          <SidebarIcon>
            <circle cx="6" cy="12" r="2.2" />
            <circle cx="18" cy="6" r="2.2" />
            <circle cx="18" cy="18" r="2.2" />
            <path d="M8 11l8-4" />
            <path d="M8 13l8 4" />
          </SidebarIcon>
          Share Profile
        </Link>
      </div>
    </>
  );
}
