import Link from "next/link";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import Sidebar from "@/components/Sidebar";
import AchievementsDashboard from "@/components/AchievementsDashboard";
import { connectDB } from "@/lib/mongodb";
import Competition from "@/models/Competition";
import { bodyFont, headingFont } from "@/lib/typography";

function classifyOutcome(outcome) {
  if (!outcome) return "participant";

  const normalized = String(outcome).trim().toLowerCase();

  if (normalized.includes("win") || normalized.includes("winner")) return "win";
  if (normalized.includes("runner")) return "runner";

  return "participant";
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

function buildAchievementsData(rawData, allTimeEntryCount = null) {
  const total = rawData.length;
  const totalAllTime = Number.isFinite(allTimeEntryCount) ? allTimeEntryCount : total;
  let wins = 0;
  let runners = 0;
  let participants = 0;
  let importantCount = 0;
  let certificates = 0;

  const monthlyMap = new Map();
  const monthSet = new Set();
  const organizerMap = new Map();
  const techSet = new Set();

  rawData.forEach((item) => {
    const outcomeType = classifyOutcome(item.outcome);
    if (outcomeType === "win") wins += 1;
    else if (outcomeType === "runner") runners += 1;
    else participants += 1;

    if (item.important) importantCount += 1;
    if (item.certificateUrl) certificates += 1;

    if (item.createdAt) {
      const created = new Date(item.createdAt);
      if (!Number.isNaN(created.getTime())) {
        const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}`;
        monthSet.add(key);
        monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
      }
    }

    const organizer = String(item.organizer || "").trim();
    if (organizer) {
      organizerMap.set(organizer, (organizerMap.get(organizer) || 0) + 1);
    }

    const stack = Array.isArray(item.techStack) ? item.techStack : [];
    stack.forEach((tech) => {
      const normalizedTech = String(tech || "").trim();
      if (normalizedTech) techSet.add(normalizedTech);
    });
  });

  const monthlyActivity = [...monthlyMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-8)
    .map(([key, count]) => {
      const [year, month] = key.split("-");
      const label = new Date(Number(year), Number(month) - 1, 1).toLocaleString("default", {
        month: "short",
      });

      return {
        monthKey: key,
        label: `${label} ${year.slice(2)}`,
        total: count,
      };
    });

  const topOrganizers = [...organizerMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const highlights = [...rawData]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .filter((item) => item.outcome || item.certificateUrl || item.important)
    .slice(0, 6)
    .map((item) => ({
      id: String(item._id),
      title: item.title || "Untitled Competition",
      outcome: item.outcome || "Participation",
      important: Boolean(item.important),
      hasCertificate: Boolean(item.certificateUrl),
      createdAt: item.createdAt,
    }));

  const streakMonths = calculateMonthlyStreak(monthSet);
  const winRate = total ? Number(((wins / total) * 100).toFixed(1)) : 0;

  const badges = [
    {
      id: "first-entry",
      title: "First Entry",
      description: "Logged your very first competition",
      icon: "🎯",
      unlocked: total >= 1,
      current: total,
      max: 1,
      status: total >= 1 ? "unlocked" : "locked",
      borderColor: "border-amber-500/50",
      bgColor: "bg-amber-500/10",
      textColor: "text-amber-300",
    },
    {
      id: "consistent-builder",
      title: "Consistent Builder",
      description: "Track 10 competitions",
      icon: "📅",
      // Always use all-time entries for this milestone (not period-filtered data).
      unlocked: totalAllTime >= 10,
      current: Math.min(totalAllTime, 10),
      max: 10,
      status: totalAllTime >= 10 ? "unlocked" : "locked",
      borderColor: "border-indigo-500/50",
      bgColor: "bg-indigo-500/10",
      textColor: "text-indigo-300",
    },
    {
      id: "champion",
      title: "Champion",
      description: "Win 3 competitions",
      icon: "🏆",
      unlocked: wins >= 3,
      current: Math.min(wins, 3),
      max: 3,
      status: wins >= 3 ? "unlocked" : "locked",
      borderColor: "border-orange-500/50",
      bgColor: "bg-orange-500/10",
      textColor: "text-orange-300",
    },
    {
      id: "certified",
      title: "Certified Talent",
      description: "Attach 3 certificates",
      icon: "📋",
      unlocked: certificates >= 3,
      current: Math.min(certificates, 3),
      max: 3,
      status: certificates >= 3 ? "unlocked" : "locked",
      borderColor: "border-teal-500/50",
      bgColor: "bg-teal-500/10",
      textColor: "text-teal-300",
    },
    {
      id: "streak",
      title: "Streak Builder",
      description: "Active 3 consecutive months",
      icon: "🔥",
      unlocked: streakMonths >= 3,
      current: Math.min(streakMonths, 3),
      max: 3,
      status: streakMonths >= 3 ? "unlocked" : "locked",
      borderColor: "border-rose-500/50",
      bgColor: "bg-rose-500/10",
      textColor: "text-rose-300",
    },
    {
      id: "coming-soon",
      title: "Coming soon",
      description: "More badges unlocking soon",
      icon: "🔐",
      unlocked: false,
      current: 0,
      max: 0,
      status: "coming-soon",
      borderColor: "border-slate-700",
      bgColor: "bg-slate-900/30",
      textColor: "text-slate-500",
    },
  ];

  const unlockedBadges = badges.filter((badge) => badge.unlocked).length;

  return {
    summary: {
      total,
      wins,
      runners,
      participants,
      certificates,
      importantCount,
      winRate,
      streakMonths,
      techDiversity: techSet.size,
      unlockedBadges,
      badgeCount: badges.length,
    },
    outcomeBreakdown: [
      { name: "Wins", value: wins },
      { name: "Runner-up", value: runners },
      { name: "Participation", value: participants },
    ],
    monthlyActivity,
    topOrganizers,
    highlights,
    badges,
  };
}

async function getAchievementsData() {
  await connectDB();

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return { unauthorized: true, payload: null };
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [competitions, allTimeEntryCount] = await Promise.all([
      Competition.find({ userId: decoded.userId }).lean(),
      Competition.countDocuments({ userId: decoded.userId }),
    ]);

    return {
      unauthorized: false,
      payload: buildAchievementsData(competitions, allTimeEntryCount),
    };
  } catch {
    return { unauthorized: true, payload: null };
  }
}

export default async function AchievementsPage() {
  const { unauthorized, payload } = await getAchievementsData();

  return (
    <div className="flex min-h-[calc(100vh-73px)] bg-[#040a18] text-slate-100">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        {unauthorized ? (
          <section className="mx-auto mt-16 max-w-xl rounded-2xl border border-slate-700 bg-[#0a1f34]/80 p-8 text-center shadow-2xl">
            <h1 className={`${headingFont.className} text-2xl font-bold text-white`}>Achievements Unavailable</h1>
            <p className={`${bodyFont.className} mt-3 text-slate-300`}>
              Please log in to view your personal achievements dashboard.
            </p>
            <Link
              href="/auth/login"
              className={`${bodyFont.className} mt-6 inline-flex rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-400`}
            >
              Go to Login
            </Link>
          </section>
        ) : (
          <AchievementsDashboard data={payload} />
        )}
      </main>
    </div>
  );
}