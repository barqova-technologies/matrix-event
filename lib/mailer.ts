import "server-only";
import { randomUUID } from "node:crypto";
import { Resend } from "resend";
import type { BookingRecord } from "@/lib/booking";
import type { MatrixEvent } from "@/lib/events";
import { renderTicketEmail } from "@/lib/emails/ticket-email";
import { SITE } from "@/lib/constants";

// A dashboard stores whatever is pasted into it, and .env.example shows
// these values quoted, so saving them with the quotes attached is easy.
// Resend rejects a from address that arrives as "Name <a@b>" with the
// quote characters still on it, and the whole send fails on every
// booking with nothing but a log line to show for it.
function env(name: string): string | undefined {
  const raw = process.env[name]?.trim();
  if (!raw) return undefined;
  return raw.replace(/^['"]+|['"]+$/g, "").trim() || undefined;
}

const apiKey = env("RESEND_API_KEY");

const from = env("TICKETS_FROM") ?? `${SITE.name} <onboarding@resend.dev>`;
const replyTo = env("TICKETS_REPLY_TO") ?? SITE.email;

const resend = apiKey ? new Resend(apiKey) : null;

export async function sendTicketEmail(
  booking: BookingRecord,
  event: MatrixEvent,
): Promise<{ sent: boolean; error?: string }> {
  if (!resend) {
    console.warn(
      `[mailer] RESEND_API_KEY not set, skipped confirmation for ${booking.code}`,
    );
    return { sent: false, error: "email-not-configured" };
  }

  const { subject, html, text } = renderTicketEmail({ booking, event });

  try {
    const { error } = await resend.emails.send({
      from,
      to: booking.email,
      replyTo,
      subject,
      html,
      text,
      // Unique per send, not per booking. The subject line is identical
      // every time, so a reused ref id lets Gmail fold a resent pass into
      // the original thread, where it reads as never having arrived.
      headers: { "X-Entity-Ref-ID": `${booking.code}-${randomUUID()}` },
    });

    if (error) {
      console.error(`[mailer] send failed for ${booking.code}`, error);
      return { sent: false, error: error.message };
    }
    return { sent: true };
  } catch (error) {
    console.error(`[mailer] send threw for ${booking.code}`, error);
    return { sent: false, error: (error as Error).message };
  }
}
