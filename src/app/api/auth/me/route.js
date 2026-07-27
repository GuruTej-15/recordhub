import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Competition from "@/models/Competition";
import { startPerf } from "@/lib/perf";
import { SESSION_CONFIG } from "@/lib/auth";

function unauthorizedResponse(message = "Unauthorized") {
  const response = NextResponse.json(
    { success: false, message },
    { status: 401 }
  );

  response.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });

  return response;
}

function normalizeSkills(value) {
  if (!Array.isArray(value)) return [];

  const unique = new Map();

  value.forEach((item) => {
    const skill = String(item || "").trim().replace(/\s+/g, " ").slice(0, 40);
    if (!skill) return;

    const key = skill.toLowerCase();
    if (!unique.has(key)) {
      unique.set(key, skill);
    }
  });

  return Array.from(unique.values()).slice(0, 20);
}

function normalizeHttpUrl(value) {
  const raw = String(value || "").trim().slice(0, 300);
  if (!raw) return "";

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function GET(req) {
  const endPerf = startPerf("api.auth.me.GET");

  try {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      endPerf({ status: 401, reason: "no-token" });
      return unauthorizedResponse("Unauthorized");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded?.userId ? String(decoded.userId) : "";

    if (!userId) {
      endPerf({ status: 401, reason: "invalid-token" });
      return unauthorizedResponse("Unauthorized");
    }

    await connectDB();

    const dbUser = await User.findById(userId).select("name email avatar profilePic profileUrl bio location college skills githubUrl linkedinUrl websiteUrl createdAt sessionId lastActivityAt").lean();

    if (!dbUser) {
      endPerf({ status: 404, reason: "user-not-found" });
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Verify session ID matches
    if (decoded.sessionId !== dbUser.sessionId) {
      endPerf({ status: 401, reason: "session-mismatch" });
      return unauthorizedResponse("Unauthorized - Session mismatch");
    }

    const includeStats = req.nextUrl.searchParams.get("stats") === "1";

    // Avoid a write on every read. Update only when activity is stale.
    const now = Date.now();
    const lastActivityMs = dbUser?.lastActivityAt ? new Date(dbUser.lastActivityAt).getTime() : 0;
    const shouldTouchActivity = !lastActivityMs || now - lastActivityMs > 5 * 60 * 1000;

    if (shouldTouchActivity) {
      await User.updateOne(
        { _id: userId },
        { lastActivityAt: new Date(now) }
      );
    }

    let totalCompetitions = 0;
    let totalWins = 0;

    if (includeStats) {
      [totalCompetitions, totalWins] = await Promise.all([
        Competition.countDocuments({ userId }),
        Competition.countDocuments({
          userId,
          outcome: { $regex: "win|winner", $options: "i" },
        }),
      ]);
    }

    const user = {
      id: String(dbUser._id),
      name: dbUser.name || String(decoded?.name || "User"),
      email: dbUser.email || String(decoded?.email || ""),
      avatar: dbUser.avatar || dbUser.profilePic || String(decoded?.avatar || ""),
      profilePic: dbUser.profilePic || dbUser.avatar || "",
      profileUrl: dbUser.profileUrl || "",
      bio: dbUser.bio || "",
      location: dbUser.location || "",
      college: dbUser.college || "",
      skills: normalizeSkills(dbUser.skills),
      githubUrl: dbUser.githubUrl || "",
      linkedinUrl: dbUser.linkedinUrl || "",
      websiteUrl: dbUser.websiteUrl || "",
      createdAt: dbUser.createdAt || null,
    };

    endPerf({ status: 200, includeStats, totalCompetitions, totalWins });

    return NextResponse.json({
      success: true,
      user,
      stats: {
        totalCompetitions,
        totalWins,
      },
    });

  } catch (error) {
    if (error?.name === "TokenExpiredError" || error?.name === "JsonWebTokenError") {
      endPerf({ status: 401, reason: "invalid-jwt" });
      return unauthorizedResponse("Unauthorized");
    }

    endPerf({ status: 500, reason: "exception" });
    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}

export async function PUT(req) {
  const endPerf = startPerf("api.auth.me.PUT");

  try {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      endPerf({ status: 401, reason: "no-token" });
      return unauthorizedResponse("Unauthorized");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded?.userId ? String(decoded.userId) : "";

    if (!userId) {
      endPerf({ status: 401, reason: "invalid-token" });
      return unauthorizedResponse("Unauthorized");
    }

    await connectDB();

    const dbUser = await User.findById(userId).select("sessionId lastActivityAt").lean();

    // Verify session ID matches
    if (decoded.sessionId !== dbUser?.sessionId) {
      endPerf({ status: 401, reason: "session-mismatch" });
      return unauthorizedResponse("Unauthorized - Session mismatch");
    }

    const body = await req.json();
    const nextName = String(body?.name || "").trim();
    const nextBio = String(body?.bio || "").trim();
    const nextLocation = String(body?.location || "").trim();
    const nextCollege = String(body?.college || "").trim();
    const nextAvatar = String(body?.avatar || body?.profilePic || "").trim();
    const nextProfilePic = String(body?.profilePic || body?.avatar || "").trim();
    const nextProfileUrl = String(body?.profileUrl || "").trim();
    const nextSkills = normalizeSkills(body?.skills);
    const nextGithubUrl = normalizeHttpUrl(body?.githubUrl);
    const nextLinkedinUrl = normalizeHttpUrl(body?.linkedinUrl);
    const nextWebsiteUrl = normalizeHttpUrl(body?.websiteUrl);

    if (nextGithubUrl === null || nextLinkedinUrl === null || nextWebsiteUrl === null) {
      endPerf({ status: 400, reason: "invalid-social-url" });
      return NextResponse.json(
        { success: false, message: "Social links must be valid http or https URLs" },
        { status: 400 }
      );
    }

    if (!nextName) {
      endPerf({ status: 400, reason: "invalid-name" });
      return NextResponse.json(
        { success: false, message: "Name is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const updated = await User.findByIdAndUpdate(
      userId,
      {
        name: nextName,
        bio: nextBio.slice(0, 300),
        location: nextLocation.slice(0, 80),
        college: nextCollege.slice(0, 120),
        avatar: nextAvatar.slice(0, 500),
        profilePic: nextProfilePic.slice(0, 500),
        profileUrl: nextProfileUrl.slice(0, 200),
        skills: nextSkills,
        githubUrl: nextGithubUrl,
        linkedinUrl: nextLinkedinUrl,
        websiteUrl: nextWebsiteUrl,
        lastActivityAt: new Date(),
      },
      { new: true, runValidators: true }
    ).select("name email avatar profilePic profileUrl bio location college skills githubUrl linkedinUrl websiteUrl createdAt sessionId");

    if (!updated) {
      endPerf({ status: 404, reason: "user-not-found" });
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const refreshedToken = jwt.sign(
      {
        userId: String(updated._id),
        sessionId: updated.sessionId,
        name: updated.name || "",
        email: updated.email || "",
        avatar: updated.avatar || updated.profilePic || "",
      },
      process.env.JWT_SECRET,
      { expiresIn: SESSION_CONFIG.TOKEN_EXPIRY }
    );

    const response = NextResponse.json({
      success: true,
      message: "Profile updated",
      user: {
        id: String(updated._id),
        name: updated.name || "",
        email: updated.email || "",
        avatar: updated.avatar || updated.profilePic || "",
        profilePic: updated.profilePic || updated.avatar || "",
        profileUrl: updated.profileUrl || "",
        bio: updated.bio || "",
        location: updated.location || "",
        college: updated.college || "",
        skills: normalizeSkills(updated.skills),
        githubUrl: updated.githubUrl || "",
        linkedinUrl: updated.linkedinUrl || "",
        websiteUrl: updated.websiteUrl || "",
        createdAt: updated.createdAt || null,
      },
    });

    response.cookies.set("token", refreshedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_CONFIG.COOKIE_MAX_AGE,
      path: "/",
    });

    endPerf({ status: 200, op: "update-profile" });
    return response;
  } catch (error) {
    if (error?.name === "TokenExpiredError" || error?.name === "JsonWebTokenError") {
      endPerf({ status: 401, reason: "invalid-jwt" });
      return unauthorizedResponse("Unauthorized");
    }

    endPerf({ status: 500, reason: "exception" });
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update profile" },
      { status: 500 }
    );
  }
}