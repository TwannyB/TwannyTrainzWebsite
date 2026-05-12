// ─────────────────────────────────────────────────────────────────────────────
// API Route: POST /api/webhook/stripe
//
// Stripe calls this URL automatically after every successful payment.
// You register this URL once in your Stripe Dashboard (see setup instructions).
//
// What it does:
//   1. Verifies the request is actually from Stripe (signature check)
//   2. Reads which product(s) were purchased from the checkout session
//   3. Saves the order to Supabase (orders table)
//   4. Emails the customer the correct PDF download link via Resend
//
// IMPORTANT: Next.js must receive the raw request body to verify Stripe's
// signature. That's why we use `request.text()` instead of `request.json()`.
// ─────────────────────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";

// ── Clients ───────────────────────────────────────────────────────────────────
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const resend = new Resend(process.env.RESEND_API_KEY!);

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ── Product map ───────────────────────────────────────────────────────────────
// Maps each Stripe Price ID to the product name and PDF(s) to deliver.
//
// HOW TO FIND YOUR PRICE IDs:
//   Stripe Dashboard → Products → click a product → copy the "Price ID"
//   It looks like: price_1ABC123...
//
// For the DELUXE BUNDLE, we send multiple PDFs in one email (both the gym plan
// and the diet plan). For single-product purchases, just list one PDF.
const PRICE_TO_PRODUCT: Record<string, { name: string; pdfs: Array<{ label: string; envKey: string }> }> = {
  // ⬇️ Replace the left side of each entry with your real Stripe Price ID
  [process.env.STRIPE_PRICE_TRAINING ?? "REPLACE_ME_TRAINING"]: {
    name: "Training With Twanny — Gym & Core Plan",
    pdfs: [{ label: "Gym & Core Plan", envKey: "TRAINING_PLAN_URL" }],
  },
  [process.env.STRIPE_PRICE_DIET ?? "REPLACE_ME_DIET"]: {
    name: "Fueling With Twanny — Diet Plan",
    pdfs: [{ label: "Diet Plan", envKey: "DIET_PLAN_URL" }],
  },
  [process.env.STRIPE_PRICE_BUNDLE ?? "REPLACE_ME_BUNDLE"]: {
    name: "Training With Twanny — DELUXE BUNDLE",
    pdfs: [
      { label: "Gym & Core Plan", envKey: "TRAINING_PLAN_URL" },
      { label: "Diet Plan", envKey: "DIET_PLAN_URL" },
    ],
  },
};

// ── Email template ────────────────────────────────────────────────────────────
// Handles both single PDF and multiple PDF downloads (e.g., bundle = gym + diet)
function buildPaidEmail(
  name: string,
  productName: string,
  pdfs: Array<{ label: string; url: string }>
): string {
  const downloadSection = pdfs
    .map(
      (pdf) =>
        `
    <div style="margin-bottom:16px;">
      <a
        href="${pdf.url}"
        style="background:#DC2626;color:#fff;font-weight:700;padding:12px 24px;border-radius:8px;text-decoration:none;font-size:15px;display:inline-block;"
      >
        Download: ${pdf.label} →
      </a>
    </div>
    `
    )
    .join("");

  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#000;color:#fff;padding:40px;border-radius:12px;">
      <p style="color:#DC2626;font-weight:900;font-size:20px;letter-spacing:0.05em;margin-bottom:4px;">TWANNY TRAINZ</p>
      <h1 style="color:#fff;font-size:26px;margin-top:0;margin-bottom:16px;">
        You're in, ${name}. Let's get to work.
      </h1>
      <p style="color:#9ca3af;line-height:1.7;margin-bottom:8px;">
        Thanks for your purchase. Your <strong style="color:#fff;">${productName}</strong> is ready to download.
      </p>
      <p style="color:#9ca3af;line-height:1.7;margin-bottom:24px;">
        These links are private — don't share them. They go directly to your PDFs.
      </p>

      <div style="text-align:center;margin:32px 0;">
        ${downloadSection}
      </div>

      <p style="color:#9ca3af;line-height:1.7;">
        Questions? Reply to this email or reach me at
        <a href="mailto:antoinecpbrown.biz@gmail.com" style="color:#DC2626;">antoinecpbrown.biz@gmail.com</a>.
      </p>

      <hr style="border:1px solid #27272a;margin:32px 0;" />
      <p style="color:#52525b;font-size:12px;line-height:1.6;">
        Twanny Trainz · This is fitness guidance, not medical advice.
        Consult a qualified professional before starting any new training program.
      </p>
    </div>
  `;
}

// ── Webhook handler ───────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  // 1. Read the raw body — required for Stripe signature verification
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  // 2. Verify the webhook came from Stripe — rejects any forged requests
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("[stripe-webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // 3. Only process successful checkouts — ignore all other event types
  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  // 4. Get the customer's email and name from the session
  const customerEmail = session.customer_details?.email;
  const customerName  = session.customer_details?.name ?? "there";

  if (!customerEmail) {
    // This shouldn't happen with Payment Links (email is always collected),
    // but we log it just in case.
    console.error("[stripe-webhook] No customer email in session:", session.id);
    return NextResponse.json({ error: "No customer email" }, { status: 400 });
  }

  // 5. Re-fetch the session with line items expanded so we can see what was bought
  const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
    expand: ["line_items.data.price"],
  });

  const lineItems = fullSession.line_items?.data ?? [];

  if (lineItems.length === 0) {
    console.error("[stripe-webhook] No line items in session:", session.id);
    return NextResponse.json({ error: "No line items" }, { status: 400 });
  }

  // 6. Loop through purchased items (bundles could theoretically have multiple)
  for (const item of lineItems) {
    const priceId = item.price?.id;
    if (!priceId) continue;

    const product = PRICE_TO_PRODUCT[priceId];

    if (!product) {
      // Stripe Price ID not in our map — update PRICE_TO_PRODUCT above
      console.warn("[stripe-webhook] Unrecognized Price ID:", priceId);
      continue;
    }

    // Resolve all PDF URLs from environment variables
    // (For the bundle, this will be 2 PDFs; for others, just 1)
    const pdfs: Array<{ label: string; url: string }> = [];
    for (const pdf of product.pdfs) {
      const url = process.env[pdf.envKey];
      if (!url) {
        console.error(`[stripe-webhook] Missing env var: ${pdf.envKey}`);
        continue;
      }
      pdfs.push({ label: pdf.label, url });
    }

    if (pdfs.length === 0) {
      console.error("[stripe-webhook] No PDFs could be resolved for price:", priceId);
      continue;
    }

    // ── Save order to Supabase ────────────────────────────────────────────────
    // The `orders` table tracks every purchase. See the SQL setup at the bottom.
    const { error: dbError } = await supabase.from("orders").insert({
      stripe_session_id: session.id,
      email:             customerEmail,
      name:              customerName,
      product_name:      product.name,
      price_id:          priceId,
      amount_total:      session.amount_total, // in cents (e.g. 2999 = $29.99)
    });

    if (dbError) {
      if (dbError.code === "23505") {
        // Duplicate session ID — Stripe sometimes sends webhooks more than once.
        // Safe to skip; the email was already sent on the first delivery.
        console.log("[stripe-webhook] Duplicate session, skipping:", session.id);
        continue;
      }
      console.error("[stripe-webhook] Supabase insert error:", dbError);
      // We still try to send the email even if the DB write failed
    }

    // ── Send PDF delivery email ───────────────────────────────────────────────
    const { error: emailError } = await resend.emails.send({
      from:    process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
      to:      customerEmail,
      subject: `Your ${product.name} is ready — Twanny Trainz`,
      html:    buildPaidEmail(customerName, product.name, pdfs),
    });

    if (emailError) {
      console.error("[stripe-webhook] Resend error for", customerEmail, emailError);
      // Order is saved. You can manually resend from Resend dashboard if needed.
    }
  }

  // Always return 200 — Stripe will retry the webhook if it gets anything else
  return NextResponse.json({ received: true });
}

// ─────────────────────────────────────────────────────────────────────────────
// SUPABASE ORDERS TABLE SETUP
// Run this SQL once in your Supabase SQL Editor:
//
//   create table orders (
//     id                uuid primary key default gen_random_uuid(),
//     stripe_session_id text not null unique,
//     email             text not null,
//     name              text,
//     product_name      text not null,
//     price_id          text not null,
//     amount_total      integer,
//     created_at        timestamptz not null default now()
//   );
//
//   alter table orders enable row level security;
//
// NOTE ON THE DELUXE BUNDLE
// The bundle doesn't need its own PDF — it sends TRAINING_PLAN_URL + DIET_PLAN_URL
// together in one email. This is handled automatically by the PRICE_TO_PRODUCT map.
//
// SUPABASE STORAGE — PAID PDFs
// Unlike the free plan PDF (public bucket), paid PDFs should be in a PRIVATE bucket.
// To generate a download URL for a private file, use a signed URL:
//   supabase.storage.from('pdfs').createSignedUrl('gym-plan.pdf', 3600)
// That gives a URL valid for 1 hour. For Phase 2, the URLs in your .env.local
// can be the direct object paths — or just use public bucket URLs for now and
// switch to signed URLs later when you want tighter access control.
// ─────────────────────────────────────────────────────────────────────────────
