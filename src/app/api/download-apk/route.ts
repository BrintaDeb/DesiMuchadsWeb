import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "downloads",
      "desi-muchads-v2.4.apk"
    );

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: "Android APK package not found on server" },
        { status: 404 }
      );
    }

    const fileBuffer = fs.readFileSync(filePath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.android.package-archive",
        "Content-Disposition": 'attachment; filename="DesiMuchads-App-v2.5.apk"',
        "Content-Length": fileBuffer.length.toString(),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });
  } catch (error) {
    console.error("Error serving APK download:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function HEAD() {
  return GET();
}
