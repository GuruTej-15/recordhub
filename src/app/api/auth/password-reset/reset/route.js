import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import {
  isValidEmail,
  normalizeEmail,
  sanitizeNewPassword,
  verifyPasswordResetToken,
} from "@/lib/password-reset";
import { generateSessionId, SESSION_CONFIG } from "@/lib/auth";

export const runtime = "nodejs";

function clearResetState(user) {
  user.resetPasswordOTP = null;
  user.resetPasswordOTPExpiry = null;
  user.resetPasswordAttempts = 0;
  user.resetPasswordOTPRequestedAt = null;
  user.resetPasswordResetTokenId = null;
  user.resetPasswordVerifiedAt = null;
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = normalizeEmail(body?.email);
    const newPassword = sanitizeNewPassword(body?.newPassword);
    const resetToken = String(body?.resetToken || "");

    if (!email || !isValidEmail(email) || !newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid new password." },
        { status: 400 }
      );
    }

    if (!resetToken) {
      return NextResponse.json(
        { success: false, message: "Reset verification expired. Please verify again." },
        { status: 401 }
      );
    }

    const decoded = verifyPasswordResetToken(resetToken);
    if (normalizeEmail(decoded?.email) !== email) {
      return NextResponse.json(
        { success: false, message: "Reset verification expired. Please verify again." },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email });
    if (!user || !user.resetPasswordResetTokenId || user.resetPasswordResetTokenId !== decoded.tokenId) {
      return NextResponse.json(
        { success: false, message: "Reset verification expired. Please verify again." },
        { status: 401 }
      );
    }

    const expiryTime = user.resetPasswordVerifiedAt ? new Date(user.resetPasswordVerifiedAt).getTime() : 0;
    if (!expiryTime || Date.now() - expiryTime > 10 * 60 * 1000) {
      clearResetState(user);
      await user.save();

      return NextResponse.json(
        { success: false, message: "Reset verification expired. Please verify again." },
        { status: 401 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const sessionId = generateSessionId();

    user.password = hashedPassword;
    user.sessionId = sessionId;
    user.lastActivityAt = new Date();
    clearResetState(user);
    await user.save();

    const token = jwt.sign(
      {
        userId: String(user._id),
        sessionId,
        name: user.name || "",
        email: user.email || "",
        avatar: user.avatar || user.profilePic || "",
      },
      process.env.JWT_SECRET,
      { expiresIn: SESSION_CONFIG.TOKEN_EXPIRY }
    );

    const response = NextResponse.json({
      success: true,
      message: "Password updated successfully.",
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
    console.error("Password reset error:", error);
    return NextResponse.json(
      { success: false, message: "Reset verification expired. Please verify again." },
      { status: 400 }
    );
  }
}