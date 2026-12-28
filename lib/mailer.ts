import "server-only";
import { Resend } from "resend";
import type { BookingRecord } from "@/lib/booking";
import type { MatrixEvent } from "@/lib/events";
import { renderTicketEmail } from "@/lib/emails/ticket-email";
import { SITE } from "@/lib/constants";

const apiKey = process.env.RESEND_API_KEY;

const from = process.env.TICKETS_FROM ?? `${SITE.name} <onboarding@resend.dev>`;
const replyTo = process.env.TICKETS_REPLY_TO ?? SITE.email;

const resend = apiKey ? new Resend(apiKey) : null;

export async function sendTicketEmail(
  booking: BookingRecord,
  event: MatrixEvent,
): Promise<{ sent: boolean; error?: string }> {
  if (!resend) {
    console.warn(
      `[mailer] RESEND_API_KEY not set — skipped confirmation for ${booking.code}`,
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
      headers: { "X-Entity-Ref-ID": booking.code },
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
