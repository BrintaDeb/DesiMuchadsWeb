import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { API_SECURITY_HEADERS } from "@/lib/security";

function resolveSafeApkPath(): string | null {
  const downloadsDir = path.resolve(process.cwd(), "public", "downloads");
  const resolvedPath = path.resolve(downloadsDir, "desi-muchads-v2.4.apk");
  if (!resolvedPath.startsWith(downloadsDir + path.sep)) {
    return null;
  }
  return resolvedPath;
}

export async function GET() {
  try {
    const filePath = resolveSafeApkPath();
    if (!filePath || !fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: "Android APK package not found on server" },
        { status: 404, headers: API_SECURITY_HEADERS }
      );
    }

    const fileBuffer = fs.readFileSync(filePath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        ...API_SECURITY_HEADERS,
        "Content-Type": "application/vnd.android.package-archive",
        "Content-Disposition": 'attachment; filename="DesiMuchads-App-v2.5.apk"',
        "Content-Length": fileBuffer.length.toString(),
        Expires: "0",
      },
    });
  } catch (error) {
    console.error("Error serving APK download:", error);
    return new NextResponse("Internal Server Error", {
      status: 500,
      headers: API_SECURITY_HEADERS,
    });
  }
}

export async function HEAD() {
  try {
    const filePath = resolveSafeApkPath();
    if (!filePath || !fs.existsSync(filePath)) {
      return new NextResponse(null, { status: 404, headers: API_SECURITY_HEADERS });
    }
    const stat = fs.statSync(filePath);
    return new NextResponse(null, {
      status: 200,
      headers: {
        ...API_SECURITY_HEADERS,
        "Content-Type": "application/vnd.android.package-archive",
        "Content-Disposition": 'attachment; filename="DesiMuchads-App-v2.5.apk"',
        "Content-Length": stat.size.toString(),
        Expires: "0",
      },
    });
  } catch {
    return new NextResponse(null, { status: 500, headers: API_SECURITY_HEADERS });
  }
}
