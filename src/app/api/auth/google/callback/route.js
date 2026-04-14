import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { verifyGoogleToken } from "@/lib/google-oauth";
import { generateSessionId, SESSION_CONFIG } from "@/lib/auth";

export async function POST(req) {
  try {
    await connectDB();

    const { token } = await req.json();

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "No token provided",
        },
        { status: 400 }
      );
    }

    // Verify the Google token
    const verification = await verifyGoogleToken(token);

    if (!verification.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid token",
        },
        { status: 401 }
      );
    }

    const { email, name, avatar, id: googleId } = verification.data;

    // Find or create user
    let user = await User.findOne({ email });

    if (!user) {
      // Create new user from Google data
      user = await User.create({
        email,
        name,
        avatar,
        password: null, // Google auth users don't have password
      });
    } else {
      // Update existing user with Google avatar if they don't have one
      if (!user.avatar && avatar) {
        user.avatar = avatar;
      }
      if (!user.name && name) {
        user.name = name;
      }
    }

    // Generate session
    const sessionId = generateSessionId();
    const now = new Date();

    user.sessionId = sessionId;
    user.lastActivityAt = now;
    await user.save();

    // Create JWT token
    const jwtToken = jwt.sign(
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

    // Set httpOnly cookie
    const response = NextResponse.json({
      success: true,
      message: "Logged in successfully",
      user: {
        _id: String(user._id),
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
    });

    response.cookies.set("token", jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (error) {
    console.error("Google auth callback error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Authentication failed",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
