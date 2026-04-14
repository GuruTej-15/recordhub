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

// ✅ DELETE
export async function DELETE(req, context) {
  const endPerf = startPerf("api.competitions.id.DELETE");

  try {
    await connectDB();

    const params = await context.params; // ✅ FIX
    const id = params.id;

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

    const competition = await Competition.findById(id);

    if (!competition) {
      endPerf({ status: 404, reason: "not-found" });
      return NextResponse.json({
        success: false,
        message: "Not found",
      });
    }

    if (competition.userId.toString() !== decoded.userId) {
      endPerf({ status: 403, reason: "forbidden" });
      return NextResponse.json({
        success: false,
        message: "Not allowed",
      });
    }

    await Competition.findByIdAndDelete(id);

    endPerf({ status: 200, op: "delete" });

    return NextResponse.json({
      success: true,
      message: "Deleted successfully",
    });

  } catch (error) {
    endPerf({ status: 500, reason: "exception" });
    console.log("DELETE ERROR:", error);
    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}

// ✅ PUT (FIXED)
export async function PUT(req, context) {
  const endPerf = startPerf("api.competitions.id.PUT");

  try {
    await connectDB();

    // ✅ THIS IS THE REAL FIX
    const params = await context.params;
    const id = params.id;

    const body = await req.json();
    const normalizedBody = normalizeCompetitionPayload(body);

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      endPerf({ status: 403, reason: "no-token" });
      return NextResponse.json({ success: false, message: "Not allowed" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const competition = await Competition.findById(id);

    if (!competition) {
      endPerf({ status: 404, reason: "not-found" });
      return NextResponse.json({ success: false, message: "Not found" });
    }

    if (competition.userId.toString() !== decoded.userId) {
      endPerf({ status: 403, reason: "forbidden" });
      return NextResponse.json({ success: false, message: "Not allowed" });
    }

    const updatePayload = {
      ...normalizedBody,
    };

    if (!competition.documentationCompletedAt && isFullyDocumented(normalizedBody)) {
      updatePayload.documentationCompletedAt = new Date();
    }

    const updated = await Competition.findByIdAndUpdate(
      id,
      updatePayload,
      { new: true, runValidators: true }
    );

    endPerf({ status: 200, op: "update" });

    return NextResponse.json({ success: true, data: updated });

  } catch (error) {
    endPerf({ status: 500, reason: "exception" });
    console.log("PUT ERROR:", error);
    return NextResponse.json({ success: false, message: error.message });
  }
}

export async function PATCH(req, context) {
  const endPerf = startPerf("api.competitions.id.PATCH");

  try {
    await connectDB();

    const params = await context.params;
    const id = params.id;

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      endPerf({ status: 403, reason: "no-token" });
      return NextResponse.json({ success: false, message: "Not allowed" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const comp = await Competition.findById(id);

    if (!comp) {
      endPerf({ status: 404, reason: "not-found" });
      return NextResponse.json({ success: false, message: "Not found" });
    }

    if (comp.userId.toString() !== decoded.userId) {
      endPerf({ status: 403, reason: "forbidden" });
      return NextResponse.json({ success: false, message: "Not allowed" });
    }

    // ⭐ TOGGLE IMPORTANT
    const nextImportant = !Boolean(comp.isImportant ?? comp.important);
    comp.isImportant = nextImportant;
    comp.important = nextImportant;
    await comp.save();

    endPerf({ status: 200, op: "toggle-important" });

    return NextResponse.json({ success: true, data: comp });

  } catch (error) {
    endPerf({ status: 500, reason: "exception" });
    return NextResponse.json({ success: false, message: error.message });
  }
}

//GET (single)
export async function GET(req, context) {
  const endPerf = startPerf("api.competitions.id.GET");

  try {
    await connectDB();

    const params = await context.params;
    const id = params.id;

    const comp = await Competition.findById(id);

    endPerf({ status: 200, found: Boolean(comp) });

    return NextResponse.json({
      success: true,
      data: comp,
    });

  } catch (err) {
    endPerf({ status: 500, reason: "exception" });
    return NextResponse.json({
      success: false,
      message: err.message,
    });
  }
}