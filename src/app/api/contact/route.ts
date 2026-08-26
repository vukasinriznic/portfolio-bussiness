import { NextResponse } from "next/server";
import { Resend } from "resend";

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
  const { name, email, budget, description, urgency, company, startedAt } = body as {
    name?: string;
    email?: string;
    budget?: string;
    description?: string;
    urgency?: string;
    company?: string;
    startedAt?: number;
  };

  if (!name || !email || !description) {
    return NextResponse.json(
      { error: "Ime, email i opis projekta su obavezni." },
      { status: 400 },
    );
  }

  // Honeypot: real visitors never see or fill this field.
  if (company) {
    return NextResponse.json({ ok: true });
  }

  // Bots typically fill and submit the form near-instantly.
  if (typeof startedAt === "number" && Date.now() - startedAt < MIN_FILL_TIME_MS) {
    return NextResponse.json({ ok: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Previše poslatih poruka. Pokušajte ponovo za nekoliko minuta." },
      { status: 429 },
    );
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { error } = await resend.emails.send({
      from: "Portfolio kontakt <onboarding@resend.dev>",
      to: TO_EMAIL,
      replyTo: email,
      subject: `Novi upit sa sajta — ${name}`,
      text: [
        `Ime i prezime: ${name}`,
        `Email: ${email}`,
        `Budžet: ${budget || "nije naveden"}`,
        `Hitnost: ${urgency || "nije navedena"}`,
        "",
        "Opis projekta:",
        description,
      ].join("\n"),
    });

    if (error) {
      return NextResponse.json({ error: "Slanje nije uspelo." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Slanje nije uspelo." }, { status: 500 });
  }
}
