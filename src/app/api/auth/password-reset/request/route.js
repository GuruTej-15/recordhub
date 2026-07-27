import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import {
	PASSWORD_RESET_CONFIG,
	checkRateLimit,
	generateOtp,
	generateResetTokenId,
	getRequestIp,
	hashOtp,
	isValidEmail,
	normalizeEmail,
} from "@/lib/password-reset";
import { isEmailConfigured, sendPasswordResetOtpEmail } from "@/lib/email";

export const runtime = "nodejs";

const GENERIC_SUCCESS_MESSAGE = "If an account exists, a verification code has been sent.";

async function issuePasswordResetOtp(user) {
	const otp = generateOtp();
	const hashedOtp = await hashOtp(otp);
	const now = new Date();
	const expiry = new Date(now.getTime() + PASSWORD_RESET_CONFIG.OTP_EXPIRY_MINUTES * 60 * 1000);

	user.resetPasswordOTP = hashedOtp;
	user.resetPasswordOTPExpiry = expiry;
	user.resetPasswordAttempts = 0;
	user.resetPasswordOTPRequestedAt = now;
	user.resetPasswordResetTokenId = generateResetTokenId();
	user.resetPasswordVerifiedAt = null;

	await user.save();

	try {
		await sendPasswordResetOtpEmail({
			to: user.email,
			otp,
			expiryMinutes: PASSWORD_RESET_CONFIG.OTP_EXPIRY_MINUTES,
		});
	} catch (error) {
		user.resetPasswordOTP = null;
		user.resetPasswordOTPExpiry = null;
		user.resetPasswordAttempts = 0;
		user.resetPasswordOTPRequestedAt = null;
		user.resetPasswordResetTokenId = null;
		user.resetPasswordVerifiedAt = null;
		await user.save();
		throw error;
	}
}

export async function POST(req) {
	try {
		const body = await req.json().catch(() => ({}));
		const email = normalizeEmail(body?.email);

		if (!email || !isValidEmail(email)) {
			return NextResponse.json({ success: true, message: GENERIC_SUCCESS_MESSAGE });
		}

		const ip = getRequestIp(req);
		const rateLimitKey = `password-reset-request:${ip}:${email}`;
		const rateLimit = checkRateLimit(rateLimitKey, {
			limit: PASSWORD_RESET_CONFIG.REQUEST_LIMIT,
			windowMs: PASSWORD_RESET_CONFIG.REQUEST_WINDOW_MS,
		});

		if (!rateLimit.allowed) {
			return NextResponse.json(
				{ success: false, message: "Please wait before requesting another verification code." },
				{ status: 429 }
			);
		}

		await connectDB();

		if (!isEmailConfigured()) {
			console.error("Password reset email service is not configured. Set EMAIL_USER and EMAIL_PASS.");
			return NextResponse.json(
				{ success: false, message: "Password reset service is temporarily unavailable." },
				{ status: 503 }
			);
		}

		const user = await User.findOne({ email });
		if (user) {
			await issuePasswordResetOtp(user);
		} else {
			console.info("Password reset requested for an unregistered email.", { email, ip });
		}

		return NextResponse.json({
			success: true,
			message: GENERIC_SUCCESS_MESSAGE,
			nextResendAt: Date.now() + PASSWORD_RESET_CONFIG.RESEND_COOLDOWN_MS,
		});
	} catch (error) {
		console.error("Password reset request error:", error);
		return NextResponse.json(
			{ success: false, message: "Password reset service is temporarily unavailable." },
			{ status: 503 }
		);
	}
}
