import { NextResponse } from "next/server";
import { Resend } from "resend";

// Must be the Resend account owner's address while the sender is the shared
// onboarding@resend.dev (it can only deliver to the account owner). Switch to
// riznicvukasin@gmail.com after verifying vukasinriznic.me in Resend and
// sending from an address on that domain.
const TO_EMAIL = "vukasin.afera@gmail.com";
const MIN_FILL_TIME_MS = 2000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 3;

const submissionsByIp = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const timestamps = (submissionsByIp.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );

  if (timestamps.length >= RATE_LIMIT_MAX) {
    submissionsByIp.set(ip, timestamps);
    return true;
  }

  timestamps.push(now);
  submissionsByIp.set(ip, timestamps);
  return false;
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, email, organization, message, website, startedAt } = body as {
    name?: string;
    email?: string;
    organization?: string;
    message?: string;
    website?: string;
    startedAt?: number;
  };

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Name, email and message are required." },
      { status: 400 },
    );
  }

  // Honeypot: real visitors never see or fill this field.
  if (website) {
    return NextResponse.json({ ok: true });
  }

  // Bots typically fill and submit the form near-instantly.
  if (typeof startedAt === "number" && Date.now() - startedAt < MIN_FILL_TIME_MS) {
    return NextResponse.json({ ok: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { error } = await resend.emails.send({
      from: "Portfolio contact <onboarding@resend.dev>",
      to: TO_EMAIL,
      replyTo: email,
      subject: `New message from your portfolio: ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Company: ${organization || "not provided"}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    });

    if (error) {
      return NextResponse.json({ error: "Sending failed." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Sending failed." }, { status: 500 });
  }
}
