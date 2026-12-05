/**
 * Server-side application security utilities:
 * - Input sanitization & strict field validation
 * - Safe URL validation (blocks dangerous schemes and private/loopback hosts)
 * - RFC 5545 ICS injection neutralization
 * - Origin verification & sliding-window IP rate limiting
 * - Suspicious probe/traversal path detection
 */

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\uFEFF]/g;
const HTML_TAG_CHARS_RE = /[<>]/g;

/**
 * Strips control characters, zero-width spoofing chars, and HTML brackets,
 * normalizing whitespace and clamping length.
 */
export function sanitizePlainText(value: unknown, maxLen = 240): string {
  if (typeof value !== "string") return "";
  return value
    .replace(CONTROL_CHARS_RE, "")
    .replace(HTML_TAG_CHARS_RE, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Sanitizes text inserted into RFC 5545 .ics calendar fields to prevent
 * CRLF header/property injection.
 */
export function sanitizeIcsField(value: unknown, maxLen = 200): string {
  return sanitizePlainText(value, maxLen)
    .replace(/[\r\n]+/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Escapes Telegram Markdown special characters on untrusted fields so user input
 * cannot spoof links or break bot alert formatting.
 */
export function escapeTelegramMarkdown(value: string): string {
  return value.replace(/([_*`\[\]])/g, "\\$1");
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }

  // IPv4 private / loopback / link-local / cloud metadata ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }

  // IPv6 private/link-local
  if (host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80:")) {
    return true;
  }

  return false;
}

/**
 * Validates user-provided website URLs. Allows only public http(s) URLs and
 * rejects dangerous schemes (javascript:, data:, file:, vbscript:) as well as
 * loopback, private LAN, and cloud metadata IP addresses.
 */
export function sanitizeSafeHttpUrl(value: unknown, maxLen = 200): string | undefined {
  const raw = sanitizePlainText(value, maxLen);
  if (!raw) return undefined;

  // Reject explicit non-http schemes immediately
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/i.test(raw) && !/^https?:\/\//i.test(raw)) {
    return undefined;
  }

  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return undefined;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".") || isPrivateOrLoopbackHost(parsed.hostname)) {
      return undefined;
    }
    return parsed.toString().slice(0, maxLen);
  } catch {
    return undefined;
  }
}

export function isValidEmail(value: string): boolean {
  if (!value) return true; // Optional field when empty
  return /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/.test(value);
}

export function isValidPhone(value: string): boolean {
  if (!value) return true; // Optional field when empty
  return /^[+\d\s\-().]{7,24}$/.test(value);
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

/**
 * Detects automated vulnerability scanner probes, dotfile reads, and path
 * traversal attempts before they reach application routes.
 */
const SUSPICIOUS_PATH_PATTERNS: RegExp[] = [
  /(^|\/)\.\.(\/|$)/i,
  /%2e%2e/i,
  /%00/i,
  /(^|\/)\.env(\.|$)/i,
  /(^|\/)\.git(\/|$)/i,
  /(^|\/)\.aws(\/|$)/i,
  /(^|\/)\.htaccess$/i,
  /(^|\/)\.htpasswd$/i,
  /(^|\/)wp-(admin|login|content|includes|config)/i,
  /(^|\/)xmlrpc\.php$/i,
  /(^|\/)phpinfo(\.php)?$/i,
  /(^|\/)etc\/passwd/i,
  /(^|\/)proc\/self/i,
  /(^|\/)server-status$/i,
];

export function isSuspiciousPath(pathname: string): boolean {
  if (!pathname) return false;
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    // Malformed percent-encoding is itself suspicious
    return true;
  }
  return SUSPICIOUS_PATH_PATTERNS.some((re) => re.test(pathname) || re.test(decoded));
}

/**
 * Verifies that state-changing API requests originate from the same host
 * (or trusted app domains) to mitigate cross-site request forgery and API abuse.
 */
export function isAllowedRequestOrigin(
  originHeader: string | null,
  hostHeader: string | null,
  forwardedHostHeader?: string | null
): boolean {
  // Requests without Origin (e.g. same-origin server fetches or curl health checks)
  // are allowed here and constrained by Content-Type + rate limiting.
  if (!originHeader) return true;

  try {
    const originUrl = new URL(originHeader);
    const originHost = originUrl.host.toLowerCase();
    const originHostname = originUrl.hostname.toLowerCase();

    const candidates = [hostHeader, forwardedHostHeader]
      .filter((h): h is string => Boolean(h))
      .map((h) => h.split(",")[0].trim().toLowerCase());

    if (candidates.some((h) => h === originHost)) {
      return true;
    }

    // Trusted canonical & local preview domains
    if (
      originHostname === "desimuchads.in" ||
      originHostname === "www.desimuchads.in" ||
      originHostname === "localhost" ||
      originHostname === "127.0.0.1" ||
      originHostname.endsWith(".run.app")
    ) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

export function getClientIdentifier(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "anonymous";
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const MAX_RATE_BUCKETS = 2000;
const rateBuckets = new Map<string, RateBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Bounded in-memory sliding-window rate limiter to stop spam/flooding & scraping.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  nowMs: number = Date.now()
): RateLimitResult {
  // Prune expired buckets if map grows large
  if (rateBuckets.size > MAX_RATE_BUCKETS) {
    for (const [k, b] of rateBuckets.entries()) {
      if (b.resetAt <= nowMs) {
        rateBuckets.delete(k);
      }
    }
  }

  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt <= nowMs) {
    rateBuckets.set(key, { count: 1, resetAt: nowMs + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000)),
  };
}

export function resetRateLimiterForTests(): void {
  rateBuckets.clear();
}

export const API_SECURITY_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Permitted-Cross-Domain-Policies": "none",
};

/**
 * Reads and parses a JSON request body while enforcing a strict maximum byte size
 * and verifying JSON content type to prevent payload flooding.
 */
export async function parseJsonBodyWithLimit<T>(
  req: Request,
  maxBytes = 16 * 1024
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const contentType = req.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return { ok: false, status: 415, error: "Content-Type must be application/json." };
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, status: 413, error: "Request payload exceeds maximum allowed size." };
  }

  const rawText = await req.text();
  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return { ok: false, status: 413, error: "Request payload exceeds maximum allowed size." };
  }

  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: "Invalid JSON object payload." };
    }
    return { ok: true, data: parsed as T };
  } catch {
    return { ok: false, status: 400, error: "Malformed JSON request body." };
  }
}
