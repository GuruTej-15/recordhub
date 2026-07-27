import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { generateSessionId, SESSION_CONFIG } from "@/lib/auth";

export async function POST(req) {
  try {
    await connectDB();

    const { email, password } = await req.json();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate new session
    const sessionId = generateSessionId();
    const now = new Date();

    // Update user with session info
    user.sessionId = sessionId;
    user.lastActivityAt = now;
    await user.save();

    const token = jwt.sign(
      {
        userId: String(user._id),
        sessionId: sessionId,
        name: user.name || "",
        email: user.email || "",
        avatar: user.avatar || user.profilePic || "",
      },
      process.env.JWT_SECRET,
      { expiresIn: SESSION_CONFIG.TOKEN_EXPIRY }
    );

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_CONFIG.COOKIE_MAX_AGE,
      path: "/",
    });

    return response;

  } catch (error) {
    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}