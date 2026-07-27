import Link from "next/link";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import Sidebar from "@/components/Sidebar";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { connectDB } from "@/lib/mongodb";
import Competition from "@/models/Competition";
import { bodyFont, headingFont } from "@/lib/typography";

function classifyOutcome(outcome) {
  if (!outcome) return "participant";

  const normalized = String(outcome).trim().toLowerCase();

  if (normalized.includes("win") || normalized.includes("winner")) {
    return "win";
  }

  if (normalized.includes("runner")) {
    return "runner";
  }

  return "participant";
}

function parseDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function getWindowStart(monthsBack) {
  if (!monthsBack) return null;
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - monthsBack + 1, 1);
}

function normalizeTextValue(value) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map((item) => normalizeTextValue(item)).filter(Boolean).join(" ").trim();
  if (value && typeof value === "object") {
    const preferred = ["text", "value", "content", "note", "description"];
    for (const key of preferred) {
      const normalized = normalizeTextValue(value[key]);
      if (normalized) return normalized;
    }
    return "";
  }
  return "";
}

function getLearningText(item) {
  const explicitCandidates = [
    item?.learning,
    item?.learnings,
    item?.keyLearning,
    item?.keyLearnings,
    item?.lessonLearned,
    item?.lessonsLearned,
    item?.takeaways,
    item?.learningOutcome,
    item?.learning_outcome,
  ];

  const explicitMatch = explicitCandidates
    .map((value) => normalizeTextValue(value))
    .find((value) => value.length > 0);
  if (explicitMatch) return explicitMatch;

  const discovered = Object.entries(item || {})
    .filter(([key]) => /learn|takeaway/i.test(String(key || "")))
    .map(([, value]) => normalizeTextValue(value))
    .find((value) => value.length > 0);

  return discovered || "";
}

function hasLearningOutcome(item) {
  const directLearning = item?.learning;
  const hasDirectLearning = directLearning !== null
    && directLearning !== undefined
    && String(directLearning).trim() !== "";
  if (hasDirectLearning) return true;

  const learningText = getLearningText(item);
  return learningText !== null && learningText !== undefined && learningText.trim().length > 0;
}

function hasDocumentation(item) {
  const fields = [item.problemStatement, item.solution, getLearningText(item)];
  return fields.some((value) => String(value || "").trim().length > 0);
}

function isFullyDocumented(item) {
  const fields = [item.problemStatement, item.solution, getLearningText(item)];
  return fields.every((value) => String(value || "").trim().length > 0);
}

function getCompetitionReferenceDate(item) {
  return parseDate(item.deadline) || parseDate(item.date) || null;
}

function getRangeAnchorDate(item) {
  return getCompetitionReferenceDate(item) || parseDate(item.createdAt) || null;
}

function getDocumentationCompletionDate(item) {
  const documentedAt = parseDate(item.documentationCompletedAt);
  if (documentedAt) return documentedAt;

  // Legacy fallback: for older records created before documentationCompletedAt existed,
  // use createdAt only when it is reasonably close to the competition date.
  const createdAt = parseDate(item.createdAt);
  const referenceDate = getCompetitionReferenceDate(item);
  if (!createdAt || !referenceDate) return null;

  const deltaDays = (createdAt.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24);
  if (deltaDays >= 0 && deltaDays <= 45) {
    return createdAt;
  }

  return null;
}

function getDocumentationSpeedDays(item) {
  const referenceDate = getCompetitionReferenceDate(item);
  const completionDate = getDocumentationCompletionDate(item);

  if (!referenceDate || !completionDate) return null;

  const rawDays = (completionDate.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24);
  if (!Number.isFinite(rawDays) || rawDays < 0) return null;

  // In real usage a fully documented entry should not resolve to instant 0 days.
  return Number(Math.max(1, rawDays).toFixed(1));
}

function getDocumentationCompletionPercent(item) {
  const fields = [item.problemStatement, item.solution, getLearningText(item)];
  const completed = fields.filter((value) => String(value || "").trim().length > 0).length;
  return Math.round((completed / fields.length) * 100);
}

function monthKeyFromDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function buildMonthlySeries(items, months = 6) {
  const now = new Date();
  const monthBuckets = [];

  for (let i = months - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthBuckets.push({
      key: monthKeyFromDate(date),
      label: date.toLocaleDateString("en-US", { month: "short" }),
    });
  }

  const countMap = new Map();
  const winMap = new Map();

  items.forEach((item) => {
    const anchorDate = getRangeAnchorDate(item);
    if (!anchorDate) return;

    const key = monthKeyFromDate(anchorDate);
    countMap.set(key, (countMap.get(key) || 0) + 1);

    if (classifyOutcome(item.outcome) === "win") {
      winMap.set(key, (winMap.get(key) || 0) + 1);
    }
  });

  return monthBuckets.map((bucket) => ({
    label: bucket.label,
    completed: countMap.get(bucket.key) || 0,
    won: winMap.get(bucket.key) || 0,
  }));
}

function buildOutcomeBreakdown(items) {
  let winner = 0;
  let runnerUp = 0;
  let participant = 0;

  items.forEach((item) => {
    const outcome = classifyOutcome(item.outcome);
    if (outcome === "win") winner += 1;
    else if (outcome === "runner") runnerUp += 1;
    else participant += 1;
  });

  return [
    { name: "Winner", value: winner },
    { name: "Runner-up", value: runnerUp },
    { name: "Participant", value: participant },
  ];
}

function calculatePerformanceScore(items, periodMonths = 6) {
  const total = items.length;
  if (!total) {
    return {
      score: 0,
      dimensions: [
        { name: "Documentation", value: 0 },
        { name: "Consistency", value: 0 },
        { name: "Learning", value: 0 },
        { name: "Stack", value: 0 },
        { name: "Win rate", value: 0 },
      ],
    };
  }

  let documented = 0;
  let learning = 0;
  let wins = 0;
  let stackEntries = 0;
  const activeMonths = new Set();

  items.forEach((item) => {
    if (hasDocumentation(item)) documented += 1;
    if (hasLearningOutcome(item)) learning += 1;
    if (classifyOutcome(item.outcome) === "win") wins += 1;

    const anchorDate = getRangeAnchorDate(item);
    if (anchorDate) {
      activeMonths.add(monthKeyFromDate(anchorDate));
    }

    const stackCount = Array.isArray(item.techStack)
      ? item.techStack.filter((tech) => String(tech || "").trim().length > 0).length
      : 0;
    stackEntries += stackCount;
  });

  const documentation = Math.round((documented / total) * 100);
  const consistency = Math.round((activeMonths.size / Math.max(periodMonths, 1)) * 100);
  const learningRate = Math.round((learning / total) * 100);
  const avgStackPerEntry = stackEntries / total;
  const stack = Math.min(100, Math.round((avgStackPerEntry / 4) * 100));
  const winRate = Math.round((wins / total) * 100);

  const score = Math.round(
    (documentation * 0.28) +
    (consistency * 0.2) +
    (learningRate * 0.18) +
    (stack * 0.14) +
    (winRate * 0.2)
  );

  return {
    score,
    dimensions: [
      { name: "Documentation", value: documentation },
      { name: "Consistency", value: consistency },
      { name: "Learning", value: learningRate },
      { name: "Stack", value: stack },
      { name: "Win rate", value: winRate },
    ],
  };
}

const DOMAIN_RULES = [
  {
    name: "AI / ML",
    keywords: ["ai", "ml", "machine learning", "deep learning", "nlp", "computer vision", "llm", "genai", "tensorflow", "pytorch"],
  },
  {
    name: "Web Development",
    keywords: ["web", "frontend", "backend", "full stack", "react", "next", "node", "express", "html", "css", "javascript", "typescript"],
  },
  {
    name: "Mobile App",
    keywords: ["android", "ios", "mobile", "flutter", "react native", "kotlin", "swift"],
  },
  {
    name: "Blockchain",
    keywords: ["blockchain", "web3", "solidity", "ethereum", "smart contract", "defi", "nft"],
  },
  {
    name: "Cybersecurity",
    keywords: ["cyber", "cybersecurity", "security", "infosec", "forensics", "vulnerability", "owasp", "penetration testing", "pentest"],
  },
  {
    name: "Data Science",
    keywords: ["data science", "data analysis", "analytics", "pandas", "numpy", "matplotlib", "seaborn", "tableau", "power bi"],
  },
  {
    name: "IoT",
    keywords: ["iot", "internet of things", "arduino", "esp32", "raspberry pi", "sensor", "embedded", "firmware"],
  },
  {
    name: "Other",
    keywords: [],
  },
];

const KNOWN_DOMAINS = new Set(DOMAIN_RULES.map((rule) => rule.name));

const LEGACY_DOMAIN_ALIASES = {
  "Web Dev": "Web Development",
  "Mobile": "Mobile App",
};

function getItemTextBlob(item) {
  const stack = Array.isArray(item.techStack) ? item.techStack.join(" ") : "";
  return [
    item.title,
    item.problemStatement,
    item.solution,
    getLearningText(item),
    item.role,
    stack,
  ]
    .map((value) => String(value || "").toLowerCase())
    .join(" ");
}

function inferDomains(item) {
  const text = getItemTextBlob(item);
  return DOMAIN_RULES
    .filter((rule) => rule.keywords.length > 0)
    .filter((rule) => rule.keywords.some((keyword) => text.includes(keyword)))
    .map((rule) => rule.name);
}

function getTaggedDomains(item) {
  const domain = String(item.domain || "").trim();
  if (!domain) return [];
  const normalizedDomain = LEGACY_DOMAIN_ALIASES[domain] || domain;
  if (KNOWN_DOMAINS.has(normalizedDomain)) return [normalizedDomain];
  return ["Other"];
}

function buildDomainWinRates(items) {
  const stats = new Map(
    DOMAIN_RULES.map((rule) => [rule.name, { name: rule.name, entries: 0, wins: 0, winRate: null }])
  );
  stats.set("Untagged", { name: "Untagged", entries: 0, wins: 0, winRate: null });

  items.forEach((item) => {
    const taggedDomains = getTaggedDomains(item);
    const matchedDomains = taggedDomains.length ? taggedDomains : inferDomains(item);
    const domains = matchedDomains.length ? matchedDomains : ["Untagged"];

    const isWin = classifyOutcome(item.outcome) === "win";
    domains.forEach((domain) => {
      const current = stats.get(domain);
      current.entries += 1;
      if (isWin) current.wins += 1;
      current.winRate = current.entries > 0
        ? Math.round((current.wins / current.entries) * 100)
        : null;
      stats.set(domain, current);
    });
  });

  return Array.from(stats.values());
}

function buildActivityMap(rawData, months = 12) {
  const bucketCount = Math.max(1, Number(months) || 12);
  const now = new Date();
  const buckets = [];

  for (let i = bucketCount - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: monthKeyFromDate(date),
      label: date.toLocaleDateString("en-US", { month: "short" }),
      total: 0,
      wins: 0,
      runners: 0,
    });
  }

  const bucketMap = new Map(buckets.map((item) => [item.key, item]));

  rawData.forEach((item) => {
    const anchorDate = getRangeAnchorDate(item);
    if (!anchorDate) return;

    const key = monthKeyFromDate(anchorDate);
    if (!bucketMap.has(key)) return;

    const bucket = bucketMap.get(key);
    bucket.total += 1;

    const outcome = classifyOutcome(item.outcome);
    if (outcome === "win") bucket.wins += 1;
    if (outcome === "runner") bucket.runners += 1;

    bucketMap.set(key, bucket);
  });

  return buckets.map((bucket) => {
    let status = "none";
    if (bucket.wins > 0) status = "won";
    else if (bucket.runners > 0) status = "runner";
    else if (bucket.total > 0) status = "competed";

    return {
      ...bucket,
      status,
    };
  });
}

function buildSeasonPattern(activityMap12) {
  const winMonths = activityMap12.filter((item) => item.wins > 0);

  if (!winMonths.length) {
    return "No win cluster yet. Build consistency over the next 2-3 months to unlock a pattern.";
  }

  if (winMonths.length === 1) {
    return `Strong month in ${winMonths[0].label}. Try to repeat this preparation cycle in upcoming events.`;
  }

  let bestPair = null;
  for (let i = 0; i < activityMap12.length - 1; i += 1) {
    const current = activityMap12[i];
    const next = activityMap12[i + 1];

    if (current.wins > 0 && next.wins > 0) {
      const score = current.wins + next.wins;
      if (!bestPair || score > bestPair.score) {
        bestPair = { first: current.label, second: next.label, score };
      }
    }
  }

  if (bestPair) {
    return `Wins clustered in ${bestPair.first}-${bestPair.second}. You perform better in this cycle, so plan key entries around it.`;
  }

  const sorted = [...winMonths].sort((a, b) => b.wins - a.wins).slice(0, 2).map((item) => item.label);
  return `Best win months are ${sorted.join(" and ")}. Use similar prep windows for upcoming competitions.`;
}

function buildHiddenStrength(domainWinRates) {
  const ranked = [...domainWinRates]
    .filter((item) => item.entries > 0 && item.name !== "Untagged")
    .sort((a, b) => {
      if ((b.winRate || 0) !== (a.winRate || 0)) return (b.winRate || 0) - (a.winRate || 0);
      return b.entries - a.entries;
    });

  if (!ranked.length) {
    return "Add tech stack tags to competitions to unlock domain strength insights.";
  }

  const top = ranked[0];
  return `${top.winRate}% win rate in ${top.name}. Enter more ${top.name} competitions to compound this strength.`;
}

function getMonthRangeOffsets(baseDate = new Date()) {
  const currentStart = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
  const nextStart = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 1);
  const prevStart = new Date(baseDate.getFullYear(), baseDate.getMonth() - 1, 1);
  return { currentStart, nextStart, prevStart };
}

function buildDocumentationSpeed(items) {
  const now = Date.now();
  const documentedSpeeds = [];

  const rows = items
    .slice()
    .sort((a, b) => {
      const aTime = parseDate(a.createdAt)?.getTime() || 0;
      const bTime = parseDate(b.createdAt)?.getTime() || 0;
      return bTime - aTime;
    })
    .slice(0, 8)
    .map((item) => {
      const title = String(item.title || "Untitled").trim() || "Untitled";
      const deadline = parseDate(item.deadline);

      const fullyDocumented = isFullyDocumented(item);
      const documentationPercent = getDocumentationCompletionPercent(item);

      const days = getDocumentationSpeedDays(item);

      if (fullyDocumented && days !== null) {
        documentedSpeeds.push(days);
      }

      if (fullyDocumented) {
        const quick = days !== null && days <= 2;
        const missingReferenceDate = days === null;
        return {
          title,
          daysLabel: missingReferenceDate ? `${documentationPercent}% documented` : `${days.toFixed(1)}d`,
          status: missingReferenceDate ? "Complete" : quick ? "Fast" : "Done",
          tone: quick ? "fast" : "done",
        };
      }

      const overdue = deadline ? deadline.getTime() < now : false;
      const hasProgress = documentationPercent > 0;

      return {
        title,
        daysLabel: `${documentationPercent}% docs`,
        status: overdue ? "Overdue" : hasProgress ? "In progress" : "Not started",
        tone: overdue ? "overdue" : hasProgress ? "progress" : "not-started",
      };
    })
    .slice(0, 3);

  const avgDays = documentedSpeeds.length
    ? Number((Math.max(1, documentedSpeeds.reduce((sum, value) => sum + value, 0) / documentedSpeeds.length)).toFixed(1))
    : null;

  let benchmarkText = "";
  if (avgDays === null) {
    benchmarkText = "No valid timing data yet";
  } else if (documentedSpeeds.length < 3) {
    benchmarkText = "Based on limited timing data";
  } else {
    const fasterThanPct = Math.round(
      (documentedSpeeds.filter((value) => value >= avgDays).length / documentedSpeeds.length) * 100
    );

    if (fasterThanPct >= 75) {
      benchmarkText = "Faster than most of your entries";
    } else if (fasterThanPct >= 55) {
      benchmarkText = "Around your usual documentation pace";
    } else {
      benchmarkText = "Below your usual documentation pace";
    }
  }

  return {
    rows,
    avgDays,
    benchmarkText,
    sampleSize: documentedSpeeds.length,
  };
}

function buildVisibilitySignals(items, projectedScore = 0) {
  const { currentStart, nextStart, prevStart } = getMonthRangeOffsets();

  const inCurrentMonth = (item) => {
    const created = parseDate(item.createdAt);
    if (!created) return false;
    return created >= currentStart && created < nextStart;
  };

  const inPrevMonth = (item) => {
    const created = parseDate(item.createdAt);
    if (!created) return false;
    return created >= prevStart && created < currentStart;
  };

  const currentItems = items.filter(inCurrentMonth);
  const prevItems = items.filter(inPrevMonth);

  const countSources = (list) => ({
    github: list.filter((item) => String(item.githubUrl || "").trim().length > 0).length,
    demo: list.filter((item) => String(item.demoUrl || "").trim().length > 0).length,
    certificate: list.filter((item) => String(item.certificateUrl || "").trim().length > 0).length,
  });

  const current = countSources(currentItems);
  const previous = countSources(prevItems);

  const totalCurrent = current.github + current.demo + current.certificate;
  const totalPrevious = previous.github + previous.demo + previous.certificate;

  const trend = totalPrevious === 0
    ? (totalCurrent > 0 ? 100 : 0)
    : Math.round(((totalCurrent - totalPrevious) / totalPrevious) * 100);

  return {
    total: totalCurrent,
    trend,
    sources: [
      { name: "GitHub", value: current.github, color: "#7c6bff" },
      { name: "Demo", value: current.demo, color: "#4f9dff" },
      { name: "Certificate", value: current.certificate, color: "#12c9a1" },
    ],
    projectedScore,
  };
}

function buildNextMoves(items, domainWinRates) {
  const missingLearning = items.filter((item) => !hasLearningOutcome(item)).length;
  const missingCertificates = items.filter((item) => String(item.certificateUrl || "").trim().length === 0).length;

  const strongestDomain = [...domainWinRates]
    .filter((item) => item.entries > 0 && item.winRate !== null && item.name !== "Untagged")
    .sort((a, b) => (b.winRate - a.winRate) || (b.entries - a.entries))[0] || null;

  const moves = [];

  moves.push({
    title: missingLearning > 0 ? "Complete missing learning notes" : "Maintain complete learning notes",
    subtitle: missingLearning > 0
      ? `${missingLearning} ${missingLearning === 1 ? "entry is" : "entries are"} missing ${missingLearning === 1 ? "a learning outcome" : "learning outcomes"}`
      : "All entries already include learning outcomes",
    impact: missingLearning > 0 ? Math.min(8, 2 + missingLearning) : 2,
    tone: "pink",
  });

  moves.push({
    title: strongestDomain ? `Enter a ${strongestDomain.name} competition` : "Add domain tags to entries",
    subtitle: strongestDomain
      ? `${strongestDomain.winRate}% win rate in this domain`
      : "Domain targeting unlocks better guidance",
    impact: strongestDomain ? Math.min(7, Math.max(4, Math.round((strongestDomain.winRate || 0) / 15))) : 4,
    tone: "teal",
  });

  moves.push({
    title: missingCertificates > 0 ? "Upload pending certificates" : "Attach proof links consistently",
    subtitle: missingCertificates > 0
      ? `${missingCertificates} entries can still add certificate proof`
      : "Keep certificate evidence consistent for credibility",
    impact: missingCertificates > 0 ? Math.min(6, 2 + Math.ceil(missingCertificates / 2)) : 3,
    tone: "amber",
  });

  return {
    moves,
    totalImpact: moves.reduce((sum, item) => sum + item.impact, 0),
  };
}

function buildRangeMetrics(items, periodMonths = 6) {
  const total = items.length;
  if (!total) {
    return {
      performance: 0,
      docSpeedDays: null,
      learningRate: 0,
      certificates: 0,
      projectedScore: 0,
      profileViewsTrend: null,
    };
  }

  let wins = 0;
  let runners = 0;
  let documented = 0;
  let documentedWithSpeed = 0;
  let totalDocSpeedDays = 0;
  let learningCompleted = 0;
  let certificates = 0;

  items.forEach((item) => {
    const outcomeType = classifyOutcome(item.outcome);
    if (outcomeType === "win") wins += 1;
    if (outcomeType === "runner") runners += 1;

    const documentedEntry = hasDocumentation(item);
    if (documentedEntry) documented += 1;

    if (hasLearningOutcome(item)) {
      learningCompleted += 1;
    }

    if (String(item.certificateUrl || "").trim().length > 0) {
      certificates += 1;
    }

    const docSpeedDays = getDocumentationSpeedDays(item);
    if (isFullyDocumented(item) && docSpeedDays !== null) {
      totalDocSpeedDays += docSpeedDays;
      documentedWithSpeed += 1;
    }
  });

  const winRate = (wins / total) * 100;
  const podiumRate = ((wins + runners) / total) * 100;
  const documentedRate = (documented / total) * 100;
  const learningRate = (learningCompleted / total) * 100;

  const performanceBreakdown = calculatePerformanceScore(items, periodMonths);
  const performance = performanceBreakdown.score;

  const projectedScoreRaw = (performance * 0.75) + (learningRate * 0.25);
  const projectedScore = Math.max(0, Math.min(100, Math.round(projectedScoreRaw)));

  const docSpeedDays = documentedWithSpeed > 0
    ? Number((totalDocSpeedDays / documentedWithSpeed).toFixed(1))
    : null;

  return {
    performance,
    docSpeedDays,
    learningRate: Math.round(learningRate),
    certificates,
    projectedScore,
    profileViewsTrend: null,
  };
}

function buildAnalytics(rawData) {
  const total = rawData.length;
  const now = Date.now();

  let wins = 0;
  let runners = 0;
  let participants = 0;
  let importantCount = 0;
  let certificates = 0;
  let overdue = 0;
  let upcoming = 0;

  const monthlyMap = new Map();
  const monthlyWinMap = new Map();
  const techMap = new Map();

  rawData.forEach((item) => {
    const outcomeType = classifyOutcome(item.outcome);

    if (outcomeType === "win") wins += 1;
    else if (outcomeType === "runner") runners += 1;
    else participants += 1;

    if (item.important) importantCount += 1;
    if (item.certificateUrl) certificates += 1;

    if (item.deadline) {
      const deadlineMs = new Date(item.deadline).getTime();
      if (!Number.isNaN(deadlineMs)) {
        if (deadlineMs < now) overdue += 1;
        else upcoming += 1;
      }
    }

    if (item.createdAt) {
      const created = new Date(item.createdAt);
      if (!Number.isNaN(created.getTime())) {
        const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}`;
        monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
        if (outcomeType === "win") {
          monthlyWinMap.set(key, (monthlyWinMap.get(key) || 0) + 1);
        }
      }
    }

    const stack = Array.isArray(item.techStack) ? item.techStack : [];
    stack.forEach((tech) => {
      const key = String(tech || "").trim();
      if (!key) return;
      techMap.set(key, (techMap.get(key) || 0) + 1);
    });
  });

  const monthlyActivity = [...monthlyMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, count]) => {
      const [year, month] = key.split("-");
      const label = new Date(Number(year), Number(month) - 1, 1).toLocaleString("default", {
        month: "short",
      });
      return {
        label: `${label} ${year.slice(2)}`,
        completed: count,
        won: monthlyWinMap.get(key) || 0,
      };
    });

  const topTech = [...techMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, usage]) => ({ name, usage }));

  const hasData = total > 0;
  const winRate = hasData ? Number(((wins / total) * 100).toFixed(1)) : 0;
  const completionRate = hasData
    ? Number(((((wins + runners) / total) * 100)).toFixed(1))
    : 0;

  const activityMap12 = buildActivityMap(rawData, 12);
  const domainWinRates = buildDomainWinRates(rawData);
  const seasonPattern = buildSeasonPattern(activityMap12);
  const hiddenStrength = buildHiddenStrength(domainWinRates);
  const docSpeed = buildDocumentationSpeed(rawData);
  const nextMoves = buildNextMoves(rawData, domainWinRates);

  const windows = {
    "1M": getWindowStart(1),
    "3M": getWindowStart(3),
    "6M": getWindowStart(6),
    ALL: null,
  };

  const filterByRange = (startDate) => (
    startDate
      ? rawData.filter((item) => {
        const anchorDate = getRangeAnchorDate(item);
        return anchorDate ? anchorDate >= startDate : false;
      })
      : rawData
  );

  const rangeCharts = Object.entries(windows).reduce((acc, [key, startDate]) => {
    const filtered = filterByRange(startDate);

    const periodMonths = key === "1M" ? 1 : key === "3M" ? 3 : key === "6M" ? 6 : 12;
    const performance = calculatePerformanceScore(filtered, periodMonths);

    acc[key] = {
      monthlyActivity: buildMonthlySeries(filtered, periodMonths),
      outcomeBreakdown: buildOutcomeBreakdown(filtered),
      performance,
      total: filtered.length,
    };

    return acc;
  }, {});

  const topStrip = Object.entries(windows).reduce((acc, [key, startDate]) => {
    const filtered = filterByRange(startDate);
    const periodMonths = key === "1M" ? 1 : key === "3M" ? 3 : key === "6M" ? 6 : 12;

    acc[key] = {
      ...buildRangeMetrics(filtered, periodMonths),
      sampleSize: filtered.length,
    };
    return acc;
  }, {});

  const rangeInsights = Object.entries(windows).reduce((acc, [key, startDate]) => {
    const filtered = filterByRange(startDate);
    const periodMonths = key === "1M" ? 1 : key === "3M" ? 3 : key === "6M" ? 6 : 12;
    const map = buildActivityMap(filtered, periodMonths);
    const domains = buildDomainWinRates(filtered);
    const docSpeed = buildDocumentationSpeed(filtered);
    const moves = buildNextMoves(filtered, domains);

    const projectedScore = topStrip[key]?.projectedScore || topStrip.ALL?.projectedScore || 0;
    const visibility = buildVisibilitySignals(filtered, projectedScore);

    acc[key] = {
      activityMap12: map,
      domainWinRates: domains,
      seasonPattern: buildSeasonPattern(map),
      hiddenStrength: buildHiddenStrength(domains),
      docSpeed,
      visibilitySignals: visibility,
      nextMoves: moves,
    };

    return acc;
  }, {});

  const visibilitySignals = buildVisibilitySignals(rawData, topStrip.ALL?.projectedScore || 0);

  return {
    summary: {
      total,
      wins,
      runners,
      participants,
      winRate,
      completionRate,
      importantCount,
      certificates,
      overdue,
      upcoming,
    },
    outcomeBreakdown: [
      { name: "Wins", value: wins },
      { name: "Runner-up", value: runners },
      { name: "Participants", value: participants },
    ],
    deadlineStatus: [
      { name: "Upcoming", value: upcoming },
      { name: "Overdue", value: overdue },
    ],
    monthlyActivity,
    topTech,
    topStrip,
    rangeCharts,
    rangeInsights,
    activityMap12,
    domainWinRates,
    seasonPattern,
    hiddenStrength,
    docSpeed,
    visibilitySignals,
    nextMoves,
    asOfDate: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
  };
}

async function getAnalyticsData() {
  await connectDB();

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return { unauthorized: true, payload: null };
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const competitions = await Competition.find({
      userId: decoded.userId,
    })
      .sort({ createdAt: 1 })
      .lean();

    return {
      unauthorized: false,
      payload: buildAnalytics(competitions),
    };
  } catch {
    return { unauthorized: true, payload: null };
  }
}

export default async function AnalyticsPage() {
  const { unauthorized, payload } = await getAnalyticsData();

  return (
    <div className="flex min-h-[calc(100vh-73px)] bg-[#040a18] text-slate-100">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        {unauthorized ? (
          <section className="mx-auto mt-16 max-w-xl rounded-2xl border border-slate-700 bg-[#0a1f34]/80 p-8 text-center shadow-2xl">
            <h1 className={`${headingFont.className} text-2xl font-bold text-white`}>Analytics Unavailable</h1>
            <p className={`${bodyFont.className} mt-3 text-slate-300`}>
              Please log in to view your personal competition analytics dashboard.
            </p>
            <Link
              href="/auth/login"
              className={`${bodyFont.className} mt-6 inline-flex rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-400`}
            >
              Go to Login
            </Link>
          </section>
        ) : (
          <AnalyticsDashboard data={payload} />
        )}
      </main>
    </div>
  );
}