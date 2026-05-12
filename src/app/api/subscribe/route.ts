// ─────────────────────────────────────────────────────────────────────────────
// API Route: POST /api/subscribe
//
// This is a server-side function — it runs on Vercel's servers, never in the
// user's browser. That means it's safe to use secret API keys here.
//
// What it does:
//   1. Receives { name, email } from the free plan form
//   2. Validates the input
//   3. Saves the lead to Supabase (leads table)
//   4. Sends a welcome email with the PDF download link via Resend
//   5. Returns a JSON response the frontend can read
// ─────────────────────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

// ── Supabase client ───────────────────────────────────────────────────────────
// We use the SERVICE ROLE key here (not the anon key) because this code runs
// server-side and needs to write to the database without RLS getting in the way.
// NEVER use the service role key in browser-side code.
const supabase = createClient(
  process.env.SUPABASE_URL!,              // e.g. https://xxxx.supabase.co
  process.env.SUPABASE_SERVICE_ROLE_KEY!  // from Supabase → Settings → API
);

// ── Resend client ─────────────────────────────────────────────────────────────
// Resend is the email delivery service. Get your API key at resend.com.
const resend = new Resend(process.env.RESEND_API_KEY!);

// ── Email template ────────────────────────────────────────────────────────────
// This is a simple HTML email. You can make it fancier later with React Email
// (https://react.email), which lets you build emails like React components.
function buildEmail(name: string, downloadUrl: string): string {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#000;color:#fff;padding:40px;border-radius:12px;">
      <p style="color:#DC2626;font-weight:900;font-size:20px;letter-spacing:0.05em;margin-bottom:4px;">TWANNY TRAINZ</p>
      <h1 style="color:#fff;font-size:26px;margin-top:0;margin-bottom:16px;">
        Your Free Core Plan is Ready, ${name}!
      </h1>
      <p style="color:#9ca3af;line-height:1.7;margin-bottom:24px;">
        Thanks for signing up. I built this core program from real track training —
        it's what I use to stay fast and strong. No fluff, just work.
      </p>

      <div style="text-align:center;margin:32px 0;">
        <a
          href="${downloadUrl}"
          style="background:#DC2626;color:#fff;font-weight:700;padding:16px 36px;border-radius:8px;text-decoration:none;font-size:16px;display:inline-block;"
        >
          Download Your Free Core Plan →
        </a>
      </div>

      <p style="color:#9ca3af;line-height:1.7;">
        When you're ready to level up with a full gym program and nutrition plan,
        head back to the site and check out the paid plans.
      </p>

      <hr style="border:1px solid #27272a;margin:32px 0;" />
      <p style="color:#52525b;font-size:12px;line-height:1.6;">
        Twanny Trainz · <a href="mailto:antoinecpbrown.biz@gmail.com" style="color:#52525b;">antoinecpbrown.biz@gmail.com</a><br/>
        This is fitness guidance, not medical advice. Consult a qualified professional
        before starting any new training program.
      </p>
    </div>
  `;
}

// ── Handler ───────────────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    // 1. Parse the request body
    const body = await request.json();
    const { name, email } = body as { name?: string; email?: string };

    // 2. Validate — both fields are required
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "Please enter your first name." },
        { status: 400 }
      );
    }
    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Please enter your email address." },
        { status: 400 }
      );
    }
    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "That doesn't look like a valid email address." },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.toLowerCase().trim();

    // ── 3. Save lead to Supabase ──────────────────────────────────────────────
    // The `leads` table needs these columns: id (uuid), name (text), email (text), created_at (timestamptz)
    // See the setup instructions at the bottom of this file for the SQL to create it.
    const { error: dbError } = await supabase
      .from("leads")
      .insert({ name: cleanName, email: cleanEmail });

    if (dbError) {
      // Postgres error code 23505 = unique constraint violation (duplicate email).
      // We silently continue so we don't leak who's already signed up.
      // For any other database error, we stop and return a 500.
      if (dbError.code !== "23505") {
        console.error("[subscribe] Supabase insert error:", dbError);
        return NextResponse.json(
          { error: "Something went wrong saving your info. Please try again." },
          { status: 500 }
        );
      }
      // Duplicate email — fall through and re-send the email anyway
    }

    // ── 4. Send the welcome email via Resend ──────────────────────────────────
    // FREE_CORE_PLAN_URL is the public download link for the free PDF.
    // Store it in Supabase Storage (public bucket) and paste the URL in .env.local.
    const downloadUrl = process.env.FREE_CORE_PLAN_URL ?? "#";

    const { error: emailError } = await resend.emails.send({
      // IMPORTANT: The `from` address must be a domain you've verified in Resend.
      // Until you verify twannytrainz.com, Resend gives you a free onboarding address
      // like: onboarding@resend.dev — use that for testing.
      from: process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
      to: cleanEmail,
      subject: "Your Free Core Training Plan — Twanny Trainz",
      html: buildEmail(cleanName, downloadUrl),
    });

    if (emailError) {
      // The lead is already saved. We log the email failure but still return
      // success to the user — you can manually follow up if needed.
      // Later you could add a retry queue here (e.g. with Supabase Edge Functions).
      console.error("[subscribe] Resend error:", emailError);
    }

    // 5. Return success
    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("[subscribe] Unexpected error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SUPABASE TABLE SETUP
// Run this SQL once in the Supabase SQL Editor (supabase.com → your project → SQL Editor):
//
//   create table leads (
//     id         uuid primary key default gen_random_uuid(),
//     name       text not null,
//     email      text not null unique,
//     created_at timestamptz not null default now()
//   );
//
//   -- Prevent anyone except service-role from reading the table directly
//   alter table leads enable row level security;
//
// That's it. The service role key used in this file bypasses RLS automatically.
// ─────────────────────────────────────────────────────────────────────────────
