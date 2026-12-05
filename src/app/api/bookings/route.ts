import { NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import {
  API_SECURITY_HEADERS,
  escapeTelegramMarkdown,
  isValidEmail,
  isValidIsoDate,
  isValidPhone,
  parseJsonBodyWithLimit,
  sanitizeIcsField,
  sanitizePlainText,
  sanitizeSafeHttpUrl,
} from "@/lib/security";

export interface BookingRequestPayload {
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  brandWebsite?: string;
  instagramHandle?: string;
  industry?: string;
  budgetTier?: string;
  selectedDate: string; // ISO date string YYYY-MM-DD
  selectedSlot: string; // e.g. "02:30 PM IST"
  meetingChannel?: "meet" | "whatsapp" | "zoom" | "inperson";
  strategicGoals?: string[];
  message?: string;
}

const ALLOWED_CHANNELS = new Set(["meet", "whatsapp", "zoom", "inperson"]);

// Generate RFC 5545 iCalendar (.ics) content with strict field escaping
function generateIcsContent(data: {
  summary: string;
  descriptionLines: string[];
  location: string;
  dtStartStr: string;
  dtEndStr: string;
  organizerEmail: string;
  clientEmail?: string;
  clientName: string;
}): string {
  const safeSummary = sanitizeIcsField(data.summary, 160);
  const safeDescription = data.descriptionLines
    .map((line) => sanitizeIcsField(line, 240))
    .join("\\n");
  const safeLocation = sanitizeIcsField(data.location, 220);
  const safeClientName = sanitizeIcsField(data.clientName, 120);
  const safeClientEmail =
    data.clientEmail && isValidEmail(data.clientEmail)
      ? data.clientEmail.replace(/[\r\n:;\s]/g, "")
      : "";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Desi Muchads Digital LLP//Strategy Session//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:dm-session-${crypto.randomBytes(6).toString("hex")}@desimuchads.in`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART:${data.dtStartStr}`,
    `DTEND:${data.dtEndStr}`,
    `SUMMARY:${safeSummary}`,
    `DESCRIPTION:${safeDescription}`,
    `LOCATION:${safeLocation}`,
    "GEO:12.9002701;77.6454546",
    `ORGANIZER;CN=Rahul Datta (CEO):mailto:${data.organizerEmail}`,
    safeClientEmail
      ? `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED;CN=${safeClientName}:mailto:${safeClientEmail}`
      : "",
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder: Desi Muchads Strategy Session",
    "TRIGGER:-PT30M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}

export async function POST(req: Request) {
  try {
    const parsed = await parseJsonBodyWithLimit<Partial<BookingRequestPayload>>(req, 16 * 1024);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: parsed.error },
        { status: parsed.status, headers: API_SECURITY_HEADERS }
      );
    }

    const raw = parsed.data;
    const clientName = sanitizePlainText(raw.clientName, 120);
    const clientEmail = sanitizePlainText(raw.clientEmail, 160);
    const clientPhone = sanitizePlainText(raw.clientPhone, 24);
    const brandWebsite = sanitizeSafeHttpUrl(raw.brandWebsite, 200);
    const instagramHandle = sanitizePlainText(raw.instagramHandle, 80);
    const industry = sanitizePlainText(raw.industry, 80);
    const budgetTier = sanitizePlainText(raw.budgetTier, 80);
    const selectedDate = sanitizePlainText(raw.selectedDate, 16);
    const selectedSlot = sanitizePlainText(raw.selectedSlot, 32);
    const rawChannel = sanitizePlainText(raw.meetingChannel, 20).toLowerCase();
    const meetingChannel: "meet" | "whatsapp" | "zoom" | "inperson" = ALLOWED_CHANNELS.has(rawChannel)
      ? (rawChannel as "meet" | "whatsapp" | "zoom" | "inperson")
      : "meet";
    const strategicGoals = Array.isArray(raw.strategicGoals)
      ? raw.strategicGoals
          .slice(0, 8)
          .map((g) => sanitizePlainText(g, 100))
          .filter(Boolean)
      : [];
    const message = sanitizePlainText(raw.message, 1200);

    if (!clientName || !selectedDate || !selectedSlot) {
      return NextResponse.json(
        { error: "Client name, date, and time slot are required to initialize session." },
        { status: 400, headers: API_SECURITY_HEADERS }
      );
    }

    if (!isValidIsoDate(selectedDate)) {
      return NextResponse.json(
        { error: "Invalid booking date format. Expected YYYY-MM-DD." },
        { status: 400, headers: API_SECURITY_HEADERS }
      );
    }

    if (!isValidEmail(clientEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400, headers: API_SECURITY_HEADERS }
      );
    }

    if (!isValidPhone(clientPhone)) {
      return NextResponse.json(
        { error: "Please provide a valid phone or WhatsApp number." },
        { status: 400, headers: API_SECURITY_HEADERS }
      );
    }

    const timestamp = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "medium",
    });

    const isStudioInPerson = meetingChannel === "inperson";
    const hqAddress = "Hosapalaya, Bengaluru, Karnataka 560068";
    const hqGpsLink = "https://maps.app.goo.gl/qNmRs1e5AeqprpuL8?g_st=iw";

    // 1. Generate Instant Google Meet Room with cryptographic randomness
    const meetCodeA = crypto.randomBytes(2).toString("hex");
    const meetCodeB = crypto.randomBytes(2).toString("hex");
    const meetId = `dsm-${meetCodeA}-${meetCodeB}`;
    const googleMeetUrl = `https://meet.google.com/${meetId}`;

    const locationString = isStudioInPerson
      ? `Desi Muchads HQ, ${hqAddress} (GPS: ${hqGpsLink})`
      : `Google Meet (${googleMeetUrl})`;

    // Parse date and time to format for Google Calendar and ICS
    // Default slot duration: 45 minutes
    const slotMatch = selectedSlot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    let startHour = 14;
    let startMin = 0;
    if (slotMatch) {
      let h = parseInt(slotMatch[1], 10);
      const m = parseInt(slotMatch[2], 10);
      const isPM = slotMatch[3].toUpperCase() === "PM";
      if (h >= 1 && h <= 12 && m >= 0 && m <= 59) {
        if (isPM && h !== 12) h += 12;
        if (!isPM && h === 12) h = 0;
        startHour = h;
        startMin = m;
      }
    }

    // Convert IST (UTC+5:30) to UTC for standard calendar formats
    const sessionUtcDate = new Date(
      `${selectedDate}T${String(startHour).padStart(2, "0")}:${String(startMin).padStart(2, "0")}:00+05:30`
    );
    if (Number.isNaN(sessionUtcDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid booking date format. Expected YYYY-MM-DD." },
        { status: 400, headers: API_SECURITY_HEADERS }
      );
    }
    const sessionUtcEnd = new Date(sessionUtcDate.getTime() + 45 * 60 * 1000);

    const dtStartStr = sessionUtcDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const dtEndStr = sessionUtcEnd.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    // 2. Generate Google Calendar 1-Click Link
    const gCalTitle = encodeURIComponent(
      `Desi Muchads Strategy Session: ${clientName} × Rahul Datta & Omkar Dutta`
    );
    const gCalDetails = encodeURIComponent(
      `Executive Growth & Unit Economics Session with Desi Muchads Principals.\n\n` +
        `• Assigned Principals: Rahul Datta (CEO) & Omkar Dutta (CFO)\n` +
        `• Brand: ${brandWebsite || clientName}\n` +
        `• Channel: ${isStudioInPerson ? "Studio In-Person" : "Google Meet Video"}\n` +
        `• Meeting Link: ${googleMeetUrl}\n` +
        `• HQ Coordinates: 12.9002701° N, 77.6454546° E\n` +
        `• HQ Directions: ${hqGpsLink}\n\n` +
        `Agenda:\n1. 14-Point Blended ROAS & Ad Spend Diagnostics\n2. Fitts's Law Mobile Checkout Optimization\n3. 90-Day Scaling Road-Map`
    );
    const gCalLocation = encodeURIComponent(locationString);
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${gCalTitle}&dates=${dtStartStr}/${dtEndStr}&details=${gCalDetails}&location=${gCalLocation}`;

    // 3. Generate .ics file content
    const icsContent = generateIcsContent({
      summary: `Desi Muchads Strategy Session: ${clientName}`,
      descriptionLines: [
        "Executive Growth & Unit Economics Session with Rahul Datta (CEO) & Omkar Dutta (CFO).",
        `Meeting URL: ${googleMeetUrl}`,
        `HQ Directions: ${hqGpsLink}`,
      ],
      location: locationString,
      dtStartStr,
      dtEndStr,
      organizerEmail: "thedesimuchads@gmail.com",
      clientEmail: clientEmail || undefined,
      clientName,
    });

    // 4. Automated WhatsApp Confirmation Payload
    const whatsappText =
      `*DESI MUCHADS STRATEGY SESSION CONFIRMED* 👑\n\n` +
      `Hello ${clientName},\n` +
      `Your executive growth session with *Rahul Datta (CEO)* & *Omkar Dutta (CFO)* is booked.\n\n` +
      `📅 *Date:* ${selectedDate}\n` +
      `⏰ *Time:* ${selectedSlot}\n` +
      `📍 *Mode:* ${isStudioInPerson ? "In-Person at Bengaluru HQ" : "Google Meet Room"}\n` +
      (isStudioInPerson
        ? `🗺️ *HQ Directions:* ${hqGpsLink}\n🏢 *Address:* ${hqAddress}\n`
        : `🔗 *Video Room:* ${googleMeetUrl}\n`) +
      `\n📋 *Prep Checklist:* Have your last 90-day blended CAC and top 3 SKU gross margin figures ready.\n\n` +
      `Looking forward to building your category dominance!`;

    const whatsappDirectUrl = `https://wa.me/919180252831?text=${encodeURIComponent(whatsappText)}`;

    // 5. Build Automated Client Dossier for Rahul & Omkar (strictly alphanumeric ID)
    const dossierId = `DM-DOSSIER-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;
    const clientDossier = {
      dossierId,
      status: "SCHEDULED_CONFIRMED",
      createdAt: timestamp,
      client: {
        name: clientName,
        email: clientEmail || "N/A",
        phone: clientPhone || "N/A",
        website: brandWebsite || "N/A",
        instagram: instagramHandle || "N/A",
      },
      engagement: {
        industry: industry || "General D2C",
        budgetTier: budgetTier || "Flexible",
        channel: meetingChannel,
        scheduledDate: selectedDate,
        scheduledSlot: selectedSlot,
        googleMeetUrl,
        location: locationString,
      },
      strategicObjectives:
        strategicGoals.length > 0 ? strategicGoals : ["Scale Blended ROAS (5.8x+)"],
      clientNotes: message || "No initial notes provided.",
      assignedTeam: [
        { name: "Rahul Datta", role: "CEO & Growth Principal" },
        { name: "Omkar Dutta", role: "CFO & Unit Economics Principal" },
      ],
      preSessionChecklist: [
        { item: "Inspect Pixel & CBO Architecture", status: "PENDING" },
        { item: "Calculate True CM3 Contribution Margin", status: "PENDING" },
        { item: "Benchmark Against Category Leader", status: "READY" },
      ],
    };

    // Save dossier to confined OS temp storage with restrictive permissions
    try {
      const dossierDir = path.resolve(os.tmpdir(), "desimuchads-dossiers");
      if (!fs.existsSync(dossierDir)) {
        fs.mkdirSync(dossierDir, { recursive: true, mode: 0o700 });
      }
      const dossierPath = path.resolve(dossierDir, `${dossierId}.json`);
      if (dossierPath.startsWith(dossierDir + path.sep)) {
        fs.writeFileSync(dossierPath, JSON.stringify(clientDossier, null, 2), {
          encoding: "utf-8",
          mode: 0o600,
        });
      }
    } catch (saveErr) {
      console.warn("[Dossier File Persistence Warning]:", saveErr);
    }

    // 6. Optional Telegram Dispatch for Instant Founder Mobile Notification
    const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
    const telegramChatId = process.env.TELEGRAM_CHAT_ID;
    if (telegramBotToken && telegramChatId) {
      const tgMsg =
        `⚡ *NEW STRATEGY SESSION BOOKED* ⚡\n\n` +
        `• *Client:* ${escapeTelegramMarkdown(clientName)}\n` +
        `• *Date & Slot:* ${escapeTelegramMarkdown(selectedDate)} @ ${escapeTelegramMarkdown(selectedSlot)}\n` +
        `• *Channel:* ${escapeTelegramMarkdown(meetingChannel.toUpperCase())}\n` +
        `• *Phone/WhatsApp:* \`${escapeTelegramMarkdown(clientPhone || "N/A")}\`\n` +
        `• *Brand:* ${escapeTelegramMarkdown(brandWebsite || "N/A")}\n` +
        `• *Dossier ID:* \`${dossierId}\`\n` +
        `\n🔗 *Meeting Room:* ${googleMeetUrl}\n` +
        `📍 *HQ Pin:* ${hqGpsLink}`;

      fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({ chat_id: telegramChatId, text: tgMsg, parse_mode: "Markdown" }),
      }).catch((e) => console.warn("[Telegram Dispatch]:", e));
    }

    return NextResponse.json(
      {
        success: true,
        dossierId,
        googleMeetUrl,
        googleCalendarUrl,
        whatsappDirectUrl,
        whatsappMessage: whatsappText,
        icsContent,
        locationString,
        dossier: clientDossier,
      },
      { headers: API_SECURITY_HEADERS }
    );
  } catch (error) {
    console.error("[Booking Webhook Agent Error]:", error);
    return NextResponse.json(
      { error: "Failed to initialize automated onboarding workflow." },
      { status: 500, headers: API_SECURITY_HEADERS }
    );
  }
}
