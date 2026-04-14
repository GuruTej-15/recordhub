import { NextResponse } from "next/server";

export async function GET() {
  try {
    // This route can be used for initiating the Google OAuth flow
    // The actual OAuth flow is handled by the client-side @react-oauth/google component
    // This route serves as a reference point and can be extended if needed for server-side OAuth flow

    return NextResponse.json({
      success: true,
      message: "Google OAuth is ready",
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to initialize Google OAuth",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
