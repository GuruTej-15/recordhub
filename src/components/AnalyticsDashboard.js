"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { bodyFont, headingFont } from "@/lib/typography";
import {
  IconFast,
  IconCheck,
  IconClock,
  IconAlertCircle,
  IconGithub,
  IconLink,
  IconAward,
  IconTarget,
  IconFileText,
  IconTrendingUp,
  IconLayers,
  IconFlag,
  IconBook,
  IconLightbulb,
} from "@/components/icons/AnalyticsIcons";

const OUTCOME_COLORS = ["#f5b12f", "#7a6af8", "#4f5882"];
const DEADLINE_COLORS = ["#22c55e", "#ef4444"];
const PERFORMANCE_COLORS = ["#14dcb7", "#7c6bff", "#4f9dff", "#f5b12f", "#ff4f7b"];
const ANALYTICS_NUMBER_LG = `${headingFont.className} text-4xl sm:text-5xl font-bold tracking-tight`;
const ANALYTICS_NUMBER_XL = `${headingFont.className} text-5xl sm:text-6xl font-bold tracking-tight`;
const ANALYTICS_LABEL = `${bodyFont.className} text-sm text-slate-400`;
const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

function resolveDefaultRange(data) {
  const oneMonthTotal = data?.rangeCharts?.["1M"]?.total || 0;
  const threeMonthTotal = data?.rangeCharts?.["3M"]?.total || 0;

  if (threeMonthTotal > 0) return "3M";
  if (oneMonthTotal > 0) return "1M";
  return "3M";
}

function TopMetricCard({ title, value, helper, accent = "#64748b", trend = null, icon: Icon = null }) {
  return (
    <article className="relative border border-slate-800 bg-[#060b1d] px-4 py-5 sm:px-5 sm:py-6 md:px-5 md:py-6 lg:px-5 lg:py-6 transition-all hover:border-slate-700">
      <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: accent }} aria-hidden="true" />
      
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className={`${bodyFont.className} text-xs uppercase tracking-[0.24em] text-slate-500 font-medium truncate`}>{title}</p>
          <p className={`${headingFont.className} mt-2 text-4xl sm:text-5xl leading-none font-bold tracking-tight`} style={{ color: accent }}>{value}</p>
        </div>
        {Icon && (
          <div className="shrink-0 mt-1" style={{ color: accent }}>
            <Icon className="w-5 h-5 sm:w-5 sm:h-5 md:w-5 md:h-5" />
          </div>
        )}
      </div>

      <p className={`${bodyFont.className} mt-2 sm:mt-3 text-sm leading-snug text-slate-400`}>{helper}</p>
      
      {trend ? (
        <div className="mt-2 sm:mt-3 flex items-center gap-1">
          <IconTrendingUp className="w-4 h-4 text-emerald-400" />
          <p className={`${headingFont.className} text-base sm:text-lg font-semibold text-emerald-400`}>{trend}</p>
        </div>
      ) : null}
    </article>
  );
}

export default function AnalyticsDashboard({ data }) {
  const [range, setRange] = useState(() => resolveDefaultRange(data));
  const summary = data?.summary || {
    total: 0,
    wins: 0,
    runners: 0,
    participants: 0,
    winRate: 0,
    completionRate: 0,
    importantCount: 0,
    certificates: 0,
    overdue: 0,
    upcoming: 0,
  };

  const monthlyActivity = data?.monthlyActivity || EMPTY_ARRAY;
  const outcomeBreakdown = data?.outcomeBreakdown || EMPTY_ARRAY;
  const topStrip = data?.topStrip || EMPTY_OBJECT;
  const rangeCharts = data?.rangeCharts || EMPTY_OBJECT;
  const rangeInsights = data?.rangeInsights || EMPTY_OBJECT;
  const activityMap12 = data?.activityMap12 || EMPTY_ARRAY;
  const domainWinRates = data?.domainWinRates || EMPTY_ARRAY;
  const seasonPattern = data?.seasonPattern || "";
  const hiddenStrength = data?.hiddenStrength || "";
  const docSpeed = data?.docSpeed || { rows: [], avgDays: null, benchmarkText: "No valid timing data yet", sampleSize: 0 };
  const visibilitySignals = data?.visibilitySignals || {
    total: 0,
    trend: 0,
    sources: [],
    projectedScore: 0,
  };
  const nextMoves = data?.nextMoves || { moves: [], totalImpact: 0 };
  const asOfDate = data?.asOfDate || "";

  const stripMetrics = useMemo(
    () => topStrip[range] || topStrip.ALL || {
      performance: 0,
      docSpeedDays: null,
      learningRate: 0,
      certificates: 0,
      projectedScore: 0,
      profileViewsTrend: null,
      sampleSize: 0,
    },
    [topStrip, range]
  );

  const activeRangeChart = useMemo(
    () => rangeCharts[range] || rangeCharts.ALL || {
      monthlyActivity: [],
      outcomeBreakdown: [
        { name: "Winner", value: 0 },
        { name: "Runner-up", value: 0 },
        { name: "Participant", value: 0 },
      ],
      performance: {
        score: 0,
        dimensions: [
          { name: "Documentation", value: 0 },
          { name: "Consistency", value: 0 },
          { name: "Learning", value: 0 },
          { name: "Stack", value: 0 },
          { name: "Win rate", value: 0 },
        ],
      },
      total: 0,
    },
    [rangeCharts, range]
  );

  const activeRangeInsight = useMemo(
    () => rangeInsights[range] || rangeInsights.ALL || {
      activityMap12,
      domainWinRates,
      seasonPattern,
      hiddenStrength,
      docSpeed,
      visibilitySignals,
      nextMoves,
    },
    [
      rangeInsights,
      range,
      activityMap12,
      domainWinRates,
      seasonPattern,
      hiddenStrength,
      docSpeed,
      visibilitySignals,
      nextMoves,
    ]
  );

  const hasRecords = summary.total > 0;

  const monthlySeries = activeRangeChart.monthlyActivity?.length
    ? activeRangeChart.monthlyActivity
    : monthlyActivity;

  const oneMonthChart = rangeCharts["1M"] || {
    monthlyActivity: [],
    total: 0,
  };

  const monthlyActiveMonths = monthlySeries.filter((item) => (item.completed || 0) > 0).length;
  const oneMonthActiveMonths = (oneMonthChart.monthlyActivity || []).filter((item) => (item.completed || 0) > 0).length;

  const useOneMonthMonthlyChart = range !== "1M"
    && monthlyActiveMonths <= 1
    && oneMonthActiveMonths > 0;

  const monthlyChartSeries = useOneMonthMonthlyChart
    ? (oneMonthChart.monthlyActivity || [])
    : monthlySeries;

  const monthlyChartTotal = useOneMonthMonthlyChart
    ? (oneMonthChart.total || 0)
    : (activeRangeChart.total || 0);

  const monthlyChartNote = monthlyChartTotal > 0
    ? `Based on ${monthlyChartTotal} competition${monthlyChartTotal === 1 ? "" : "s"} · Add more entries to see trends`
    : "";

  const outcomeSeries = activeRangeChart.outcomeBreakdown?.length
    ? activeRangeChart.outcomeBreakdown
    : outcomeBreakdown;

  const performance = activeRangeChart.performance || {
    score: 0,
    dimensions: [
      { name: "Documentation", value: 0 },
      { name: "Consistency", value: 0 },
      { name: "Learning", value: 0 },
      { name: "Stack", value: 0 },
      { name: "Win rate", value: 0 },
    ],
  };

  const outcomeTotal = outcomeSeries.reduce((sum, item) => sum + item.value, 0);
  const performanceDonut = [
    { name: "Score", value: performance.score },
    { name: "Rest", value: Math.max(100 - performance.score, 0) },
  ];

  const mapSeries = activeRangeInsight.activityMap12 || activityMap12;
  const domainSeries = activeRangeInsight.domainWinRates || domainWinRates;
  const hasUntaggedEntries = domainSeries.some(
    (domain) => domain.name === "Untagged" && (domain.entries || 0) > 0
  );
  const visibleDomainSeries = domainSeries.filter(
    (domain) => (domain.entries || 0) > 0 && domain.name !== "Untagged"
  );
  const showDomainUnlockNote = visibleDomainSeries.length === 0 || hasUntaggedEntries;
  const patternText = activeRangeInsight.seasonPattern || seasonPattern;
  const hiddenStrengthText = activeRangeInsight.hiddenStrength || hiddenStrength;
  const docSpeedData = activeRangeInsight.docSpeed || docSpeed;
  const visibilityData = activeRangeInsight.visibilitySignals || visibilitySignals;
  const nextMovesData = activeRangeInsight.nextMoves || nextMoves;

  const maxVisibility = Math.max(1, ...(visibilityData.sources || []).map((item) => item.value || 0));
  const activeMapMonths = mapSeries.filter((month) => (month.total || 0) > 0).length;
  const emptyMapMonths = Math.max(0, mapSeries.length - activeMapMonths);
  const mapRangeLabel = range === "ALL" ? "12" : range.replace("M", "");

  const docSpeedLabel = stripMetrics.docSpeedDays === null
    ? "N/A"
    : `${stripMetrics.docSpeedDays}d`;

  const certificatesLabel = String(stripMetrics.certificates || 0);

  const learningHelper = `${stripMetrics.sampleSize} entries in range`;

  return (
    <div className="space-y-8">
      <section className="overflow-hidden border border-slate-800 bg-[#040916]">
        <div className="flex flex-col gap-4 border-b border-slate-800 px-5 py-5 sm:px-7 sm:py-6 lg:flex-row lg:items-center lg:justify-between">
          <h1 className={`${headingFont.className} text-3xl sm:text-4xl font-bold text-slate-50`}>Competition Intelligence</h1>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-2xl border border-slate-800 bg-[#0a1228] p-1.5">
              {[
                { key: "1M", label: "1M" },
                { key: "3M", label: "3M" },
                { key: "6M", label: "6M" },
                { key: "ALL", label: "All" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setRange(item.key)}
                  className={`${bodyFont.className} rounded-xl px-3.5 py-2 text-sm font-semibold transition duration-200 sm:px-4.5 sm:py-2.5 sm:text-base ${
                    range === item.key
                      ? "bg-[#7c6bff] text-white shadow-lg shadow-indigo-500/30"
                      : "text-slate-400 hover:text-slate-200 hover:bg-[#0f1938]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <p className={`${bodyFont.className} text-xs tracking-widest text-slate-500 sm:text-sm bg-[#0a1228] px-3 py-2 rounded-lg`}>{asOfDate}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 sm:gap-4 sm:p-7 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          <TopMetricCard
            title="Performance"
            value={stripMetrics.performance}
            helper="5-dimension score - see breakdown below"
            accent="#7c6bff"
            icon={IconAward}
          />
          <TopMetricCard
            title="Doc Speed"
            value={docSpeedLabel}
            helper="Complete an entry to see your speed"
            accent="#14dcb7"
            icon={IconFast}
          />
          <TopMetricCard
            title="Learning Rate"
            value={`${stripMetrics.learningRate}%`}
            helper={learningHelper}
            accent="#fbbf24"
            icon={IconBook}
          />
          <TopMetricCard
            title="Certificates"
            value={certificatesLabel}
            helper="uploaded in selected range"
            accent="#4f9dff"
            icon={IconCheck}
          />
          <TopMetricCard
            title="Projected Score"
            value={stripMetrics.projectedScore}
            helper="derived from performance + learning"
            accent="#22c55e"
            icon={IconTarget}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <article className="rounded-3xl border border-slate-800 bg-[#060b1d] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <IconLayers className="w-5 h-5 text-indigo-400" />
            <h2 className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-100`}>Monthly activity</h2>
          </div>
          <p className={`${bodyFont.className} text-slate-500 sm:text-lg ml-8`}>Competitions entered vs wins per month</p>

          {monthlyChartSeries.length === 0 ? (
            <p className={`${bodyFont.className} py-20 text-center text-sm text-slate-400`}>No activity yet.</p>
          ) : (
            <>
              {monthlyChartNote ? (
                <p className={`${bodyFont.className} mt-3 text-sm text-slate-400`}>{monthlyChartNote}</p>
              ) : null}

              <div className="mt-6 w-full" style={{ height: "320px", display: "flex", alignItems: "center" }}>
                <ResponsiveContainer width="100%" height={300} minWidth={0} minHeight={0}>
                  <BarChart data={monthlyChartSeries} margin={{ top: 16, right: 12, left: -12, bottom: 12 }} barGap={8}>
                    <CartesianGrid stroke="#1a2240" vertical={false} />
                    <XAxis dataKey="label" stroke="#586087" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#586087" }} />
                    <YAxis allowDecimals={false} stroke="#586087" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#586087" }} />
                    <Tooltip
                      cursor={{ fill: "rgba(124,107,255,0.12)" }}
                      contentStyle={{
                        background: "#0a1126",
                        border: "1px solid #273158",
                        borderRadius: "12px",
                        color: "#e2e8f0",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                      }}
                    />
                    <Bar dataKey="completed" fill="#7a6af8" radius={[8, 8, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="won" fill="#12c9a1" radius={[8, 8, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                <span className={`${bodyFont.className} inline-flex items-center gap-2.5 text-sm sm:text-base text-slate-400`}>
                  <span className="h-4 w-4 rounded-md bg-[#7a6af8]" />
                  <span>Competed</span>
                </span>
                <span className={`${bodyFont.className} inline-flex items-center gap-2.5 text-sm sm:text-base text-slate-400`}>
                  <span className="h-4 w-4 rounded-md bg-[#12c9a1]" />
                  <span>Won</span>
                </span>
              </div>
            </>
          )}
        </article>

        <article className="rounded-3xl border border-slate-800 bg-[#060b1d] p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <IconFlag className="w-5 h-5 text-amber-400" />
            <h2 className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-100`}>Outcome breakdown</h2>
          </div>
          <p className={`${bodyFont.className} text-slate-500 sm:text-base ml-8 mb-4`}>Winner / Runner-up / Participant split</p>

          {!hasRecords ? (
            <p className={`${bodyFont.className} py-20 text-center text-sm text-slate-400`}>No outcomes available.</p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 lg:gap-6 lg:grid-cols-2">
              <div className="flex justify-center items-start">
                <div className="relative h-48 w-48 sm:h-52 sm:w-52 flex items-center justify-center shrink-0">
                  <PieChart width={208} height={208}>
                    <Pie
                      data={outcomeSeries}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={80}
                      stroke="none"
                    >
                      {outcomeSeries.map((entry, index) => (
                        <Cell key={`${entry.name}-${entry.value}`} fill={OUTCOME_COLORS[index % OUTCOME_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#0a1126",
                        border: "1px solid #273158",
                        borderRadius: "12px",
                        color: "#e2e8f0",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                      }}
                    />
                  </PieChart>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <p className={`${headingFont.className} text-5xl font-bold text-slate-50`}>{outcomeTotal}</p>
                    <p className={`${bodyFont.className} text-xs tracking-[0.18em] text-slate-500 mt-1`}>TOTAL</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 min-w-0">
                {outcomeSeries.map((item, index) => {
                  const color = OUTCOME_COLORS[index % OUTCOME_COLORS.length];
                  const width = outcomeTotal > 0 ? Math.max(10, Math.round((item.value / outcomeTotal) * 100)) : 10;

                  return (
                    <div key={item.name} className="min-w-0">
                      <div className="mb-1.5 grid grid-cols-[auto_1fr_auto] items-center gap-2">
                        <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                        <p className={`${bodyFont.className} text-sm sm:text-base font-medium text-slate-300 truncate`}>{item.name}</p>
                        <p className={`${headingFont.className} text-lg sm:text-xl font-bold shrink-0`} style={{ color }}>{item.value}</p>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-800/50">
                        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${width}%`, backgroundColor: color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </article>

        <article className="rounded-3xl border border-slate-800 bg-[#060b1d] p-5 sm:p-6">
          <div className="flex items-start justify-between mb-1">
            <div className="flex items-center gap-3">
              <IconFileText className="w-5 h-5 text-teal-400" />
              <h2 className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-100`}>Performance score</h2>
            </div>
            <p className={`${ANALYTICS_NUMBER_LG} text-[#7a6af8]`}>{performance.score}</p>
          </div>
          <p className={`${bodyFont.className} text-slate-500 sm:text-base ml-8 mb-4`}>5-dimension breakdown</p>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:gap-6 lg:grid-cols-2">
            <div className="flex justify-center items-start">
              <div className="relative h-36 w-36 flex items-center justify-center shrink-0">
                <PieChart width={144} height={144}>
                  <Pie
                    data={performanceDonut}
                    dataKey="value"
                    innerRadius={36}
                    outerRadius={52}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                  >
                    <Cell fill="#14dcb7" />
                    <Cell fill="#1a223f" />
                  </Pie>
                </PieChart>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <p className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-50`}>{performance.score}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 min-w-0">
              {performance.dimensions.map((item, index) => {
                const color = PERFORMANCE_COLORS[index % PERFORMANCE_COLORS.length];
                const width = Math.max(8, item.value);

                return (
                  <div key={item.name} className="min-w-0 grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-3">
                    <p className={`${bodyFont.className} text-xs sm:text-sm font-medium text-slate-400 truncate`}>{item.name}</p>
                    <div className="h-2.5 rounded-full bg-slate-800/70 min-w-0">
                      <div className="h-full rounded-full transition-all duration-300" style={{ width: `${width}%`, backgroundColor: color }} />
                    </div>
                    <p className={`${headingFont.className} text-lg sm:text-xl font-bold text-right shrink-0`} style={{ color }}>{item.value}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      </section>

      <section className="grid auto-rows-min grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <article className="self-start h-auto min-h-0 rounded-3xl border border-slate-800 bg-[#060b1d] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <IconLightbulb className="w-5 h-5 text-cyan-400" />
            <h2 className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-100`}>{mapRangeLabel}-month activity map</h2>
          </div>
          <p className={`${bodyFont.className} text-slate-500 sm:text-lg ml-8`}>When you compete and how you perform</p>

          {emptyMapMonths > 0 ? (
            <div className="mt-4 rounded-2xl border border-slate-700 bg-[#0a1228] px-4 py-3">
              <p className={`${bodyFont.className} text-sm text-slate-300`}>
                {activeMapMonths > 0
                  ? `Only ${activeMapMonths} of ${mapSeries.length} months have activity. Compete more to fill your activity map.`
                  : "No activity yet in this range. Compete more to fill your activity map."}
              </p>
            </div>
          ) : null}

          <div className="mt-6 grid grid-cols-6 gap-2.5 sm:grid-cols-12">
            {mapSeries.map((month) => {
              const toneClass = month.status === "won"
                ? "border-amber-500/60 bg-amber-500/20 text-amber-300"
                : month.status === "runner"
                  ? "border-teal-500/50 bg-teal-500/18 text-teal-300"
                  : month.status === "competed"
                    ? "border-indigo-500/50 bg-indigo-500/18 text-indigo-300"
                    : "border-slate-800 bg-[#0a1021] text-slate-700";

              return (
                <div key={month.key} className="space-y-2">
                  <p className={`${bodyFont.className} text-center text-xs font-medium text-slate-500`}>{month.label}</p>
                  <div className={`flex h-10 items-center justify-center rounded-lg border text-sm font-bold transition-all hover:shadow-lg ${toneClass}`}>
                    {month.total > 0 ? month.total : "—"}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:flex-wrap">
            <span className={`${bodyFont.className} inline-flex items-center gap-2 text-sm text-slate-500 font-medium`}>
              <span className="h-3.5 w-3.5 rounded border border-slate-700 bg-[#0a1021]" />
              None
            </span>
            <span className={`${bodyFont.className} inline-flex items-center gap-2 text-sm text-slate-500 font-medium`}>
              <span className="h-3.5 w-3.5 rounded border border-indigo-500/50 bg-indigo-500/18" />
              Competed
            </span>
            <span className={`${bodyFont.className} inline-flex items-center gap-2 text-sm text-slate-500 font-medium`}>
              <span className="h-3.5 w-3.5 rounded border border-teal-500/50 bg-teal-500/18" />
              Runner-up
            </span>
            <span className={`${bodyFont.className} inline-flex items-center gap-2 text-sm text-slate-500 font-medium`}>
              <span className="h-3.5 w-3.5 rounded border border-amber-500/60 bg-amber-500/20" />
              Won
            </span>
          </div>

          <div className="mt-6 rounded-2xl border border-indigo-500/25 bg-indigo-500/10 px-5 py-4">
            <p className={`${bodyFont.className} text-sm sm:text-base text-slate-300 leading-relaxed`}>
              <span className="font-semibold text-indigo-300">📊 Pattern: </span>
              {patternText}
            </p>
          </div>
        </article>

        <article className="self-start rounded-3xl border border-slate-800 bg-[#060b1d] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <IconAward className="w-5 h-5 text-emerald-400" />
            <h2 className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-100`}>Win rate by domain</h2>
          </div>
          <p className={`${bodyFont.className} text-slate-500 sm:text-lg ml-8`}>Where you enter and where you win</p>
          {showDomainUnlockNote ? (
            <p className={`${bodyFont.className} mt-3 text-sm text-amber-300`}>Tag domains on your entries to unlock this chart.</p>
          ) : null}

          <div className="mt-6 space-y-5">
            {visibleDomainSeries.map((domain, index) => {
              const barColor = index === 0
                ? "#22c55e"
                : index === 1
                  ? "#7c6bff"
                  : index === 2
                    ? "#22d3ee"
                    : "#64748b";

              const width = domain.winRate === null ? 0 : Math.max(6, domain.winRate);

              return (
                <div key={domain.name} className="grid grid-cols-[6.5rem_minmax(0,1fr)_7.5rem] items-center gap-4 sm:grid-cols-[8.5rem_minmax(0,1fr)_8.5rem]">
                  <p className={`${bodyFont.className} text-base sm:text-lg font-medium text-slate-300`}>{domain.name}</p>

                  <div className="h-3 rounded-full bg-slate-900/75">
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: `${width}%`, backgroundColor: barColor }} />
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <p className={`${headingFont.className} text-lg sm:text-2xl font-bold`} style={{ color: domain.winRate === null ? "#64748b" : barColor }}>
                      {domain.winRate === null ? "—" : `${domain.winRate}%`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-5 py-4">
            <p className={`${bodyFont.className} text-sm sm:text-base text-slate-300 leading-relaxed`}>
              <span className="font-semibold text-emerald-300">💡 Hidden strength: </span>
              {hiddenStrengthText}
            </p>
          </div>
        </article>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <article className="rounded-3xl border border-slate-800 bg-[#060b1d] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <IconFileText className="w-5 h-5 text-emerald-400" />
            <h2 className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-100`}>Documentation speed</h2>
          </div>
          <p className={`${bodyFont.className} text-slate-500 sm:text-lg ml-8`}>Entry progress and completion speed</p>

          <div className="mt-6 space-y-3">
            {(docSpeedData.rows || []).map((row, index) => {
              const toneClass = row.tone === "overdue"
                ? "border-red-500/35 bg-red-500/10"
                : row.tone === "progress"
                  ? "border-amber-500/30 bg-amber-500/10"
                  : row.tone === "not-started"
                  ? "border-slate-700 bg-[#10162e]"
                  : "border-slate-700 bg-[#10162e]";

              const badgeClass = row.tone === "overdue"
                ? "bg-red-500/20 text-red-300"
                : row.tone === "fast"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : row.tone === "progress"
                    ? "bg-amber-500/20 text-amber-300"
                  : "bg-indigo-500/20 text-indigo-300";

              const IconForTone = row.tone === "overdue" ? IconAlertCircle : row.tone === "fast" ? IconFast : IconClock;

              return (
                <div key={`${row.title}-${index}`} className={`rounded-xl border px-4 py-3.5 transition-colors hover:border-slate-700/50 ${toneClass}`}>
                  <div className="flex items-start gap-3 min-w-0">
                    <IconForTone className="w-5 h-5 shrink-0 mt-0.5" style={{ color: row.tone === "overdue" ? "#ef4444" : row.tone === "fast" ? "#22c55e" : "#94a3b8" }} />
                    <p className={`${headingFont.className} text-base sm:text-lg font-semibold text-slate-100 truncate`}>{row.title}</p>
                  </div>
                  <div className="mt-2 ml-8 flex items-center justify-between gap-3">
                    <p className={`${bodyFont.className} text-sm sm:text-base font-medium text-slate-400`}>{row.daysLabel}</p>
                    <span className={`${bodyFont.className} rounded-full px-3 py-1 text-xs sm:text-sm font-semibold whitespace-nowrap ${badgeClass}`}>{row.status}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7 pt-6 border-t border-slate-800">
            <p className={`${ANALYTICS_LABEL} mb-2`}>Average documentation time</p>
            <p className={`${ANALYTICS_NUMBER_XL} text-[#14dcb7]`}>
              {docSpeedData.avgDays === null ? "—" : `${docSpeedData.avgDays}d`}
            </p>
            <p className={`${ANALYTICS_LABEL} mt-2`}>
              {docSpeedData.benchmarkText || "No valid timing data yet"}
            </p>
            {docSpeedData.sampleSize > 0 ? (
              <p className={`${ANALYTICS_LABEL} mt-1`}>{docSpeedData.sampleSize} documented entries measured</p>
            ) : null}
          </div>
        </article>

        <article className="rounded-3xl border border-slate-800 bg-[#060b1d] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <IconCheck className="w-5 h-5 text-teal-400" />
            <h2 className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-100`}>Certificates uploaded</h2>
          </div>
          <p className={`${bodyFont.className} text-slate-500 sm:text-lg ml-8`}>In selected time range</p>

          <p className={`${ANALYTICS_NUMBER_XL} mt-6 text-teal-400`}>{visibilityData.sources?.find((s) => s.name === "Certificate")?.value || 0}</p>

          {(visibilityData.sources?.find((s) => s.name === "Certificate")?.value || 0) === 0 ? (
            <div className="mt-4 rounded-xl border border-teal-500/25 bg-teal-500/10 px-4 py-3">
              <p className={`${bodyFont.className} text-sm text-slate-200`}>
                Upload certificate URLs from competitions you won or participated in.
              </p>
            </div>
          ) : null}

          <div className="mt-7 pt-6 border-t border-slate-700 rounded-2xl">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconGithub className="w-4 h-4 text-indigo-400" />
                  <p className={`${bodyFont.className} text-sm font-medium text-slate-400`}>GitHub links</p>
                </div>
                <p className={`${headingFont.className} text-lg font-bold text-slate-200`}>{visibilityData.sources?.find((s) => s.name === "GitHub")?.value || 0}</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconLink className="w-4 h-4 text-blue-400" />
                  <p className={`${bodyFont.className} text-sm font-medium text-slate-400`}>Demo URLs</p>
                </div>
                <p className={`${headingFont.className} text-lg font-bold text-slate-200`}>{visibilityData.sources?.find((s) => s.name === "Demo")?.value || 0}</p>
              </div>
            </div>
          </div>
        </article>

        <article className="rounded-3xl border border-slate-800 bg-[#060b1d] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <IconLightbulb className="w-5 h-5 text-amber-400" />
            <h2 className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-slate-100`}>Your next 3 moves</h2>
          </div>
          <p className={`${bodyFont.className} text-slate-500 sm:text-lg ml-8`}>Ranked by score impact</p>

          <div className="mt-6 space-y-3">
            {(nextMovesData.moves || []).slice(0, 3).map((move, index) => {
              const rankBg = move.tone === "teal"
                ? "bg-teal-500/20 text-teal-300"
                : move.tone === "amber"
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-pink-500/20 text-pink-300";

              const borderClass = move.tone === "teal"
                ? "border-teal-500/30"
                : move.tone === "amber"
                  ? "border-amber-500/30"
                  : "border-pink-500/30";

              return (
                <div key={`${move.title}-${index}`} className={`flex items-start justify-between gap-3 rounded-xl border ${borderClass} bg-slate-900/30 px-4 py-4 transition-all hover:bg-slate-900/50`}>
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className={`${headingFont.className} mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-lg text-base font-bold shrink-0 ${rankBg}`}>
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`${headingFont.className} text-base sm:text-lg font-bold text-slate-100 leading-tight`}>{move.title}</p>
                      <p className={`${bodyFont.className} text-sm sm:text-base text-slate-400 mt-1 leading-relaxed`}>{move.subtitle}</p>
                    </div>
                  </div>

                  <p className={`${headingFont.className} text-2xl sm:text-3xl font-bold text-emerald-400 shrink-0 ml-2`}>+{move.impact}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-800">
            <div className="rounded-xl bg-linear-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 px-4 py-3">
              <p className={`${bodyFont.className} text-sm sm:text-base text-slate-300 font-medium`}>
                Complete all 3 moves <span className="text-emerald-400 font-bold">+{nextMovesData.totalImpact} pts</span>
              </p>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
