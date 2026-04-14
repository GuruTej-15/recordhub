import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Competition from "@/models/Competition";
import ProfileDashboardClient from "@/components/ProfileDashboardClient";
import { bodyFont, headingFont } from "@/lib/typography";

function classifyOutcome(outcome) {
  const value = String(outcome || "").trim().toLowerCase();
  if (!value) return "participant";
  if (value.includes("win") || value.includes("winner")) return "win";
  if (value.includes("runner")) return "runner";
  return "participant";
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

function getInitials(name, email) {
  const safeName = String(name || "").trim();
  if (safeName) {
    const parts = safeName.split(" ").filter(Boolean);
    return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join("");
  }
  return String(email || "U").slice(0, 2).toUpperCase();
}

export default async function ProfilePage({ params }) {
  const { id } = await params;

  await connectDB();

  let user = null;
  let competitions = [];

  try {
    [user, competitions] = await Promise.all([
      User.findById(id).select("name email avatar profilePic profileUrl createdAt bio location college skills githubUrl linkedinUrl websiteUrl").lean(),
      Competition.find({ userId: id }).sort({ createdAt: -1 }).lean(),
    ]);
  } catch {
    user = null;
    competitions = [];
  }

  if (!user) {
    return (
      <div className="mx-auto mt-16 max-w-xl rounded-2xl border border-slate-700 bg-[#0a1f34]/80 p-8 text-center text-slate-100 shadow-2xl">
        <h1 className={`${headingFont.className} text-2xl font-bold text-white`}>Profile Not Found</h1>
        <p className={`${bodyFont.className} mt-3 text-slate-300`}>The requested user profile does not exist.</p>
      </div>
    );
  }

  const now = new Date();
  const nowTime = now.getTime();

  const normalizedComps = competitions.map((comp) => {
    const deadlineDate = comp?.deadline ? new Date(comp.deadline) : null;
    const isExpired = deadlineDate && !Number.isNaN(deadlineDate.getTime())
      ? deadlineDate.getTime() < nowTime
      : false;

    return {
      _id: String(comp._id),
      title: comp.title || "",
      organizer: comp.organizer || "",
      role: comp.role || "",
      deadline: comp.deadline ? new Date(comp.deadline).toISOString() : "",
      createdAt: comp.createdAt ? new Date(comp.createdAt).toISOString() : "",
      outcome: comp.outcome || "",
      outcomeType: classifyOutcome(comp.outcome),
      problemStatement: comp.problemStatement || "",
      solution: comp.solution || "",
      learning: comp.learning || "",
      certificateUrl: comp.certificateUrl || "",
      teamSize: Number(comp.teamSize) || null,
      githubUrl: comp.githubUrl || "",
      demoUrl: comp.demoUrl || "",
      techStack: Array.isArray(comp.techStack) ? comp.techStack.filter(Boolean) : [],
      isExpired,
    };
  });

  const total = normalizedComps.length;
  const wins = normalizedComps.filter((c) => c.outcomeType === "win").length;
  const runners = normalizedComps.filter((c) => c.outcomeType === "runner").length;
  const certificates = normalizedComps.filter((c) => Boolean(c.certificateUrl)).length;
  const winRate = total > 0 ? Number(((wins / total) * 100).toFixed(1)) : 0;

  const techUsage = new Map();
  normalizedComps.forEach((comp) => {
    const stack = Array.isArray(comp.techStack) ? comp.techStack : [];
    stack.forEach((tech) => {
      const key = String(tech || "").trim();
      if (!key) return;
      techUsage.set(key, (techUsage.get(key) || 0) + 1);
    });
  });

  const detectedSkills = [...techUsage.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([name]) => name);

  const manualSkills = Array.isArray(user.skills)
    ? user.skills
        .map((item) => String(item || "").trim())
        .filter(Boolean)
    : [];

  const topTech = [...new Set([...manualSkills, ...detectedSkills])].slice(0, 12);

  const handle = String(user.email || "user").split("@")[0] || "user";
  const siteBase = process.env.NEXT_PUBLIC_SITE_URL || "https://recordhub.vercel.app";
  const generatedUrl = `${siteBase.replace(/\/$/, "")}/profile/${handle}`;
  const publicUrl = user.profileUrl && String(user.profileUrl).trim() 
    ? String(user.profileUrl).trim() 
    : generatedUrl;

  const profileUser = {
    _id: String(user._id),
    name: user.name || "Unnamed User",
    email: user.email || "",
    avatar: user.avatar || user.profilePic || "",
    initial: getInitials(user.name, user.email).charAt(0) || "U",
    handle,
    memberSince: formatDate(user.createdAt),
    location: user.location || "India",
    bio: user.bio || "",
    college: user.college || "",
    githubUrl: String(user.githubUrl || "").trim(),
    linkedinUrl: String(user.linkedinUrl || "").trim(),
    websiteUrl: String(user.websiteUrl || "").trim(),
    hasCustomProfileUrl: Boolean(String(user.profileUrl || "").trim()),
  };

  const stats = {
    total,
    wins,
    runners,
    certificates,
    winRate,
  };

  return (
    <ProfileDashboardClient
      user={profileUser}
      competitions={normalizedComps}
      stats={stats}
      publicUrl={publicUrl}
      topSkills={topTech}
    />
  );
}
