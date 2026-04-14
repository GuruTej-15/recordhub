"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toastError, toastSuccess } from "@/lib/toast-config";
import { bodyFont, headingFont } from "@/lib/typography";

function outcomeTone(outcomeType) {
  if (outcomeType === "win") {
    return {
      badge: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
      dot: "bg-emerald-400",
      heat: "podium",
      label: "Winner",
    };
  }

  if (outcomeType === "runner") {
    return {
      badge: "border-indigo-400/30 bg-indigo-500/15 text-indigo-200",
      dot: "bg-indigo-400",
      heat: "podium",
      label: "Runner-up",
    };
  }

  return {
    badge: "border-slate-500/40 bg-slate-700/30 text-slate-200",
    dot: "bg-slate-400",
    heat: "participated",
    label: "Participant",
  };
}

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function getMonthKey(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function calculateMonthlyStreak(monthSet) {
  if (monthSet.size === 0) return 0;

  const today = new Date();
  let year = today.getFullYear();
  let month = today.getMonth() + 1;
  let streak = 0;

  while (true) {
    const key = `${year}-${String(month).padStart(2, "0")}`;
    if (!monthSet.has(key)) break;
    streak += 1;

    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }

  return streak;
}

function buildHeatmapCells(competitions, basis = "created", mode = "activity", monthWindow = 7) {
  const now = new Date();
  const cells = [];

  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < monthWindow; col += 1) {
      const monthOffset = (monthWindow - 1) - col;
      const monthDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth();
      const weekStartDay = row * 7 + 1;
      const weekEndDay = row === 4 ? 31 : (row + 1) * 7;

      const sliceComps = competitions.filter((c) => {
        const sourceDate = basis === "deadline" ? c.deadline : c.createdAt;
        const date = new Date(sourceDate);
        if (Number.isNaN(date.getTime())) return false;
        if (date.getFullYear() !== year || date.getMonth() !== month) return false;
        const day = date.getDate();
        return day >= weekStartDay && day <= weekEndDay;
      });

      const winCount = sliceComps.filter((c) => c.outcomeType === "win").length;
      const runnerCount = sliceComps.filter((c) => c.outcomeType === "runner").length;
      const participantCount = sliceComps.filter((c) => c.outcomeType === "participant").length;
      const performanceScore = (winCount * 4) + (runnerCount * 2) + participantCount;

      let level = "none";
      let podiumCount = 0;
      if (sliceComps.length > 0) {
        podiumCount = sliceComps.filter((c) => c.outcomeType === "win" || c.outcomeType === "runner").length;
        if (mode === "performance") {
          level = performanceScore >= 7
            ? "elite"
            : performanceScore >= 3
            ? "podium"
            : "participated";
        } else {
          const hasPodium = podiumCount > 0;
          level = hasPodium ? "podium" : "participated";
        }
      }

      cells.push({
        key: `${year}-${month + 1}-${row}-${col}`,
        level,
        count: sliceComps.length,
        podiumCount,
        winCount,
        runnerCount,
        participantCount,
        performanceScore,
        monthLabel: monthDate.toLocaleDateString("en-US", { month: "short" }),
        weekLabel: `Week ${row + 1}`,
      });
    }
  }

  return cells;
}

function buildHeatmapMonthLabels(monthWindow = 7) {
  const now = new Date();
  return Array.from({ length: monthWindow }, (_, i) => {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - ((monthWindow - 1) - i), 1);
    return monthDate.toLocaleDateString("en-US", { month: "short" });
  });
}

function achievementCards(competitions, stats) {
  const monthSet = new Set();
  competitions.forEach((c) => {
    const key = getMonthKey(c.createdAt);
    if (key) monthSet.add(key);
  });

  const streakMonths = calculateMonthlyStreak(monthSet);

  return [
    {
      key: "first-entry",
      title: "First Entry",
      subtitle: "Logged your very first competition",
      unlocked: stats.total >= 1,
      iconKey: "target",
    },
    {
      key: "consistent-builder",
      title: "Consistent Builder",
      subtitle: "Track 10 competitions",
      unlocked: stats.total >= 10,
      iconKey: "calendar",
    },
    {
      key: "champion",
      title: "Champion",
      subtitle: "Win 3 competitions",
      unlocked: stats.wins >= 3,
      iconKey: "trophy",
    },
    {
      key: "certified",
      title: "Certified Talent",
      subtitle: "Attach 3 certificates",
      unlocked: stats.certificates >= 3,
      iconKey: "certificate",
    },
    {
      key: "streak",
      title: "Streak Builder",
      subtitle: "Active 3 consecutive months",
      unlocked: streakMonths >= 3,
      iconKey: "fire",
    },
    {
      key: "coming-soon",
      title: "Coming soon",
      subtitle: "More badges unlocking soon",
      unlocked: false,
      iconKey: "lock",
    },
  ];
}

function profileChecklist(user, competitions, stats) {
  const hasBio = Boolean(String(user.bio || "").trim());
  const hasCollege = Boolean(String(user.college || "").trim());
  const hasCustomProfileUrl = Boolean(user.hasCustomProfileUrl);
  const hasLearning = competitions.some((c) => Boolean(String(c.learning || "").trim()));
  const hasCertificate = stats.certificates > 0;

  const items = [
    { label: "Profile created", done: true, points: 10 },
    { label: "First competition logged", done: stats.total > 0, points: 10 },
    { label: "Add bio", done: hasBio, points: 10 },
    { label: "Add college", done: hasCollege, points: 10 },
    { label: "Set custom profile URL", done: hasCustomProfileUrl, points: 10 },
    { label: "Add learning outcomes", done: hasLearning, points: 25 },
    { label: "Upload certificate", done: hasCertificate, points: 25 },
  ];

  const score = Math.min(100, items.reduce((sum, item) => sum + (item.done ? item.points : 0), 0));

  return { items, score };
}

function MetaInfoItem({ icon, text }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-slate-600/70 bg-slate-900/35 px-3 py-1.5 text-slate-200">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-4 w-4 text-cyan-300"
        aria-hidden="true"
      >
        {icon}
      </svg>
      <span>{text}</span>
    </span>
  );
}

const iconCalendar = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M8 2v3M16 2v3M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
);
const iconPulse = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h4l2.2-4 3.6 8 2.2-4H21" />
);
const iconLocation = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-4.35 7-11a7 7 0 1 0-14 0c0 6.65 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
);
const iconCollege = (
  <path strokeLinecap="round" strokeLinejoin="round" d="m3 10 9-5 9 5-9 5-9-5Zm3 2.5V16c0 1.2 2.7 3 6 3s6-1.8 6-3v-3.5" />
);
const iconCompetition = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16v10H4zM8 4v3m8-3v3M8 17h8" />
);
const iconTrophy = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M8 4h8v3a4 4 0 0 1-8 0V4Zm-3 1h3v1a6 6 0 0 1-3 5V5Zm14 0h-3v1a6 6 0 0 0 3 5V5ZM12 14v4m-3 0h6" />
);
const iconCertificate = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h10a2 2 0 0 1 2 2v14l-4-2-3 2-3-2-4 2V5a2 2 0 0 1 2-2Z" />
);
const iconShare = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M14 9l-4 3 4 3M10 12h9M5 21h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2Z" />
);
const iconLink = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12a3 3 0 0 1 0-4.2l1.8-1.8a3 3 0 1 1 4.2 4.2L14 11m1 1a3 3 0 0 1 0 4.2l-1.8 1.8a3 3 0 1 1-4.2-4.2L10 13" />
);
const iconShield = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3Z" />
);
const iconStar = (
  <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3Z" />
);
const iconTimeline = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M4 8h6M14 12h6M4 16h6" />
);
const iconHighlights = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3Z" />
);
const iconHeatmap = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4zM16 16h4v4h-4z" />
);
const iconStack = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />
);
const iconStrength = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3Zm-3 9 2 2 4-4" />
);
const iconCheckCircle = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3" />
);
const iconPendingCircle = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 22a10 10 0 1 1 10-10" />
);
const iconOrganizer = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M4 21h16M6 21V8l6-4 6 4v13M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01" />
);
const iconRole = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m16 0h3m-1.5-7a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
);
const iconLearning = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
);
const iconGithub = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19c-4 1.2-4-2-6-2m12 4v-3.1a3.5 3.5 0 0 0-.9-2.5c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.1-.4-3.6 1.4a12.4 12.4 0 0 0-6.6 0C6 1.5 4.9 1.9 4.9 1.9a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.1 6.4 6.1 6.7a3.5 3.5 0 0 0-.9 2.5V21" />
);
const iconLinkedIn = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M8 11v5M8 8v.01M12 16v-5m0 0v-.5a2.5 2.5 0 0 1 5 0V16M4 4h16v16H4z" />
);
const iconGlobe = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M12 3a15.3 15.3 0 0 1 4 9 15.3 15.3 0 0 1-4 9 15.3 15.3 0 0 1-4-9 15.3 15.3 0 0 1 4-9Zm9 9a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
);
const iconTarget = (
  <>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
  </>
);
const iconFire = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3s2 2.5 2 5a3 3 0 1 1-6 0c0-2.2 1.4-4 2.7-5.3M12 21a6 6 0 0 0 6-6c0-3.1-1.8-5-3.4-6.5 0 0 .2 3-2.6 4.5-2.7 1.5-4-1-4-1S6 13 6 15a6 6 0 0 0 6 6Z" />
);
const iconBolt = (
  <path strokeLinecap="round" strokeLinejoin="round" d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
);

function InlineIcon({ icon, className = "h-4 w-4 text-cyan-300" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      {icon}
    </svg>
  );
}

function getAchievementIcon(iconKey) {
  if (iconKey === "target") return iconTarget;
  if (iconKey === "calendar") return iconCalendar;
  if (iconKey === "trophy") return iconTrophy;
  if (iconKey === "certificate") return iconCertificate;
  if (iconKey === "fire") return iconFire;
  if (iconKey === "lock") return iconPendingCircle;
  if (iconKey === "bolt") return iconBolt;
  return iconStar;
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071428]";

export default function ProfileDashboardClient({ user, competitions, stats, publicUrl, topSkills }) {
  const [filter, setFilter] = useState("all");
  const heatmapBasis = "created";
  const heatmapMode = "activity";
  const heatmapWindow = 6;
  const [animatedStrength, setAnimatedStrength] = useState(0);

  const socialLinks = useMemo(() => {
    const links = [
      { key: "github", label: "GitHub", href: String(user.githubUrl || "").trim(), icon: iconGithub },
      { key: "linkedin", label: "LinkedIn", href: String(user.linkedinUrl || "").trim(), icon: iconLinkedIn },
      { key: "website", label: "Website", href: String(user.websiteUrl || "").trim(), icon: iconGlobe },
    ];

    return links.filter((item) => Boolean(item.href));
  }, [user.githubUrl, user.linkedinUrl, user.websiteUrl]);

  const filteredTimeline = useMemo(() => {
    if (filter === "all") return competitions;
    return competitions.filter((c) => c.outcomeType === filter);
  }, [competitions, filter]);

  const heatmapCells = useMemo(
    () => buildHeatmapCells(competitions, heatmapBasis, heatmapMode, heatmapWindow),
    [competitions, heatmapBasis, heatmapMode, heatmapWindow]
  );
  const heatmapMonths = useMemo(() => buildHeatmapMonthLabels(heatmapWindow), [heatmapWindow]);
  const heatmapTotalEntries = useMemo(
    () => heatmapCells.reduce((sum, cell) => sum + cell.count, 0),
    [heatmapCells]
  );
  const heatmapPodiumEntries = useMemo(
    () => heatmapCells.reduce((sum, cell) => sum + cell.podiumCount, 0),
    [heatmapCells]
  );
  const achievements = useMemo(
    () => achievementCards(competitions, stats),
    [competitions, stats]
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const checklist = useMemo(() => profileChecklist(user, competitions, stats), [user, competitions, stats]);
  const completedChecklistCount = useMemo(
    () => checklist.items.filter((item) => item.done).length,
    [checklist.items]
  );

  useEffect(() => {
    setAnimatedStrength(0);
    const timer = setTimeout(() => setAnimatedStrength(checklist.score), 80);
    return () => clearTimeout(timer);
  }, [checklist.score]);

  const handleCopyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toastSuccess("Profile link copied");
    } catch {
      toastError("Unable to copy link");
    }
  };

  const handleLinkedInShare = () => {
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicUrl)}`;
    window.open(linkedInUrl, "_blank", "noopener,noreferrer");
    toastSuccess("Opened LinkedIn share in a new tab");
  };

  const handleGenericShare = async () => {
    const shareTitle = "RecordHub Competition Portfolio";
    const shareText = "Check out my competition portfolio on RecordHub";

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: publicUrl,
        });
        toastSuccess("Share sheet opened");
      } catch (error) {
        if (error?.name !== "AbortError") {
          toastError("Unable to open share sheet");
        }
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${publicUrl}`);
      toastSuccess("Share text copied to clipboard");
    } catch {
      toastError("Unable to copy share text");
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#18244d_0%,#071428_42%,#02060f_100%)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="overflow-hidden rounded-[28px] border border-cyan-700/30 bg-[linear-gradient(110deg,rgba(33,43,99,0.65),rgba(10,72,95,0.62)_50%,rgba(4,33,53,0.78))] p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt={user.name || "Profile avatar"}
                  width={96}
                  height={96}
                  unoptimized
                  className="h-20 w-20 rounded-full border border-cyan-300/50 object-cover shadow-2xl shadow-cyan-500/20 sm:h-24 sm:w-24"
                />
              ) : (
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-cyan-300/50 bg-linear-to-br from-indigo-500 to-cyan-400 text-4xl font-bold text-white sm:h-24 sm:w-24">
                  {user.initial}
                  <span className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full border-2 border-[#0b1633] bg-emerald-400" aria-hidden="true" />
                </div>
              )}

              <div>
                <h1 className={`${headingFont.className} text-4xl font-bold text-white`}>{user.name || "Unnamed User"}</h1>
                <div className={`${bodyFont.className} mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-200`}>
                  <span>{user.email || `@${user.handle}`}</span>
                  {user.isVerified ? (
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 text-emerald-200">
                      Verified
                    </span>
                  ) : null}
                </div>
                <div className={`${bodyFont.className} mt-3 flex flex-wrap items-center gap-2 text-sm`}>
                  <MetaInfoItem icon={iconCalendar} text={`Member since ${user.memberSince}`} />
                  {(() => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const hasRecentCompetition = competitions.some((c) => {
                      const compDate = new Date(c.createdAt);
                      compDate.setHours(0, 0, 0, 0);
                      return compDate.getTime() === today.getTime();
                    });
                    return hasRecentCompetition ? <MetaInfoItem icon={iconPulse} text="Active today" /> : null;
                  })()}
                  <MetaInfoItem icon={iconLocation} text={user.location || "India"} />
                  {user.college ? <MetaInfoItem icon={iconCollege} text={user.college} /> : null}
                </div>
                <p className={`${bodyFont.className} mt-4 max-w-2xl text-xl leading-relaxed text-slate-200`}>
                  {user.bio || "CSE student tracking every competition I enter. Building proof-based portfolio one hackathon at a time."}
                </p>
                {socialLinks.length > 0 ? (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {socialLinks.map((linkItem) => (
                      <a
                        key={linkItem.key}
                        href={linkItem.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${linkItem.label} profile`}
                        className={`${bodyFont.className} ${focusRing} inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/20`}
                      >
                        <InlineIcon icon={linkItem.icon} className="h-3.5 w-3.5 text-cyan-300" />
                        {linkItem.label}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="w-full space-y-4 lg:max-w-sm">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCopyProfileLink}
                  aria-label="Copy public profile link"
                  className={`${bodyFont.className} ${focusRing} flex-1 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20`}
                >
                  Copy link
                </button>
                <Link
                  href="/profile/edit"
                  aria-label="Edit your profile details"
                  className={`${bodyFont.className} ${focusRing} flex-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-center text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/20`}
                >
                  Edit profile
                </Link>
              </div>

              <article className="rounded-2xl border border-slate-500/35 bg-[#161d34]/85 p-5">
                <p className={`${bodyFont.className} text-xs uppercase tracking-[0.16em] text-indigo-300`}>Profile Snapshot</p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <p className={`${bodyFont.className} inline-flex items-center gap-2 rounded-lg border border-slate-700/70 bg-slate-900/25 px-3 py-2 text-sm text-slate-200`}>
                    <InlineIcon icon={iconCompetition} className="h-4 w-4 text-cyan-300" />
                    <span><span className="font-semibold text-cyan-300">{stats.total}</span> competitions</span>
                  </p>
                  <p className={`${bodyFont.className} inline-flex items-center gap-2 rounded-lg border border-slate-700/70 bg-slate-900/25 px-3 py-2 text-sm text-slate-200`}>
                    <InlineIcon icon={iconTrophy} className="h-4 w-4 text-emerald-300" />
                    <span><span className="font-semibold text-emerald-300">{stats.wins}</span> wins</span>
                  </p>
                  <p className={`${bodyFont.className} inline-flex items-center gap-2 rounded-lg border border-slate-700/70 bg-slate-900/25 px-3 py-2 text-sm text-slate-200`}>
                    <InlineIcon icon={iconCertificate} className="h-4 w-4 text-emerald-300" />
                    <span><span className="font-semibold text-emerald-300">{stats.certificates}</span> certificates</span>
                  </p>
                </div>
                {stats.runners > 0 ? (
                  <p className={`${bodyFont.className} mt-3 inline-flex items-center gap-2 text-right text-sm font-semibold text-amber-300`}>
                    <InlineIcon icon={iconStar} className="h-4 w-4 text-amber-300" />
                    +{stats.runners} Runner-up placement{stats.runners > 1 ? "s" : ""}
                  </p>
                ) : null}
              </article>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-700/60 bg-[linear-gradient(120deg,rgba(13,20,45,0.9),rgba(8,28,48,0.88))] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className={`${headingFont.className} inline-flex items-center gap-2 text-2xl font-semibold text-white`}>
              <InlineIcon icon={iconStack} className="h-5 w-5 text-indigo-300" />
              Signature skills
            </h2>
            <p className={`${bodyFont.className} text-xs uppercase tracking-[0.14em] text-slate-400`}>
              {topSkills.length} listed
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {topSkills.slice(0, 8).map((skill) => (
              <span
                key={skill}
                className={`${bodyFont.className} rounded-lg border border-indigo-500/35 bg-indigo-500/12 px-3 py-1.5 text-sm text-indigo-100`}
              >
                {skill}
              </span>
            ))}

            <Link
              href="/dashboard/add"
              aria-label="Add skills from dashboard"
              className={`${bodyFont.className} ${focusRing} rounded-lg border border-dashed border-cyan-400/45 bg-cyan-500/10 px-3 py-1.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20`}
            >
              + Add skills
            </Link>

            {topSkills.length === 0 ? (
              <p className={`${bodyFont.className} w-full pt-1 text-sm text-slate-400`}>
                No skills detected yet. Add technologies from your competitions to build your stack.
              </p>
            ) : null}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <article className="rounded-2xl border border-slate-700/60 bg-[#0a1224]/85 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`${headingFont.className} inline-flex items-center gap-2 text-3xl font-semibold text-white`}>
                  <InlineIcon icon={iconTimeline} className="h-6 w-6 text-cyan-300" />
                  Competition timeline
                </h2>
                <Link href="/dashboard/view-all" className={`${bodyFont.className} ${focusRing} rounded-md px-1 text-sm font-semibold text-indigo-300 hover:text-indigo-200`}>
                  {"See all ->"}
                </Link>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                {[
                  { key: "all", label: "All" },
                  { key: "win", label: "Winner" },
                  { key: "runner", label: "Runner-up" },
                  { key: "participant", label: "Participant" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    aria-pressed={filter === tab.key}
                    aria-label={`Filter timeline by ${tab.label}`}
                    className={`${bodyFont.className} ${focusRing} rounded-lg border px-3 py-1.5 text-sm transition ${
                      filter === tab.key
                        ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200"
                        : "border-slate-700 bg-slate-800/45 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative space-y-4 pl-5">
                <div className="absolute left-1.5 top-1 bottom-1 w-px bg-slate-700" />
                {filteredTimeline.length === 0 ? (
                  <p className={`${bodyFont.className} text-sm text-slate-400`}>No entries in this filter yet.</p>
                ) : (
                    filteredTimeline.slice(0, 6).map((comp) => {
                      const tone = outcomeTone(comp.outcomeType);
                      const topStripColor = comp.outcomeType === "win"
                        ? "bg-amber-500/85"
                        : comp.outcomeType === "runner"
                        ? "bg-violet-500/85"
                        : "bg-slate-500/70";
                      const problemText = String(comp.problemStatement || "").trim() || "No problem statement added yet.";
                      const solutionText = String(comp.solution || "").trim() || "No solution summary added yet.";
                      const learningText = String(comp.learning || "").trim();
                      const docsChecks = [
                        Boolean(problemText && problemText !== "No problem statement added yet."),
                        Boolean(solutionText && solutionText !== "No solution summary added yet."),
                        Boolean(learningText),
                      ];
                      const docsProgress = Math.round((docsChecks.filter(Boolean).length / docsChecks.length) * 100);

                      return (
                        <article key={comp._id} className="group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-linear-to-b from-[#0e1730] to-[#0a1325] p-4 shadow-lg shadow-black/20 transition hover:border-cyan-500/55 sm:p-5">
                          <div className={`absolute inset-x-0 top-0 h-1 ${topStripColor}`} aria-hidden="true" />
                          <span className={`absolute -left-5 top-8 h-3 w-3 rounded-full ${tone.dot}`} aria-hidden="true" />

                          <div className="flex items-start justify-between gap-3">
                            <h3 className={`${headingFont.className} text-lg font-semibold text-white sm:text-xl`}>
                              {comp.title || "Untitled"}
                            </h3>
                            <div className="flex items-center gap-2">
                              <span
                                className={`${bodyFont.className} rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-sm font-semibold text-amber-200 opacity-0 transition group-hover:opacity-100`}
                                aria-hidden="true"
                              >
                                ★
                              </span>
                              <span className={`${bodyFont.className} rounded-full border px-3 py-1 text-xs font-semibold ${tone.badge}`}>
                                {tone.label}
                              </span>
                            </div>
                          </div>

                          <div className={`${bodyFont.className} mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-300`}>
                            <span>{comp.organizer || "Independent"}</span>
                            <span className="text-slate-600">·</span>
                            <span>{comp.role || "Participant"}</span>
                            <span className="text-slate-600">·</span>
                            <span>{formatDate(comp.deadline)}</span>

                            {comp.teamSize ? (
                              <>
                                <span className="text-slate-600">·</span>
                                <span>{Number(comp.teamSize) === 1 ? "Solo" : `Team of ${comp.teamSize}`}</span>
                              </>
                            ) : null}

                            {(comp.githubUrl || comp.demoUrl || comp.certificateUrl) ? (
                              <>
                                <span className="text-slate-600">·</span>
                                {comp.githubUrl ? (
                                  <a
                                    href={comp.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${focusRing} text-cyan-300 transition hover:text-cyan-200`}
                                    aria-label="Open GitHub link"
                                  >
                                    GitHub
                                  </a>
                                ) : null}
                                {comp.githubUrl && (comp.demoUrl || comp.certificateUrl) ? <span className="text-slate-600">/</span> : null}
                                {comp.demoUrl ? (
                                  <a
                                    href={comp.demoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${focusRing} text-cyan-300 transition hover:text-cyan-200`}
                                    aria-label="Open demo link"
                                  >
                                    Demo
                                  </a>
                                ) : null}
                                {comp.demoUrl && comp.certificateUrl ? <span className="text-slate-600">/</span> : null}
                                {comp.certificateUrl ? (
                                  <a
                                    href={comp.certificateUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`${focusRing} text-cyan-300 transition hover:text-cyan-200`}
                                    aria-label="Open certificate link"
                                  >
                                    Certificate
                                  </a>
                                ) : null}
                              </>
                            ) : null}

                          </div>

                          <div className="mt-3 space-y-1.5">
                            <p className={`${bodyFont.className} text-sm text-slate-300`}>
                              <span className="font-semibold text-white">Problem:</span>{" "}
                              {problemText}
                            </p>
                            <p className={`${bodyFont.className} text-sm text-slate-300`}>
                              <span className="font-semibold text-white">Solution:</span>{" "}
                              {solutionText}
                            </p>
                          </div>

                          {learningText ? (
                            <div className="mt-3">
                              <div className={`${bodyFont.className} flex w-full items-start gap-1.5 rounded-lg border border-teal-500/35 bg-teal-500/15 px-3 py-2 text-xs font-medium text-teal-200`}>
                                <InlineIcon icon={iconLearning} className="mt-0.5 h-3.5 w-3.5 text-teal-200" />
                                <span className="min-w-0 whitespace-normal">Learn: {learningText}</span>
                              </div>
                            </div>
                          ) : null}

                          <div className="mt-3">
                            <div className={`${bodyFont.className} mb-1 flex items-center justify-between text-xs text-slate-400`}>
                              <p>Documentation</p>
                              <p>{docsProgress}%</p>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-linear-to-r from-indigo-500 to-cyan-400 transition-all"
                                style={{ width: `${docsProgress}%` }}
                              />
                            </div>
                          </div>

                          {Array.isArray(comp.techStack) && comp.techStack.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {comp.techStack.slice(0, 5).map((tech) => (
                                <span
                                  key={`${comp._id}-${tech}`}
                                  className={`${bodyFont.className} rounded-md border border-slate-700 bg-[#071423] px-2 py-1 text-xs text-slate-300`}
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </article>
                      );
                    })
                )}
              </div>
            </article>

            <article className="rounded-2xl border border-slate-700/60 bg-[#0a1224]/85 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`${headingFont.className} inline-flex items-center gap-2 text-3xl font-semibold text-white`}>
                  <InlineIcon icon={iconHeatmap} className="h-6 w-6 text-cyan-300" />
                  Activity heatmap
                </h2>
                <p className={`${bodyFont.className} text-xs uppercase tracking-[0.14em] text-slate-400`}>
                  Last {heatmapWindow} months
                </p>
              </div>
              <div className={`${bodyFont.className} mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-400`}>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-cyan-200">
                  <InlineIcon icon={iconCompetition} className="h-3.5 w-3.5 text-cyan-300" />
                  {heatmapTotalEntries} entries mapped from real competitions
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-200">
                  <InlineIcon icon={iconTrophy} className="h-3.5 w-3.5 text-amber-300" />
                  {heatmapPodiumEntries} podium outcomes
                </span>
              </div>
              <div className="mb-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${heatmapWindow}, minmax(0, 1fr))` }}>
                {heatmapMonths.map((label) => (
                  <span key={`hm-${label}`} className={`${bodyFont.className} text-center text-xs text-slate-500`}>
                    {label}
                  </span>
                ))}
              </div>
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${heatmapWindow}, minmax(0, 1fr))` }}>
                {heatmapCells.map((cell) => {
                  const className =
                    cell.level === "elite"
                      ? "bg-emerald-500/80"
                      : cell.level === "podium"
                      ? "bg-amber-500/70"
                      : cell.level === "participated"
                      ? "bg-indigo-500/70"
                      : "bg-slate-700/45";
                  const entryLabel = cell.count === 1 ? "1 entry" : `${cell.count} entries`;
                  const podiumLabel = cell.podiumCount > 0 ? `, ${cell.podiumCount} podium` : "";
                  return (
                    <span
                      key={cell.key}
                      className={`h-7 rounded-md ${className}`}
                      title={`${cell.monthLabel} ${cell.weekLabel}: ${entryLabel}${podiumLabel}`}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
              <div className={`${bodyFont.className} mt-3 flex flex-wrap gap-4 text-sm text-slate-400`}>
                <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-slate-700/45" aria-hidden="true" />No activity</span>
                <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-indigo-500/70" aria-hidden="true" />Participated</span>
                <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-amber-500/70" aria-hidden="true" />Top 3 finish</span>
              </div>
            </article>
          </div>

          <div className="space-y-5">
            <article className="rounded-2xl border border-slate-700/60 bg-[#0a1224]/85 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`${headingFont.className} inline-flex items-center gap-2 text-3xl font-semibold text-white`}>
                  <InlineIcon icon={iconTrophy} className="h-6 w-6 text-amber-300" />
                  Achievements
                </h2>
                <p className={`${bodyFont.className} inline-flex items-center gap-2 text-sm text-slate-400`}>
                  <InlineIcon icon={iconShield} className="h-4 w-4 text-cyan-300" />
                  {unlockedCount} / {achievements.length} unlocked
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {achievements.map((item) => (
                  <article
                    key={item.key}
                    className={`rounded-xl border p-4 text-center ${
                      item.unlocked
                        ? "border-indigo-500/40 bg-indigo-500/10"
                        : "border-slate-700 bg-slate-800/30 opacity-65"
                    }`}
                  >
                    <div className="flex justify-center">
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${
                        item.unlocked
                          ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-200"
                          : "border-slate-600/70 bg-slate-800/40 text-slate-300"
                      }`}>
                        <InlineIcon icon={getAchievementIcon(item.iconKey)} className="h-5 w-5" />
                      </span>
                    </div>
                    <h3 className={`${headingFont.className} mt-2 text-lg font-semibold ${item.unlocked ? "text-indigo-200" : "text-slate-300"}`}>
                      {item.title}
                    </h3>
                    <p className={`${bodyFont.className} mt-1 text-sm ${item.unlocked ? "text-slate-300" : "text-slate-400"}`}>
                      {item.subtitle}
                    </p>
                  </article>
                ))}
              </div>
            </article>

            <article className="rounded-2xl border border-slate-700/60 bg-[#0a1224]/85 p-5">
              <h2 className={`${headingFont.className} inline-flex items-center gap-2 text-3xl font-semibold text-white`}>
                <InlineIcon icon={iconShare} className="h-6 w-6 text-cyan-300" />
                Share your profile
              </h2>
              <p className={`${bodyFont.className} mt-2 text-sm text-slate-400`}>
                Your public portfolio link. Share with recruiters or paste on your resume.
              </p>
              <div className="mt-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3">
                <p className={`${bodyFont.className} break-all text-sm text-indigo-200`}>{publicUrl}</p>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={handleCopyProfileLink}
                  aria-label="Copy public profile link"
                  className={`${bodyFont.className} ${focusRing} rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20`}
                >
                  Copy link
                </button>
                <button
                  type="button"
                  onClick={handleLinkedInShare}
                  aria-label="Share profile on LinkedIn"
                  className={`${bodyFont.className} ${focusRing} rounded-lg border border-slate-600 bg-slate-800/35 px-3 py-2 text-center text-sm font-semibold text-slate-200 transition hover:bg-slate-700/40`}
                >
                  LinkedIn
                </button>
                <button
                  type="button"
                  onClick={handleGenericShare}
                  aria-label="Share profile via apps"
                  className={`${bodyFont.className} ${focusRing} rounded-lg border border-slate-600 bg-slate-800/35 px-3 py-2 text-center text-sm font-semibold text-slate-200 transition hover:bg-slate-700/40`}
                >
                  Share via apps
                </button>
              </div>
              <p className={`${bodyFont.className} mt-2 text-xs text-slate-500`}>
                <span className="inline-flex items-center gap-1.5">
                  <InlineIcon icon={iconLink} className="h-3.5 w-3.5 text-slate-400" />
                  LinkedIn opens a new tab.
                </span>
                {" "}
                <span className="inline-flex items-center gap-1.5">
                  <InlineIcon icon={iconShare} className="h-3.5 w-3.5 text-slate-400" />
                  Share via apps opens your device share sheet, or copies share text if unavailable.
                </span>
              </p>
            </article>

            <article className="rounded-2xl border border-amber-500/25 bg-[linear-gradient(135deg,rgba(13,20,45,0.95),rgba(23,44,68,0.9))] p-5 shadow-[0_16px_50px_-35px_rgba(251,191,36,0.65)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className={`${headingFont.className} inline-flex items-center gap-2 text-3xl font-semibold text-white`}>
                  <InlineIcon icon={iconStrength} className="h-6 w-6 text-amber-300" />
                  Profile strength
                </h2>
                <p className={`${headingFont.className} text-2xl font-semibold text-amber-300`}>{checklist.score}%</p>
              </div>
              <div className={`${bodyFont.className} mb-3 flex flex-wrap items-center gap-2 text-xs`}>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-200">
                  <InlineIcon icon={iconCheckCircle} className="h-3.5 w-3.5 text-emerald-300" />
                  {completedChecklistCount} of {checklist.items.length} milestones complete
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600/70 bg-slate-800/45 px-2.5 py-1 text-slate-300">
                  Next focus: {checklist.items.find((item) => !item.done)?.label || "All done"}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-linear-to-r from-indigo-400 via-cyan-400 to-amber-300 transition-all duration-700 ease-out"
                  style={{ width: `${animatedStrength}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {checklist.items.map((item) => (
                  <div key={item.label} className="flex items-center justify-between rounded-lg border border-slate-700/70 bg-slate-900/25 px-3 py-2 text-sm">
                    <p className={`${bodyFont.className} inline-flex items-center gap-2 ${item.done ? "text-teal-300" : "text-slate-400"}`}>
                      <InlineIcon
                        icon={item.done ? iconCheckCircle : iconPendingCircle}
                        className={`h-4 w-4 ${item.done ? "text-emerald-300" : "text-slate-500"}`}
                      />
                      {item.label}
                    </p>
                    <p className={`${bodyFont.className} ${item.done ? "text-teal-300" : "text-amber-300"}`}>
                      {item.done ? "Done" : `+${item.points}%`}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
