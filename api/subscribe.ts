import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Resend } from "resend";

export interface SubscribeRequestBody {
  email: string;
}

export interface SubscribeSuccessResponse {
  success: true;
}

export interface SubscribeErrorResponse {
  success: false;
  error: string;
}

export type SubscribeResponse = SubscribeSuccessResponse | SubscribeErrorResponse;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Vercel serverless function (Node.js runtime) — deployed automatically from
// this file's path as `/api/subscribe`. Unlike the order-confirmation email
// (sent from a Vite dev-server middleware in vite.config.ts, which only runs
// under `npm run dev`), this endpoint is a real backend route: it works under
// `vercel dev` locally and after deployment to Vercel, but NOT under plain
// `npm run dev` / `vite preview`, since Vite doesn't execute the /api folder.
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== "POST") {
    res.status(405).json({ success: false, error: "Method not allowed." } satisfies SubscribeErrorResponse);
    return;
  }

  const body = req.body as Partial<SubscribeRequestBody> | undefined;
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  if (!email || !EMAIL_PATTERN.test(email)) {
    res
      .status(400)
      .json({ success: false, error: "Enter a valid email address." } satisfies SubscribeErrorResponse);
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      success: false,
      error: "RESEND_API_KEY is not set. Copy .env.example to .env (locally) or add it in the Vercel project's environment variables (deployed).",
    } satisfies SubscribeErrorResponse);
    return;
  }

  const resend = new Resend(apiKey);

  try {
    const { error } = await resend.emails.send({
      // Resend's shared sandbox sender — works for any recipient on the
      // free tier without verifying a custom domain. Once you verify your
      // own domain in the Resend dashboard, swap this for e.g.
      // "Nexus Gear <hello@yourdomain.com>".
      from: "Nexus Gear <onboarding@resend.dev>",
      to: [email],
      subject: "Thanks for subscribing to Nexus Gear",
      text: "Thanks for subscribing to Nexus Gear! You're on the list for early access to new drops and subscriber-only deals.",
      html: `
        <div style="font-family: -apple-system, Helvetica, Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1e293b;">
          <h1 style="font-size: 20px; margin-bottom: 16px;">Thanks for subscribing to Nexus Gear</h1>
          <p style="font-size: 15px; line-height: 1.6;">
            You're on the list for early access to new drops and subscriber-only
            deals. No spam, unsubscribe anytime.
          </p>
        </div>
      `,
    });

    if (error) {
      res.status(502).json({ success: false, error: error.message } satisfies SubscribeErrorResponse);
      return;
    }

    res.status(200).json({ success: true } satisfies SubscribeSuccessResponse);
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Unknown error.",
    } satisfies SubscribeErrorResponse);
  }
}
