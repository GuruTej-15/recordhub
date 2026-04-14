import { connectDB } from "@/lib/mongodb";
import Competition from "@/models/Competition";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { startPerf } from "@/lib/perf";

function isFullyDocumented(payload) {
  return [payload?.problemStatement, payload?.solution, payload?.learning]
    .every((value) => String(value || "").trim().length > 0);
}

function parseOptionalDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizeTechStack(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item || "").trim())
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeCompetitionPayload(body = {}) {
  const normalizedDeadline = parseOptionalDate(body?.deadline || body?.date);
  const normalizedImportant = Boolean(body?.isImportant ?? body?.important);

  return {
    ...body,
    isImportant: normalizedImportant,
    important: normalizedImportant,
    learning: body?.learning?.trim() || null,
    techStack: normalizeTechStack(body?.techStack),
    deadline: normalizedDeadline,
    date: normalizedDeadline ? normalizedDeadline.toISOString() : null,
  };
}

//CREATE (POST)
export async function POST(req) {
  const endPerf = startPerf("api.competitions.POST");

  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      endPerf({ status: 401, reason: "no-token" });
      return NextResponse.json({
        success: false,
        message: "Unauthorized",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const body = await req.json();
    const normalizedBody = normalizeCompetitionPayload(body);

    const competition = await Competition.create({
      ...normalizedBody,
      userId: decoded.userId,
      documentationCompletedAt: isFullyDocumented(normalizedBody) ? new Date() : null,
    });

    endPerf({ status: 200, op: "create" });

    return NextResponse.json({
      success: true,
      data: competition,
    });

  } catch (error) {
    endPerf({ status: 500, reason: "exception" });
    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}

//READ (GET)
export async function GET() {
  const endPerf = startPerf("api.competitions.GET");

  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      endPerf({ status: 401, reason: "no-token" });
      return NextResponse.json({
        success: false,
        message: "Unauthorized",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const competitions = await Competition.find({
      userId: decoded.userId,
    }).sort({ createdAt: -1 });

    endPerf({ status: 200, items: competitions.length });

    return NextResponse.json({
      success: true,
      data: competitions,
    });

  } catch (error) {
    endPerf({ status: 500, reason: "exception" });
    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}
