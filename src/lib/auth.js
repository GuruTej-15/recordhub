import jwt from "jsonwebtoken";
import crypto from "crypto";

// Session configuration
export const SESSION_CONFIG = {
  TOKEN_EXPIRY: "7d",
  COOKIE_MAX_AGE: 60 * 60 * 24 * 7, // 7 days in seconds
};

export function generateSessionId() {
  return crypto.randomBytes(16).toString("hex");
}

export function getUserFromToken(req) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
}
