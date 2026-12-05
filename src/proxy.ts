import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  API_SECURITY_HEADERS,
  checkRateLimit,
  getClientIdentifier,
  isAllowedRequestOrigin,
  isSuspiciousPath,
} from "@/lib/security";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Block automated secret-file, config, and directory-traversal probes immediately
  if (isSuspiciousPath(pathname)) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  }

  const isApiRoute = pathname.startsWith("/api/");

  if (isApiRoute) {
    const method = request.method.toUpperCase();

    // 2. Enforce same-origin / trusted host on state-changing API calls
    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      const origin = request.headers.get("origin");
      const host = request.headers.get("host");
      const forwardedHost = request.headers.get("x-forwarded-host");
      if (!isAllowedRequestOrigin(origin, host, forwardedHost)) {
        return NextResponse.json(
          { error: "Request origin is not permitted." },
          { status: 403, headers: API_SECURITY_HEADERS }
        );
      }
    }

    // 3. Apply per-IP sliding-window rate limits to prevent abuse, scraping, and flooding
    const clientIp = getClientIdentifier(request.headers);
    const limit = method === "GET" || method === "HEAD" ? 45 : 15;
    const rate = checkRateLimit(`proxy:${pathname}:${clientIp}`, limit, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again shortly." },
        {
          status: 429,
          headers: {
            ...API_SECURITY_HEADERS,
            "Retry-After": String(rate.retryAfterSeconds),
          },
        }
      );
    }
  }

  const response = NextResponse.next();

  // 4. Hardened defense-in-depth headers across all routes (iframe-preview compatible)
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  response.headers.set("X-Permitted-Cross-Domain-Policies", "none");

  if (isApiRoute) {
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|webp|svg|ico|mp4|woff2)$).*)",
  ],
};
