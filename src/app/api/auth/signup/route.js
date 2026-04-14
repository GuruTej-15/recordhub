import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { generateSessionId, SESSION_CONFIG } from "@/lib/auth";

export async function POST(req) {
  try {
    await connectDB();

    const { name, email, password } = await req.json();

    // basic validation
    if (!name || !email || !password) {
      return NextResponse.json({
        success: false,
        message: "All fields are required",
      });
    }

    // check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({
        success: false,
        message: "User already exists",
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate session
    const sessionId = generateSessionId();
    const now = new Date();

    // create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      sessionId,
      lastActivityAt: now,
    });

    // create token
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
      message: "User created successfully",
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