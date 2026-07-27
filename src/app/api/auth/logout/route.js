import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

async function clearSessionCookieAndInvalidateSession(req) {
  const token = req.cookies.get("token")?.value;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded?.userId ? String(decoded.userId) : "";

      if (userId) {
        await connectDB();
        await User.updateOne(
          { _id: userId },
          { $set: { sessionId: null, lastActivityAt: null } }
        );
      }
    } catch {
      // Ignore token parsing errors and continue clearing cookie.
    }
  }

  const res = NextResponse.json({
    success: true,
    message: "Logged out",
  });

  res.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });

  return res;
}

export async function POST(req) {
  return clearSessionCookieAndInvalidateSession(req);
}

export async function GET(req) {
  return clearSessionCookieAndInvalidateSession(req);
}
