import { NextResponse } from "next/server";
import {
  API_SECURITY_HEADERS,
  escapeTelegramMarkdown,
  isValidEmail,
  isValidPhone,
  parseJsonBodyWithLimit,
  sanitizePlainText,
  sanitizeSafeHttpUrl,
} from "@/lib/security";

export interface LeadSubmissionPayload {
  source: string;
  name: string;
  phone?: string;
  email?: string;
  brandWebsite?: string;
  instagramHandle?: string;
  budget?: string;
  service?: string;
  timeline?: string;
  message?: string;
  estimatedRoas?: string;
}

export async function POST(req: Request) {
  try {
    const parsed = await parseJsonBodyWithLimit<Partial<LeadSubmissionPayload>>(req, 16 * 1024);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: parsed.error },
        { status: parsed.status, headers: API_SECURITY_HEADERS }
      );
    }

    const raw = parsed.data;
    const name = sanitizePlainText(raw.name, 120);
    const source = sanitizePlainText(raw.source || "website", 60);
    const phone = sanitizePlainText(raw.phone, 24);
    const email = sanitizePlainText(raw.email, 160);
    const brandWebsite = sanitizeSafeHttpUrl(raw.brandWebsite, 200);
    const instagramHandle = sanitizePlainText(raw.instagramHandle, 80);
    const budget = sanitizePlainText(raw.budget, 80);
    const service = sanitizePlainText(raw.service, 120);
    const timeline = sanitizePlainText(raw.timeline, 80);
    const message = sanitizePlainText(raw.message, 1200);
    const estimatedRoas = sanitizePlainText(raw.estimatedRoas, 40);

    if (!name) {
      return NextResponse.json(
        { error: "Name or business identifier is required" },
        { status: 400, headers: API_SECURITY_HEADERS }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400, headers: API_SECURITY_HEADERS }
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { error: "Please provide a valid phone or WhatsApp number." },
        { status: 400, headers: API_SECURITY_HEADERS }
      );
    }

    const sanitizedPayload: LeadSubmissionPayload = {
      source,
      name,
      ...(phone ? { phone } : {}),
      ...(email ? { email } : {}),
      ...(brandWebsite ? { brandWebsite } : {}),
      ...(instagramHandle ? { instagramHandle } : {}),
      ...(budget ? { budget } : {}),
      ...(service ? { service } : {}),
      ...(timeline ? { timeline } : {}),
      ...(message ? { message } : {}),
      ...(estimatedRoas ? { estimatedRoas } : {}),
    };

    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "medium",
    });

    // 1. Pillar 3.1: Telegram Bot Lead Alert Dispatch
    const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
    const telegramChatId = process.env.TELEGRAM_CHAT_ID;

    let telegramDispatched = false;

    if (telegramBotToken && telegramChatId) {
      const telegramMessage =
        `👑 *NEW HIGH-TICKET LEAD DISPATCH* 👑\n\n` +
        `• *Source:* ${escapeTelegramMarkdown(source.toUpperCase())}\n` +
        `• *Client Name:* ${escapeTelegramMarkdown(name)}\n` +
        `• *WhatsApp / Phone:* \`${escapeTelegramMarkdown(phone || "Not provided")}\`\n` +
        `• *Email:* \`${escapeTelegramMarkdown(email || "Not provided")}\`\n` +
        `• *Brand Website:* ${escapeTelegramMarkdown(brandWebsite || "Not provided")}\n` +
        `• *Instagram Handle:* ${escapeTelegramMarkdown(instagramHandle || "Not provided")}\n` +
        `• *Monthly Budget:* ${escapeTelegramMarkdown(budget || "Custom / Flexible")}\n` +
        `• *Discipline:* ${escapeTelegramMarkdown(service || "Dominance Engine Retainer")}\n` +
        (estimatedRoas ? `• *Target ROAS:* ${escapeTelegramMarkdown(estimatedRoas)}\n` : "") +
        (message ? `• *Objective Notes:* ${escapeTelegramMarkdown(message)}\n` : "") +
        `\n⏰ *Captured at:* ${escapeTelegramMarkdown(timestamp)}\n` +
        `⚡ *Platform:* Desi Muchads Lead Engine`;

      try {
        const tgRes = await fetch(
          `https://api.telegram.org/bot${telegramBotToken}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(5000),
            body: JSON.stringify({
              chat_id: telegramChatId,
              text: telegramMessage,
              parse_mode: "Markdown",
            }),
          }
        );
        telegramDispatched = tgRes.ok;
      } catch (err) {
        console.warn("[Telegram Dispatch Warning]:", err);
      }
    }

    // 2. Pillar 3.2: Google Sheets / Notion Webhook Auto-Sync
    const sheetsWebhookUrl = sanitizeSafeHttpUrl(process.env.GOOGLE_SHEETS_WEBHOOK_URL, 512);
    let sheetsDispatched = false;

    if (sheetsWebhookUrl) {
      try {
        const sheetRes = await fetch(sheetsWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(5000),
          body: JSON.stringify({
            timestamp,
            ...sanitizedPayload,
          }),
        });
        sheetsDispatched = sheetRes.ok;
      } catch (err) {
        console.warn("[Google Sheets CRM Sync Warning]:", err);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Lead recorded with Desi Muchads Studio",
        data: {
          timestamp,
          telegramDispatched,
          sheetsDispatched,
          simulated: !telegramBotToken && !sheetsWebhookUrl,
        },
      },
      { headers: API_SECURITY_HEADERS }
    );
  } catch (err) {
    console.error("[Lead Capture Error]:", err);
    return NextResponse.json(
      { error: "Failed to process lead dispatch" },
      { status: 500, headers: API_SECURITY_HEADERS }
    );
  }
}
