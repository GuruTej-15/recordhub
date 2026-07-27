import { NextResponse } from "next/server";

function resolveCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET || process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "";

  return {
    cloudName: String(cloudName).trim(),
    uploadPreset: String(uploadPreset).trim(),
  };
}

export async function GET() {
  const { cloudName, uploadPreset } = resolveCloudinaryConfig();

  if (!cloudName || !uploadPreset) {
    return NextResponse.json(
      {
        success: false,
        message: "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET (or NEXT_PUBLIC_CLOUDINARY_* variants).",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    cloudName,
    uploadPreset,
  });
}
