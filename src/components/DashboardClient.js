"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Label,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import CompetitionCard from "@/components/CompetitionCard";
import { bodyFont, headingFont } from "@/lib/typography";

function classifyOutcome(outcome) {
  if (!outcome) return "participant";

  const normalized = String(outcome).trim().toLowerCase();

  if (normalized.includes("win") || normalized.includes("winner")) return "win";
  if (normalized.includes("runner")) return "runner";

  return "participant";
}

function getDeadlineStatus(deadline) {
  if (!deadline) return "none";

  const now = Date.now();
  const due = new Date(deadline).getTime();

  if (Number.isNaN(due)) return "none";
  if (due < now) return "overdue";

  return "upcoming";
}

function monthKey(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabelFromDate(date) {
  return date.toLocaleDateString("en-US", { month: "short" });
}

function buildMonthRange(monthsBack) {
  const now = new Date();
  const out = [];

  for (let i = monthsBack - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: monthKey(date),
      label: monthLabelFromDate(date),
    });
  }

  return out;
}

function formatShortDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function daysUntil(deadline) {
  const target = new Date(deadline).getTime();
  if (Number.isNaN(target)) return null;
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

function deadlineChipTone(daysLeft) {
  if (daysLeft === null) return "border-slate-600/40 bg-slate-700/30 text-slate-300";
  if (daysLeft < 0) return "border-red-500/35 bg-red-500/15 text-red-300";
  if (daysLeft <= 7) return "border-amber-500/35 bg-amber-500/15 text-amber-300";
  return "border-emerald-500/35 bg-emerald-500/15 text-emerald-300";
}

function deadlineChipText(daysLeft) {
  if (daysLeft === null) return "Unknown";
  if (daysLeft < 0) return "Overdue";
  if (daysLeft === 0) return "Today";
  if (daysLeft === 1) return "1 day";
  return `${daysLeft} days`;
}

function StatCard({ title, value, helper, tone = "slate" }) {
  const toneClass = {
    slate: {
      card: "border-slate-700/70 from-[#101a30] to-[#0b1224]",
      iconWrap: "border-slate-600/70 bg-slate-700/20",
      icon: "text-slate-300",
      accent: "bg-slate-500/70",
      helper: "text-slate-400",
    },
    green: {
      card: "border-emerald-500/40 from-emerald-950/40 to-[#0b1224]",
      iconWrap: "border-emerald-500/35 bg-emerald-500/12",
      icon: "text-emerald-300",
      accent: "bg-emerald-400",
      helper: "text-emerald-400",
    },
    red: {
      card: "border-red-500/45 from-red-950/35 to-[#0b1224]",
      iconWrap: "border-red-500/35 bg-red-500/12",
      icon: "text-red-300",
      accent: "bg-red-400",
      helper: "text-red-400",
    },
    blue: {
      card: "border-cyan-500/40 from-cyan-950/35 to-[#0b1224]",
      iconWrap: "border-indigo-500/35 bg-indigo-500/12",
      icon: "text-indigo-300",
      accent: "bg-indigo-400",
      helper: "text-slate-400",
    },
    amber: {
      card: "border-amber-500/45 from-amber-950/30 to-[#0b1224]",
      iconWrap: "border-amber-500/35 bg-amber-500/12",
      icon: "text-amber-300",
      accent: "bg-amber-400",
      helper: "text-slate-400",
    },
  };

  const toneStyles = toneClass[tone] || toneClass.slate;

  const iconByTone = {
    blue: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </svg>
    ),
    amber: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <path d="m12 4 2.5 5.1 5.6.8-4 3.9.9 5.5L12 16.7l-5 2.6.9-5.5-4-3.9 5.6-.8L12 4Z" />
      </svg>
    ),
    slate: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <path d="m12 4 2.5 5.1 5.6.8-4 3.9.9 5.5L12 16.7l-5 2.6.9-5.5-4-3.9 5.6-.8L12 4Z" />
      </svg>
    ),
    green: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <rect x="4" y="5" width="16" height="14" rx="2.5" />
        <path d="M8 9h8" />
      </svg>
    ),
    red: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v5" />
        <circle cx="12" cy="16.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  };

  return (
    <article className={`dashboard-lift relative overflow-hidden rounded-2xl border bg-linear-to-b p-4 shadow-lg shadow-black/20 sm:p-5 ${toneStyles.card}`}>
      <span className={`absolute inset-x-0 top-0 h-0.5 ${toneStyles.accent}`} aria-hidden="true" />

      <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${toneStyles.iconWrap} ${toneStyles.icon}`}>
        {iconByTone[tone] || iconByTone.slate}
      </div>

      <p className={`${headingFont.className} mt-3 text-4xl leading-none font-semibold text-white`}>{value}</p>
      <p className={`${bodyFont.className} mt-2 text-[0.78rem] uppercase tracking-[0.08em] text-slate-400`}>{title}</p>
      <p className={`${bodyFont.className} mt-1.5 text-sm ${toneStyles.helper}`}>{helper}</p>
    </article>
  );
}

export default function DashboardClient() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [activityWindow, setActivityWindow] = useState("6M");
  const [searchQuery, setSearchQuery] = useState("");
  const [logFilter, setLogFilter] = useState("all");
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch("/api/competitions", {
          credentials: "include",
          cache: "no-store",
        });

        const result = await res.json();

        if (result.success) {
          setData(result.data || []);
        } else {
          setError(result.message || "Unable to load competitions.");
        }
      } catch {
        setError("Unable to load competitions right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let timeoutId;
    let idleId;

    const reveal = () => setShowAnalytics(true);

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(reveal, { timeout: 900 });
    } else {
      timeoutId = window.setTimeout(reveal, 220);
    }

    return () => {
      if (idleId && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }

      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  const summary = data.reduce(
    (acc, comp) => {
      const outcomeType = classifyOutcome(comp.outcome);
      const deadlineType = getDeadlineStatus(comp.deadline);

      acc.total += 1;
      if (comp.important) acc.important += 1;
      if (outcomeType === "win") acc.wins += 1;
      if (outcomeType === "runner") acc.runner += 1;
      if (deadlineType === "upcoming") acc.upcoming += 1;
      if (deadlineType === "overdue") acc.overdue += 1;

      return acc;
    },
    { total: 0, important: 0, wins: 0, runner: 0, upcoming: 0, overdue: 0 }
  );

  const winRate = summary.total ? Number(((summary.wins / summary.total) * 100).toFixed(1)) : 0;

  const rangeMap = { "3M": 3, "6M": 6, "1Y": 12 };
  const months = buildMonthRange(rangeMap[activityWindow] || 6);
  const monthCounts = data.reduce((acc, comp) => {
    const key = monthKey(comp.createdAt || comp.date);
    if (!key) return acc;

    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const monthWins = data.reduce((acc, comp) => {
    const key = monthKey(comp.createdAt || comp.date);
    if (!key) return acc;

    if (classifyOutcome(comp.outcome) === "win") {
      acc[key] = (acc[key] || 0) + 1;
    }

    return acc;
  }, {});

  const activityData = months.map((month) => ({
    month: month.label,
    competitions: monthCounts[month.key] || 0,
    wins: monthWins[month.key] || 0,
  }));

  const activityMax = Math.max(
    3,
    ...activityData.map((item) => Math.max(item.competitions, item.wins))
  );
  const activityTicks = Array.from({ length: activityMax + 1 }, (_, index) => index);

  const outcomeData = [
    { name: "Winner", value: summary.wins, color: "#f59e0b" },
    { name: "Runner-up", value: summary.runner, color: "#8b5cf6" },
    {
      name: "Participant",
      value: Math.max(summary.total - summary.wins - summary.runner, 0),
      color: "#64748b",
    },
  ];
  const outcomeTotal = outcomeData.reduce((sum, item) => sum + item.value, 0);

  const upcomingDeadlines = data
    .filter((entry) => getDeadlineStatus(entry.deadline) === "upcoming")
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  const stackMap = data.reduce((acc, comp) => {
    if (!Array.isArray(comp.techStack)) return acc;

    comp.techStack.forEach((tech) => {
      const key = String(tech || "").trim();
      if (!key) return;
      acc[key] = (acc[key] || 0) + 1;
    });

    return acc;
  }, {});

  const stackEntries = Object.entries(stackMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const maxStackCount = stackEntries[0]?.[1] || 1;

  const recentActivities = data
    .sort((a, b) => {
      const importantDiff = Number(Boolean(b.important)) - Number(Boolean(a.important));
      if (importantDiff !== 0) return importantDiff;

      const aTime = new Date(a.createdAt || 0).getTime();
      const bTime = new Date(b.createdAt || 0).getTime();
      return bTime - aTime;
    })
    .slice(0, 8);

  const filterMatches = (comp) => {
    const outcomeType = classifyOutcome(comp.outcome);
    const deadlineType = getDeadlineStatus(comp.deadline);

    if (logFilter === "winner") return outcomeType === "win";
    if (logFilter === "runner") return outcomeType === "runner";
    if (logFilter === "important") return Boolean(comp.important);
    if (logFilter === "upcoming") return deadlineType === "upcoming";
    if (logFilter === "overdue") return deadlineType === "overdue";
    return true;
  };

  const searchMatches = (comp) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      comp.title,
      comp.organizer,
      comp.role,
      comp.domain,
      comp.outcome,
      ...(Array.isArray(comp.techStack) ? comp.techStack : []),
    ]
      .map((value) => String(value || "").toLowerCase())
      .join(" ");

    return haystack.includes(q);
  };

  const filteredActivities = recentActivities.filter((comp) => filterMatches(comp) && searchMatches(comp));

  const filterCounts = {
    all: recentActivities.length,
    important: recentActivities.filter((comp) => Boolean(comp.important)).length,
    winner: recentActivities.filter((comp) => classifyOutcome(comp.outcome) === "win").length,
    runner: recentActivities.filter((comp) => classifyOutcome(comp.outcome) === "runner").length,
    upcoming: recentActivities.filter((comp) => getDeadlineStatus(comp.deadline) === "upcoming").length,
    overdue: recentActivities.filter((comp) => getDeadlineStatus(comp.deadline) === "overdue").length,
  };

  const hasActivityPoints = activityData.some((item) => item.competitions > 0 || item.wins > 0);

  const handleDeleted = (deletedId) => {
    setData((prev) => prev.filter((item) => item._id !== deletedId));
  };

  const handleUpdated = (updatedCompetition) => {
    if (!updatedCompetition?._id) return;

    setData((prev) =>
      prev.map((item) => {
        if (item._id !== updatedCompetition._id) return item;
        return { ...item, ...updatedCompetition };
      })
    );
  };

  return (
    <div className="space-y-6">
      <section className="dashboard-reveal grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Entries" value={summary.total} helper="All competitions" tone="blue" />
        <StatCard title="Wins" value={summary.wins} helper={`Win rate: ${winRate}%`} tone="amber" />
        <StatCard title="Runner-up" value={summary.runner} helper="Near-top outcomes" tone="slate" />
        <StatCard title="Upcoming" value={summary.upcoming} helper="Open deadlines" tone="green" />
        <StatCard title="Overdue" value={summary.overdue} helper="Action needed" tone="red" />
      </section>

      {showAnalytics ? (
      <section className="dashboard-reveal dashboard-reveal-delay-1 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <article className="dashboard-lift min-w-0 rounded-2xl border border-slate-700/60 bg-[#0a1325]/90 p-4 sm:p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className={`${headingFont.className} inline-flex items-center gap-2 text-xl font-semibold text-white`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-indigo-300">
                <path d="M4 18 10 12l4 3 6-7" />
                <path d="M20 11V8h-3" />
              </svg>
              Participation activity
            </h3>
            <div className="flex items-center gap-2 sm:gap-4">
              {["3M", "6M", "1Y"].map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setActivityWindow(range)}
                  className={`${bodyFont.className} rounded-xl px-2.5 py-1 text-sm font-semibold transition sm:px-3 sm:py-1.5 sm:text-base ${
                    activityWindow === range
                      ? "bg-indigo-500/20 text-indigo-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-80 w-full min-w-0 overflow-hidden sm:h-96 lg:h-140">
            {hasActivityPoints ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={activityData} margin={{ top: 8, right: 16, left: 6, bottom: 88 }}>
                  <XAxis
                    dataKey="month"
                    stroke="#7b89ad"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 14 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="#7b89ad"
                    tickLine={false}
                    axisLine={false}
                    width={36}
                    domain={[0, activityMax]}
                    ticks={activityTicks}
                    tick={{ fontSize: 14 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(56,189,248,0.08)" }}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid rgba(100,116,139,0.4)",
                      background: "#081121",
                      color: "#e2e8f0",
                    }}
                  />
                  <Bar dataKey="competitions" fill="#6D67F6" radius={[8, 8, 0, 0]} maxBarSize={52} />
                  <Bar dataKey="wins" fill="#14CDBA" radius={[8, 8, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/35">
                <p className={`${bodyFont.className} text-sm text-slate-400`}>Add competitions to see activity bars here.</p>
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center gap-6 px-4 pb-2">
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-sm bg-[#6D67F6]" />
              <span className={`${bodyFont.className} text-sm text-slate-300`}>Competitions</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-sm bg-[#14CDBA]" />
              <span className={`${bodyFont.className} text-sm text-slate-300`}>Wins</span>
            </div>
          </div>
        </article>

        <div className="min-w-0 space-y-4">
          <article className="dashboard-lift min-w-0 rounded-3xl border border-slate-700/60 bg-[#0a1325]/90 p-4 sm:p-5">
            <h3 className={`${headingFont.className} mb-4 inline-flex items-center gap-2 text-xl font-semibold leading-none text-white sm:text-2xl`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-amber-300">
                <circle cx="12" cy="12" r="8" />
                <path d="M12 12V6" />
                <path d="m12 12 4 2" />
              </svg>
              Outcome breakdown
            </h3>

            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
              <div className="flex h-36 w-36 items-center justify-center justify-self-center sm:justify-self-start">
                <PieChart width={132} height={132}>
                  <Pie
                    data={outcomeData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={58}
                    paddingAngle={0}
                    stroke="none"
                  >
                    {outcomeData.map((slice) => (
                      <Cell key={slice.name} fill={slice.color} />
                    ))}
                    <Label
                      value={String(outcomeTotal)}
                      position="center"
                      fill="#ffffff"
                      style={{ fontSize: "2.1rem", fontWeight: 700 }}
                    />
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid rgba(100,116,139,0.4)",
                      background: "#081121",
                      color: "#e2e8f0",
                    }}
                  />
                </PieChart>
              </div>

              <div className="min-w-0 space-y-1.5">
                {outcomeData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between border-b border-slate-800/80 pb-1.5 text-sm last:border-b-0 last:pb-0">
                    <p className={`${bodyFont.className} flex items-center gap-2 text-sm text-slate-300 sm:text-[1.02rem]`}>
                      <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
                      {item.name}
                    </p>
                    <p className={`${headingFont.className} text-lg font-semibold sm:text-[1.2rem]`} style={{ color: item.color }}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="dashboard-lift min-w-0 rounded-3xl border border-slate-700/60 bg-[#0a1325]/90 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className={`${headingFont.className} inline-flex items-center gap-2 text-xl font-semibold leading-none text-white sm:text-2xl`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-emerald-300">
                  <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                  <path d="M8 3.5v3" />
                  <path d="M16 3.5v3" />
                  <path d="M3.5 9.5h17" />
                </svg>
                Upcoming deadlines
              </h3>
              <Link href="/dashboard/view-all" className={`${bodyFont.className} text-sm font-semibold text-indigo-400 hover:text-indigo-300 sm:text-base`}>
                View all
              </Link>
            </div>
            {upcomingDeadlines.length === 0 ? (
              <p className={`${bodyFont.className} text-sm text-slate-400`}>No upcoming deadlines.</p>
            ) : (
              <div className="space-y-3">
                {upcomingDeadlines.map((entry) => {
                  const daysLeft = daysUntil(entry.deadline);
                  const tone = deadlineChipTone(daysLeft);
                  const outcomeTone = classifyOutcome(entry.outcome);
                  const dotClass =
                    outcomeTone === "win"
                      ? "bg-amber-400"
                      : outcomeTone === "runner"
                        ? "bg-indigo-400"
                        : "bg-teal-400";

                  return (
                    <div key={entry._id} className="dashboard-lift rounded-2xl border border-slate-700/70 bg-[#151f34] px-4 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className={`${bodyFont.className} flex items-center gap-2 text-sm font-semibold text-slate-100 sm:text-[1.05rem]`}>
                            <span className={`h-3 w-3 rounded-full ${dotClass}`} />
                            <span className="truncate">{entry.title}</span>
                          </p>
                          <p className={`${bodyFont.className} ml-5 text-xs text-slate-400 sm:text-[0.98rem]`}>{formatShortDate(entry.deadline)}</p>
                        </div>

                        <span className={`${bodyFont.className} rounded-full border px-2.5 py-1 text-xs font-semibold sm:px-3 sm:text-sm ${tone}`}>
                          {deadlineChipText(daysLeft)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </article>

          <article className="dashboard-lift min-w-0 rounded-3xl border border-slate-700/60 bg-[#0a1325]/90 p-4 sm:p-5">
            <h3 className={`${headingFont.className} mb-4 inline-flex items-center gap-2 text-xl font-semibold leading-none text-white sm:text-2xl`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-cyan-300">
                <path d="M4 6h16" />
                <path d="M4 12h12" />
                <path d="M4 18h8" />
              </svg>
              Top tech stack
            </h3>
            {stackEntries.length === 0 ? (
              <p className={`${bodyFont.className} text-sm text-slate-400`}>Add tech tags to entries to unlock this heatmap.</p>
            ) : (
              <div className="space-y-4">
                {stackEntries.map(([tech, count]) => {
                  const width = Math.max(12, Math.round((count / maxStackCount) * 100));

                  return (
                    <div key={tech}>
                      <div className="mb-1.5 flex items-center justify-between">
                        <p className={`${bodyFont.className} text-sm text-slate-300 sm:text-[1.15rem]`}>{tech}</p>
                        <p className={`${bodyFont.className} text-sm font-medium text-slate-400 sm:text-[1.15rem]`}>{count}</p>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/70">
                        <div
                          className="h-full rounded-full bg-linear-to-r from-cyan-400 via-indigo-500 to-emerald-400"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        </div>
      </section>
      ) : (
        <section className="dashboard-reveal dashboard-reveal-delay-1 grid grid-cols-1 gap-4 xl:grid-cols-3" aria-hidden="true">
          <article className="min-h-128 animate-pulse rounded-2xl border border-slate-700/60 bg-[#0a1325]/70 xl:col-span-2" />
          <div className="space-y-4">
            <article className="h-56 animate-pulse rounded-3xl border border-slate-700/60 bg-[#0a1325]/70" />
            <article className="h-56 animate-pulse rounded-3xl border border-slate-700/60 bg-[#0a1325]/70" />
            <article className="h-56 animate-pulse rounded-3xl border border-slate-700/60 bg-[#0a1325]/70" />
          </div>
        </section>
      )}

      <section className="dashboard-reveal dashboard-reveal-delay-2 rounded-2xl border border-slate-700/60 bg-[#0a1d31]/85 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className={`${headingFont.className} inline-flex items-center gap-2 text-xl font-semibold text-white`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-indigo-300">
              <path d="M5 6.5h14" />
              <path d="M5 12h14" />
              <path d="M5 17.5h10" />
            </svg>
            Competition log
          </h3>
          <Link
            href="/dashboard/view-all"
            className={`${bodyFont.className} text-sm font-semibold text-indigo-400 transition hover:text-indigo-300`}
          >
            View all →
          </Link>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <label className="relative w-full sm:w-64">
            <span className="pointer-events-none absolute inset-y-0 left-3 inline-flex items-center text-slate-500">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by title..."
              className={`${bodyFont.className} w-full rounded-xl border border-slate-700/80 bg-[#121a2f] py-2 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none`}
            />
          </label>

          {[
            { key: "all", label: "All" },
            { key: "important", label: "Important" },
            { key: "winner", label: "Winner" },
            { key: "runner", label: "Runner-up" },
            { key: "upcoming", label: "Upcoming" },
            { key: "overdue", label: "Overdue" },
          ].map((item) => {
            const active = logFilter === item.key;
            const danger = item.key === "overdue";
            const important = item.key === "important";
            const upcoming = item.key === "upcoming";

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setLogFilter(item.key)}
                className={`${bodyFont.className} rounded-full border px-2.5 py-1 text-xs font-semibold transition duration-200 sm:px-3 sm:text-sm ${
                  active
                    ? danger
                      ? "border-red-500/50 bg-red-500/12 text-red-300"
                      : important
                        ? "border-amber-500/50 bg-amber-500/12 text-amber-300"
                        : upcoming
                          ? "border-cyan-500/50 bg-cyan-500/12 text-cyan-300"
                          : "border-indigo-500/50 bg-indigo-500/12 text-indigo-300"
                    : danger
                      ? "border-red-500/30 text-red-400 hover:bg-red-500/8"
                      : important
                        ? "border-amber-500/30 text-amber-300 hover:bg-amber-500/8"
                        : upcoming
                          ? "border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/8"
                      : "border-slate-700 text-slate-300 hover:bg-slate-800/40"
                }`}
              >
                {item.label} ({filterCounts[item.key] || 0})
              </button>
            );
          })}
        </div>

        {loading ? (
          <p className={`${bodyFont.className} rounded-xl border border-slate-700 bg-[#0a1d31]/85 px-4 py-6 text-sm text-slate-300`}>
            Loading your competitions...
          </p>
        ) : error ? (
          <p className={`${bodyFont.className} rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-6 text-sm text-red-200`}>
            {error}
          </p>
        ) : filteredActivities.length === 0 ? (
          <p className={`${bodyFont.className} rounded-xl border border-slate-700 bg-[#0a1d31]/85 px-4 py-6 text-sm text-slate-300`}>
            No competitions match your filters.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredActivities.map((comp) => (
              <CompetitionCard
                key={comp._id}
                comp={comp}
                onDeleted={handleDeleted}
                onUpdated={handleUpdated}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}