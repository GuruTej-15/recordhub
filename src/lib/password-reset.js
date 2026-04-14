import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const PASSWORD_RESET_GLOBAL_KEY = "__recordhubPasswordResetRateLimits";

const globalScope = globalThis;
const rateLimitStore = globalScope[PASSWORD_RESET_GLOBAL_KEY] || new Map();

if (!globalScope[PASSWORD_RESET_GLOBAL_KEY]) {
  globalScope[PASSWORD_RESET_GLOBAL_KEY] = rateLimitStore;
}

export const PASSWORD_RESET_CONFIG = {
  OTP_LENGTH: 6,
  OTP_EXPIRY_MINUTES: 8,
  MAX_ATTEMPTS: 5,
  REQUEST_LIMIT: 5,
  REQUEST_WINDOW_MS: 10 * 60 * 1000,
  RESEND_COOLDOWN_MS: 60 * 1000,
  VERIFY_TOKEN_TTL: "10m",
};

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export function generateOtp() {
  return String(crypto.randomInt(0, 1000000)).padStart(PASSWORD_RESET_CONFIG.OTP_LENGTH, "0");
}

export function generateResetTokenId() {
  return crypto.randomBytes(16).toString("hex");
}

export async function hashOtp(otp) {
  return bcrypt.hash(String(otp), 12);
}

export async function compareOtp(otp, hashedOtp) {
  if (!otp || !hashedOtp) return false;

  try {
    return await bcrypt.compare(String(otp), String(hashedOtp));
  } catch {
    return false;
  }
}

export function createPasswordResetToken({ userId, email, tokenId }) {
  return jwt.sign(
    {
      purpose: "password-reset",
      userId: String(userId || ""),
      email: normalizeEmail(email),
      tokenId: String(tokenId || ""),
    },
    process.env.JWT_SECRET,
    { expiresIn: PASSWORD_RESET_CONFIG.VERIFY_TOKEN_TTL }
  );
}

export function verifyPasswordResetToken(token) {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (decoded?.purpose !== "password-reset") {
    throw new Error("Invalid reset token");
  }

  return decoded;
}

export function getRequestIp(req) {
  const forwarded = req.headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-client-ip") ||
    "unknown"
  );
}

export function checkRateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || now >= entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count += 1;
  rateLimitStore.set(key, entry);

  return { allowed: true, remaining: Math.max(0, limit - entry.count), resetAt: entry.resetAt };
}

export function getCooldownRemainingMs(dateValue, cooldownMs) {
  if (!dateValue) return 0;

  const lastTime = new Date(dateValue).getTime();
  if (Number.isNaN(lastTime)) return 0;

  return Math.max(0, cooldownMs - (Date.now() - lastTime));
}

export function sanitizeNewPassword(password) {
  return String(password || "");
}