import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import {
  PASSWORD_RESET_CONFIG,
  compareOtp,
  createPasswordResetToken,
  isValidEmail,
  normalizeEmail,
} from "@/lib/password-reset";

export const runtime = "nodejs";

function clearExpiredResetState(user) {
  user.resetPasswordOTP = null;
  user.resetPasswordOTPExpiry = null;
  user.resetPasswordAttempts = 0;
  user.resetPasswordResetTokenId = null;
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = normalizeEmail(body?.email);
    const otp = String(body?.otp || "").replace(/\D/g, "").slice(0, PASSWORD_RESET_CONFIG.OTP_LENGTH);

    if (!email || !isValidEmail(email) || otp.length !== PASSWORD_RESET_CONFIG.OTP_LENGTH) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired verification code." },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email });
    if (!user || !user.resetPasswordOTP || !user.resetPasswordOTPExpiry) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired verification code." },
        { status: 400 }
      );
    }

    if (user.resetPasswordAttempts >= PASSWORD_RESET_CONFIG.MAX_ATTEMPTS) {
      clearExpiredResetState(user);
      await user.save();

      return NextResponse.json(
        { success: false, message: "Too many invalid attempts. Request a new code." },
        { status: 429 }
      );
    }

    const expiryTime = new Date(user.resetPasswordOTPExpiry).getTime();
    if (!expiryTime || Date.now() > expiryTime) {
      clearExpiredResetState(user);
      await user.save();

      return NextResponse.json(
        { success: false, message: "Invalid or expired verification code." },
        { status: 400 }
      );
    }

    const isMatch = await compareOtp(otp, user.resetPasswordOTP);
    if (!isMatch) {
      user.resetPasswordAttempts = Math.min(PASSWORD_RESET_CONFIG.MAX_ATTEMPTS, (user.resetPasswordAttempts || 0) + 1);

      if (user.resetPasswordAttempts >= PASSWORD_RESET_CONFIG.MAX_ATTEMPTS) {
        clearExpiredResetState(user);
      }

      await user.save();

      return NextResponse.json(
        { success: false, message: "Invalid or expired verification code." },
        { status: 400 }
      );
    }

    const resetToken = createPasswordResetToken({
      userId: user._id,
      email: user.email,
      tokenId: user.resetPasswordResetTokenId,
    });

    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpiry = null;
    user.resetPasswordAttempts = 0;
    user.resetPasswordVerifiedAt = new Date();
    await user.save();

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully.",
      resetToken,
      email: user.email,
    });
  } catch (error) {
    console.error("Password reset verify error:", error);
    return NextResponse.json(
      { success: false, message: "Invalid or expired verification code." },
      { status: 400 }
    );
  }
}