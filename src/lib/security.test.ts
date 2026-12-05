import test from "node:test";
import assert from "node:assert/strict";
import {
  sanitizePlainText,
  sanitizeIcsField,
  sanitizeSafeHttpUrl,
  isValidEmail,
  isValidPhone,
  isValidIsoDate,
  isSuspiciousPath,
  isAllowedRequestOrigin,
  checkRateLimit,
  resetRateLimiterForTests,
  escapeTelegramMarkdown,
} from "./security";

test("sanitizePlainText strips HTML brackets, control chars, and enforces max length", () => {
  assert.equal(sanitizePlainText("  <script>alert(1)</script> Hello\u0000World  ", 50), "scriptalert(1)/script HelloWorld");
  assert.equal(sanitizePlainText("abcdefghij", 5), "abcde");
  assert.equal(sanitizePlainText(12345 as unknown as string), "");
});

test("sanitizeIcsField neutralizes CRLF injection and escapes ICS delimiters", () => {
  const malicious = "Client Name\r\nSUMMARY:Injected;Event,Test";
  const cleaned = sanitizeIcsField(malicious);
  assert.ok(!cleaned.includes("\r"));
  assert.ok(!cleaned.includes("\n"));
  assert.equal(cleaned, "Client Name SUMMARY:Injected\\;Event\\,Test");
});

test("sanitizeSafeHttpUrl allows public http(s) URLs and blocks dangerous schemes and private hosts", () => {
  assert.equal(sanitizeSafeHttpUrl("north-6-web.vercel.app"), "https://north-6-web.vercel.app/");
  assert.equal(sanitizeSafeHttpUrl("https://desimuchads.in/work"), "https://desimuchads.in/work");
  assert.equal(sanitizeSafeHttpUrl("javascript:alert(1)"), undefined);
  assert.equal(sanitizeSafeHttpUrl("data:text/html,<script>alert(1)</script>"), undefined);
  assert.equal(sanitizeSafeHttpUrl("http://127.0.0.1:8080/admin"), undefined);
  assert.equal(sanitizeSafeHttpUrl("http://169.254.169.254/latest/meta-data/"), undefined);
  assert.equal(sanitizeSafeHttpUrl("http://192.168.1.1/router"), undefined);
  assert.equal(sanitizeSafeHttpUrl("http://localhost:3000"), undefined);
});

test("validators accept valid values and reject malformed values", () => {
  assert.equal(isValidEmail("founder@brand.in"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidPhone("+91 91802 52831"), true);
  assert.equal(isValidPhone("abc!@#"), false);
  assert.equal(isValidIsoDate("2026-12-10"), true);
  assert.equal(isValidIsoDate("10/12/2026"), false);
});

test("isSuspiciousPath detects secret probes, dotfiles, and traversal sequences", () => {
  assert.equal(isSuspiciousPath("/.env"), true);
  assert.equal(isSuspiciousPath("/.git/config"), true);
  assert.equal(isSuspiciousPath("/wp-login.php"), true);
  assert.equal(isSuspiciousPath("/api/%2e%2e/etc/passwd"), true);
  assert.equal(isSuspiciousPath("/work/north-6-agartala"), false);
  assert.equal(isSuspiciousPath("/about"), false);
});

test("isAllowedRequestOrigin permits same-origin and blocks untrusted third-party origins", () => {
  assert.equal(isAllowedRequestOrigin("https://desimuchads.in", "desimuchads.in"), true);
  assert.equal(isAllowedRequestOrigin("http://localhost:3000", "localhost:3000"), true);
  assert.equal(isAllowedRequestOrigin("https://evil-attacker.example", "desimuchads.in"), false);
});

test("checkRateLimit enforces sliding window cap and resets after window", () => {
  resetRateLimiterForTests();
  const t0 = 1_000_000;
  assert.equal(checkRateLimit("ip-1", 2, 10_000, t0).allowed, true);
  assert.equal(checkRateLimit("ip-1", 2, 10_000, t0 + 500).allowed, true);
  const blocked = checkRateLimit("ip-1", 2, 10_000, t0 + 1000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(checkRateLimit("ip-1", 2, 10_000, t0 + 11_000).allowed, true);
});

test("escapeTelegramMarkdown neutralizes formatting injection characters", () => {
  assert.equal(escapeTelegramMarkdown("*bold* _italic_ [link](x) `code`"), "\\*bold\\* \\_italic\\_ \\[link\\](x) \\`code\\`");
});
