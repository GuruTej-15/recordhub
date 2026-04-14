import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "@/models/User";
import Competition from "@/models/Competition";
import { connectDB } from "@/lib/mongodb";
import { bodyFont, headingFont } from "@/lib/typography";
import SidebarNavLinksClient from "@/components/SidebarNavLinksClient";

async function getUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded?.userId ? String(decoded.userId) : "";
    const tokenName = String(decoded?.name || "").trim();
    const tokenEmail = String(decoded?.email || "").trim();
    const tokenAvatar = String(decoded?.avatar || "").trim();

    if (!userId) return null;

    if (tokenName || tokenEmail) {
      return {
        _id: userId,
        name: tokenName || "User",
        email: tokenEmail,
        avatar: tokenAvatar,
      };
    }

    await connectDB();
    const user = await User.findById(decoded.userId);
    return user;
  } catch {
    return null;
  }
}

function calculateStreakMonths(monthKeys) {
  if (monthKeys.size === 0) return 0;

  let streakMonths = 0;
  let cursor = new Date();

  while (true) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    if (!monthKeys.has(key)) break;

    streakMonths += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1);
  }

  if (streakMonths > 0) return streakMonths;

  // Fallback to longest historical streak if current month has no entry.
  const sorted = Array.from(monthKeys).sort();
  let longest = 1;
  let current = 1;

  for (let i = 1; i < sorted.length; i += 1) {
    const [prevYear, prevMonth] = sorted[i - 1].split("-").map(Number);
    const [year, month] = sorted[i].split("-").map(Number);
    const prevIndex = prevYear * 12 + prevMonth;
    const currentIndex = year * 12 + month;

    if (currentIndex - prevIndex === 1) {
      current += 1;
      if (current > longest) longest = current;
    } else {
      current = 1;
    }
  }

  return longest;
}

async function getSidebarStats(userId) {
  const defaults = {
    total: 0,
    achievementCount: 0,
    streakMonths: 0,
  };

  const normalized = String(userId || "");
  if (!normalized || !mongoose.Types.ObjectId.isValid(normalized)) {
    return defaults;
  }

  await connectDB();

  const objectId = new mongoose.Types.ObjectId(normalized);

  const [result] = await Competition.aggregate([
    {
      $match: {
        userId: objectId,
      },
    },
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              achievementCount: {
                $sum: {
                  $cond: [
                    {
                      $regexMatch: {
                        input: {
                          $toLower: {
                            $ifNull: ["$outcome", ""],
                          },
                        },
                        regex: "win|runner",
                      },
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
        months: [
          {
            $project: {
              monthKey: {
                $dateToString: {
                  format: "%Y-%m",
                  date: "$createdAt",
                },
              },
            },
          },
          {
            $group: {
              _id: "$monthKey",
            },
          },
        ],
      },
    },
  ]);

  if (!result) {
    return defaults;
  }

  const total = result?.totals?.[0]?.total || 0;
  const achievementCount = result?.totals?.[0]?.achievementCount || 0;
  const monthSet = new Set((result?.months || []).map((item) => item._id).filter(Boolean));
  const streakMonths = calculateStreakMonths(monthSet);

  return {
    total,
    achievementCount,
    streakMonths,
  };
}

export default async function Sidebar() {
  const user = await getUser();
  const stats = user?._id
    ? await getSidebarStats(user._id)
    : { total: 0, achievementCount: 0, streakMonths: 0 };

  const streakFill = Math.min(stats.streakMonths, 12);

  return (
    <aside className="hidden h-[calc(100vh-73px)] w-56 shrink-0 self-start border-r border-slate-800 bg-[#080f1e] text-white lg:sticky lg:top-18.25 lg:flex lg:flex-col">
      <div className="flex-1 overflow-y-auto px-2.5 py-3">
        <div className="mb-4 rounded-xl border border-slate-800 bg-[#0f1730] px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            {user?.avatar ? (
              <div className="relative h-7 w-7">
                <img
                  src={user.avatar}
                  alt="Profile avatar"
                  className="h-7 w-7 rounded-full border border-cyan-500/35 object-cover"
                />
                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border border-[#0f1730] bg-emerald-400" />
              </div>
            ) : (
              <div className="relative flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-r from-cyan-500 to-indigo-500 text-[0.62rem] font-bold text-slate-100">
                {user?.name?.charAt(0) || "U"}
                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border border-[#0f1730] bg-emerald-400" />
              </div>
            )}
            <div className="min-w-0">
              <p className={`${headingFont.className} truncate text-[0.95rem] font-semibold text-slate-100`}>
                {user?.name || "User"}
              </p>
              <p className={`${bodyFont.className} truncate text-[0.72rem] text-slate-500`}>
                {user?.email || "user@test.com"}
              </p>
            </div>
          </div>
        </div>

        <SidebarNavLinksClient
          userId={String(user?._id || "")}
          achievementCount={stats.achievementCount}
        />
      </div>

      <div className="border-t border-slate-800 px-2.5 py-3">
        <p className={`${bodyFont.className} mb-2 px-1 text-[0.66rem] text-slate-500`}>Copyright 2026 RecordHub</p>

        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <p className={`${bodyFont.className} text-[0.56rem] uppercase tracking-widest text-amber-300`}>Streak</p>
            <p className={`${headingFont.className} text-lg font-bold text-amber-200`}>{stats.streakMonths} mo</p>
          </div>

          <p className={`${bodyFont.className} mb-1 text-[0.62rem] text-amber-100/80`}>Next milestone: 3 months</p>

          <div className="flex gap-1">
            {Array.from({ length: 12 }).map((_, index) => (
              <span
                key={index}
                className={`h-1.5 flex-1 rounded-full ${index < streakFill ? "bg-amber-400" : "bg-amber-950"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
