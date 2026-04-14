"use client";

import { bodyFont, headingFont } from "@/lib/typography";



export default function AchievementsDashboard({ data }) {
  const summary = data?.summary || {
    total: 0,
    wins: 0,
    runners: 0,
    participants: 0,
    certificates: 0,
    importantCount: 0,
    winRate: 0,
    streakMonths: 0,
    techDiversity: 0,
    unlockedBadges: 0,
    badgeCount: 0,
  };

  const monthlyActivity = data?.monthlyActivity || [];
  const topOrganizers = data?.topOrganizers || [];
  const highlights = data?.highlights || [];
  const badges = data?.badges || [];

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-amber-700/30 bg-[radial-gradient(circle_at_top_right,rgba(217,119,6,0.15),rgba(8,47,73,0.1)_40%,rgba(2,6,23,0.2)_70%)] p-6 sm:p-8">
        <p className={`${bodyFont.className} text-xs uppercase tracking-[0.2em] text-amber-400`}>Performance Milestones</p>
        <div className="mt-4">
          <div>
            <h1 className={`${headingFont.className} text-3xl font-bold text-white sm:text-4xl`}>Your Achievement Wall</h1>
            <p className={`${bodyFont.className} mt-3 max-w-2xl text-sm text-slate-400 sm:text-base`}>
              Unlock badges as you compete, document, and grow. Each badge is earned — not given.
            </p>
          </div>
        </div>
        
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="text-center">
            <p className={`${headingFont.className} text-2xl font-bold text-amber-400`}>{summary.wins}</p>
            <p className={`${bodyFont.className} text-xs text-slate-400 uppercase tracking-widest`}>Wins</p>
          </div>
          <div className="text-center">
            <p className={`${headingFont.className} text-2xl font-bold text-cyan-400`}>{summary.certificates}</p>
            <p className={`${bodyFont.className} text-xs text-slate-400 uppercase tracking-widest`}>Certificates</p>
          </div>
          <div className="text-center">
            <p className={`${headingFont.className} text-2xl font-bold text-indigo-400`}>{summary.unlockedBadges}/{summary.badgeCount}</p>
            <p className={`${bodyFont.className} text-xs text-slate-400 uppercase tracking-widest`}>Badges</p>
          </div>
          <div className="text-center">
            <p className={`${headingFont.className} text-2xl font-bold text-emerald-400`}>{summary.streakMonths}</p>
            <p className={`${bodyFont.className} text-xs text-slate-400 uppercase tracking-widest`}>mo Streak</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-700/60 bg-[#0a1d31]/85 p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className={`${headingFont.className} text-2xl font-bold text-white`}>Your journey so far</h2>
            <p className={`${bodyFont.className} text-sm text-slate-400`}>
              Milestone track — complete all {summary.badgeCount} badges to become a RecordHub Champion
            </p>
          </div>
          <p className={`${headingFont.className} text-lg font-semibold text-amber-400`}>
            {Math.round((summary.unlockedBadges / summary.badgeCount) * 100)}% complete
          </p>
        </div>

        {/* Progress Timeline */}
        <div className="relative mb-8">
          {/* Timeline visualization */}
          <div className="relative px-2 py-6">
            {/* Container for all circles and lines */}
            <div className="flex items-center justify-between gap-0">
              {badges.map((badge, index) => {
                const isUnlocked = badge.unlocked;
                const isNext = index === summary.unlockedBadges;
                const isPassed = index < summary.unlockedBadges;

                let circleClass = "border-slate-600 bg-[#0b1f36] text-slate-500";
                let circleContent = index + 1;

                if (isUnlocked) {
                  circleClass = "border-emerald-500 bg-[#083a38] text-emerald-300";
                  circleContent = "✓";
                } else if (isNext) {
                  circleClass = "border-amber-500 bg-[#3d2e10] text-amber-300";
                  circleContent = index + 1;
                }

                return (
                  <div key={badge.id} className="relative flex flex-1 items-center justify-center">
                    {index < badges.length - 1 ? (
                      <div
                        className="absolute top-1/2 h-1 -translate-y-1/2"
                        style={{
                          left: "calc(50% + 28px)",
                          right: "calc(-50% + 28px)",
                          background: isPassed
                            ? "linear-gradient(to right, rgb(16, 185, 129), rgb(217, 119, 6))"
                            : "rgb(71, 85, 105)",
                        }}
                      />
                    ) : null}

                    {/* Circle */}
                    <div
                      className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 font-bold transition-all ${circleClass}`}
                    >
                      {circleContent}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Badge labels */}
          <div className="relative flex items-center justify-between gap-2 px-2">
            {badges.map((badge) => {
              const isUnlocked = badge.unlocked;
              const isNext = badges.indexOf(badge) === summary.unlockedBadges;

              let labelClass = "text-slate-500";
              if (isUnlocked) {
                labelClass = "text-emerald-300";
              } else if (isNext) {
                labelClass = "text-amber-300";
              }

              return (
                <div key={`label-${badge.id}`} className="flex-1 text-center">
                  <p className={`${bodyFont.className} text-xs font-semibold uppercase tracking-wider ${labelClass}`}>
                    {badge.title}
                    {isUnlocked && " ✓"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 space-y-2">
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-900/50 border border-slate-700/50">
            <div
              className="h-full bg-linear-to-r from-emerald-500 to-amber-500 transition-all duration-500"
              style={{
                width: `${(summary.unlockedBadges / summary.badgeCount) * 100}%`,
              }}
            />
          </div>
          <p className={`${bodyFont.className} text-xs text-slate-400 text-right`}>
            {summary.unlockedBadges} of {summary.badgeCount} badges unlocked
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left side - Achievement badges (taking 2 columns) */}
        <article className="rounded-2xl border border-slate-700/60 bg-[#0a1d31]/85 p-6 sm:p-8 xl:col-span-2">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className={`${headingFont.className} text-2xl font-bold text-white`}>Achievement badges</h2>
              <p className={`${bodyFont.className} mt-2 text-sm text-slate-400`}>Earn by competing, documenting, and growing</p>
            </div>
            <div className={`${bodyFont.className} whitespace-nowrap rounded-lg border border-slate-700/50 bg-slate-900/30 px-3 py-2 text-xs font-semibold text-slate-300`}>
              <span className="text-emerald-400">{summary.unlockedBadges} unlocked</span>
              <span className="text-slate-500"> · </span>
              <span className="text-slate-400">{badges.length - summary.unlockedBadges} locked</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((badge) => {
              const percentage = badge.max > 0 ? Math.round((badge.current / badge.max) * 100) : 0;
              const isUnlocked = badge.status === "unlocked";
              const isComingSoon = badge.status === "coming-soon";

              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-5 transition-all ${
                    isUnlocked
                      ? `${badge.borderColor} ${badge.bgColor}`
                      : "border-slate-700 bg-slate-900/20"
                  }`}
                >
                  {/* Icon */}
                  <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 bg-black/30 text-2xl ${
                    isUnlocked
                      ? `${badge.borderColor}`
                      : "border-slate-700"
                  }`}>
                    {badge.icon}
                  </div>

                  {/* Title */}
                  <p className={`${headingFont.className} font-semibold ${
                    isUnlocked || isComingSoon ? "text-white" : "text-white"
                  }`}>
                    {badge.title}
                  </p>

                  {/* Description */}
                  <p className={`${bodyFont.className} mt-1 text-xs ${
                    isComingSoon ? "text-slate-500" : "text-slate-400"
                  }`}>
                    {badge.description}
                  </p>

                  {/* Status */}
                  <div className="mt-3 flex items-center justify-between">
                    <span className={`${bodyFont.className} text-xs font-semibold uppercase tracking-widest ${
                      isUnlocked
                        ? "text-emerald-300"
                        : isComingSoon
                        ? "text-slate-500"
                        : "text-slate-400"
                    }`}>
                      {isUnlocked ? "✓ Unlocked" : isComingSoon ? "Hidden" : "Locked"}
                    </span>
                  </div>

                  {/* Progress */}
                  {!isComingSoon && (
                    <>
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/30">
                        <div
                          className={`h-full transition-all duration-500 ${
                            isUnlocked
                              ? "bg-emerald-500"
                              : badge.textColor?.replace("text-", "bg-") || "bg-slate-600"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <p className={`${bodyFont.className} text-xs text-slate-400`}>
                          {badge.current} of {badge.max}
                        </p>
                        <p className={`${bodyFont.className} text-xs font-semibold ${badge.textColor || "text-slate-400"}`}>
                          {percentage}%
                        </p>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </article>

        {/* Right side - Next to unlock and Portfolio */}
        <div className="space-y-6">
          {/* Next to unlock */}
          <article className="rounded-2xl border border-slate-700/60 bg-[#0a1d31]/85 p-5">
            <h3 className={`${headingFont.className} mb-1 text-lg font-bold text-white`}>Next to unlock</h3>
            <p className={`${bodyFont.className} mb-4 text-xs text-slate-400`}>Closest badge to earning</p>

            {(() => {
              const candidates = badges
                .filter((b) => b.status !== "unlocked" && b.status !== "coming-soon")
                .map((b) => ({
                  ...b,
                  progress: b.max > 0 ? (b.current / b.max) * 100 : 0,
                }))
                .sort((a, b) => b.progress - a.progress);

              const closestBadge = candidates[0];

              if (!closestBadge) {
                return (
                  <div className="rounded-xl border border-slate-700 bg-slate-900/30 p-4 text-center">
                    <p className={`${bodyFont.className} text-xs text-slate-400`}>All badges unlocked! 🎉</p>
                  </div>
                );
              }

              const percentage = closestBadge.max > 0 ? Math.round((closestBadge.current / closestBadge.max) * 100) : 0;
              const remaining = closestBadge.max - closestBadge.current;
              const tieCount = candidates.filter((c) => Math.round(c.progress) === percentage).length;
              const actionByBadge = {
                "consistent-builder": `Track ${remaining} more competition${remaining === 1 ? "" : "s"}`,
                champion: `Win ${remaining} more competition${remaining === 1 ? "" : "s"}`,
                certified: `Attach ${remaining} more certificate${remaining === 1 ? "" : "s"}`,
                streak: `Stay active for ${remaining} more month${remaining === 1 ? "" : "s"}`,
              };
              const actionText = actionByBadge[closestBadge.id] || `Complete ${remaining} more steps`;
              const guidanceText =
                tieCount > 1
                  ? `You have ${tieCount} badges tied at ${percentage}% - focus on ${closestBadge.title} first.`
                  : "You are closer than you think.";

              return (
                <>
                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
                    <p className={`${bodyFont.className} mb-3 text-xs font-semibold uppercase tracking-widest text-indigo-300`}>
                      // IN PROGRESS
                    </p>
                    <p className={`${headingFont.className} mb-3 text-lg font-semibold text-white`}>{closestBadge.title}</p>
                    <p className={`${bodyFont.className} mb-1 text-xs text-slate-400`}>{closestBadge.description}</p>
                    <p className={`${bodyFont.className} mb-3 text-xs text-slate-300`}>{guidanceText}</p>

                    <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-black/30">
                      <div
                        className="h-full bg-linear-to-r from-indigo-500 to-cyan-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <p className={`${bodyFont.className} text-xs text-slate-400`}>
                        {closestBadge.current} of {closestBadge.max} {closestBadge.title === "Consistent Builder" ? "competitions" : ""}
                      </p>
                      <p className={`${bodyFont.className} text-xs font-semibold text-indigo-300`}>{percentage}%</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-700 bg-slate-900/30 p-3">
                    <p className={`${bodyFont.className} text-xs text-slate-400`}>
                      <span className="font-semibold text-orange-400">{actionText}</span> to unlock this badge and advance to
                      milestone 2.
                    </p>
                  </div>
                </>
              );
            })()}
          </article>

          {/* Portfolio at a glance */}
          <article className="rounded-2xl border border-slate-700/60 bg-[#0a1d31]/85 p-5">
            <h3 className={`${headingFont.className} mb-4 text-lg font-bold text-white`}>Portfolio at a glance</h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-700 bg-slate-900/30 p-3 text-center">
                <p className={`${headingFont.className} text-2xl font-bold text-amber-400`}>{summary.wins}</p>
                <p className={`${bodyFont.className} mt-1 text-xs text-slate-400`}>Wins</p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900/30 p-3 text-center">
                <p className={`${headingFont.className} text-2xl font-bold text-cyan-400`}>{summary.certificates}</p>
                <p className={`${bodyFont.className} mt-1 text-xs text-slate-400`}>Certificates</p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900/30 p-3 text-center">
                <p className={`${headingFont.className} text-2xl font-bold text-emerald-400`}>{summary.techDiversity}</p>
                <p className={`${bodyFont.className} mt-1 text-xs text-slate-400`}>Tech used</p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900/30 p-3 text-center">
                <p className={`${headingFont.className} text-2xl font-bold text-indigo-400`}>{summary.total}</p>
                <p className={`${bodyFont.className} mt-1 text-xs text-slate-400`}>Entries</p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900/30 p-3 text-center">
                <p className={`${headingFont.className} text-2xl font-bold text-rose-400`}>{summary.importantCount}</p>
                <p className={`${bodyFont.className} mt-1 text-xs text-slate-400`}>Priority</p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900/30 p-3 text-center">
                <p className={`${headingFont.className} text-2xl font-bold text-slate-400`}>{summary.runners}</p>
                <p className={`${bodyFont.className} mt-1 text-xs text-slate-400`}>Runner-up</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <article className="rounded-3xl border border-slate-700/60 bg-[#0a1d31]/85 p-5 sm:p-6">
          <h3 className={`${headingFont.className} text-3xl font-bold text-white`}>Recent highlights</h3>
          <p className={`${bodyFont.className} mt-1 text-sm text-slate-400`}>Your best and most important entries</p>

          <div className="mt-5 space-y-3">
            {highlights.length === 0 ? (
              <div className="rounded-2xl border border-slate-700 bg-slate-900/20 px-4 py-5">
                <p className={`${bodyFont.className} text-sm text-slate-400`}>No highlights yet.</p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-xl text-amber-300">
                        {highlights[0].outcome?.toLowerCase().includes("win") ? "🏆" : "📌"}
                      </div>
                      <div>
                        <p className={`${headingFont.className} text-lg font-semibold text-white`}>
                          {highlights[0].title}
                        </p>
                        <p className={`${bodyFont.className} text-sm text-slate-400`}>
                          {highlights[0].createdAt
                            ? new Date(highlights[0].createdAt).toLocaleDateString()
                            : "Recent entry"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`${bodyFont.className} rounded-full px-3 py-1 text-sm font-semibold ${
                        highlights[0].outcome?.toLowerCase().includes("win")
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-indigo-500/20 text-indigo-300"
                      }`}
                    >
                      {highlights[0].outcome || "Highlight"}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {highlights[0].important ? (
                      <span className={`${bodyFont.className} rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300`}>
                        Important
                      </span>
                    ) : null}
                    {highlights[0].hasCertificate ? (
                      <span className={`${bodyFont.className} rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300`}>
                        Certificate
                      </span>
                    ) : null}
                    <span className={`${bodyFont.className} rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300`}>
                      Learning added
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-700 bg-slate-900/20 px-4 py-5">
                  <div className="flex items-center gap-3 text-slate-400">
                    <span className="text-xl">📝</span>
                    <div>
                      <p className={`${headingFont.className} text-lg text-slate-300`}>
                        Add more important entries
                      </p>
                      <p className={`${bodyFont.className} text-sm`}>
                        Mark entries as important to see them highlighted here
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </article>

        <article className="rounded-3xl border border-slate-700/60 bg-[#0a1d31]/85 p-5 sm:p-6">
          <h3 className={`${headingFont.className} text-3xl font-bold text-white`}>Top organizers</h3>
          <p className={`${bodyFont.className} mt-1 text-sm text-slate-400`}>Where you compete most</p>

          <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
            {topOrganizers.length === 0 ? (
              <p className={`${bodyFont.className} text-sm text-slate-400`}>
                Compete with more organizers to build this chart
              </p>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-amber-300">🏅</span>
                  <p className={`${headingFont.className} text-lg font-semibold text-white`}>
                    {topOrganizers[0].name}
                  </p>
                </div>
                <span className={`${bodyFont.className} rounded-full bg-indigo-500/20 px-3 py-1 text-sm font-semibold text-indigo-300`}>
                  {topOrganizers[0].count} {topOrganizers[0].count === 1 ? "entry" : "entries"}
                </span>
              </div>
            )}
          </div>

          <h4 className={`${headingFont.className} mt-6 text-2xl font-semibold text-white`}>Monthly activity</h4>
          <div className="mt-4">
            <div className="grid h-24 grid-cols-6 items-end gap-2">
              {(() => {
                const byMonthKey = new Map(
                  monthlyActivity.map((item) => [item.monthKey || "", Number(item.total) || 0])
                );

                const timeline = Array.from({ length: 6 }).map((_, i) => {
                  const d = new Date();
                  d.setDate(1);
                  d.setMonth(d.getMonth() - (5 - i));

                  const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
                  const total = byMonthKey.get(monthKey) || 0;

                  return {
                    monthKey,
                    label: d.toLocaleString("default", { month: "short" }),
                    total,
                  };
                });

                const maxTotal = Math.max(...timeline.map((m) => m.total), 1);

                return timeline.map((item, index) => {
                  const barHeight = item.total > 0 ? Math.max(14, Math.round((item.total / maxTotal) * 56)) : 4;
                  const active = index === timeline.length - 1 && item.total > 0;

                  return (
                    <div key={item.monthKey} className="flex flex-col items-center gap-2">
                      <div className="h-16 w-full rounded-md border border-slate-700/40 bg-slate-900/20 p-1">
                        <div
                          className={`w-full rounded ${active ? "bg-indigo-500" : "bg-slate-600/70"}`}
                          style={{ height: `${barHeight}px`, marginTop: `${56 - barHeight}px` }}
                        />
                      </div>
                      <p className={`${bodyFont.className} text-xs text-slate-500`}>
                        {item.label}
                      </p>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
