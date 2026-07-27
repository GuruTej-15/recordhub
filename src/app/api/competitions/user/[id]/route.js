import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Competition from "@/models/Competition";

export async function GET(req, context) {
  try {
    await connectDB();

    const params = await context.params;
    const userId = params.id;

    const competitions = await Competition.find({ userId });

    return NextResponse.json({
      success: true,
      data: competitions,
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}