import type { BookingRecord } from "@/lib/booking";
import {
  TIERS,
  formatEventDate,
  formatEventTime,
  type MatrixEvent,
} from "@/lib/events";
import { SITE } from "@/lib/constants";
import { qrImageUrl, ticketUrl } from "@/lib/site-url";

const INK = "#1B0710";
const CARD = "#27070F";
const CARD_SOFT = "#35101A";
const GOLD = "#D9B253";
const GOLD_SOFT = "#EBD4A0";
const CREAM = "#F6EEE2";
const MUTED = "#C2A08C";
const LINE = "#5A2434";

// Same three faces the site uses: Syne for display, DM Sans for body,
// Space Grotesk for labels and codes. Clients that can't fetch webfonts
// fall through to the system stacks behind them.
const FONTS =
  "https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&family=Space+Grotesk:wght@500;700&display=swap";
const DISPLAY = "'Syne','Trebuchet MS',Helvetica,Arial,sans-serif";
const SANS = "'DM Sans',Helvetica,Arial,sans-serif";
const MONO = "'Space Grotesk','Courier New',Courier,monospace";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function detailRow(label: string, value: string): string {
  return `
    <tr>
      <td style="padding:0 0 10px 0;font-family:${SANS};">
        <div style="font-size:9px;letter-spacing:2.2px;text-transform:uppercase;color:${MUTED};">${esc(label)}</div>
        <div style="font-size:14px;line-height:20px;color:${CREAM};padding-top:3px;">${esc(value)}</div>
      </td>
    </tr>`;
}

export function renderTicketEmail({
  booking,
  event,
}: {
  booking: BookingRecord;
  event: MatrixEvent;
}): { subject: string; html: string; text: string } {
  const tier = TIERS[booking.tier];
  const firstName = booking.full_name.split(" ")[0] ?? booking.full_name;
  const url = ticketUrl(event.slug, booking.code);
  const qr = qrImageUrl(booking.code, 480);
  const passes = `${booking.quantity} ${booking.quantity === 1 ? "pass" : "passes"}`;
  const date = formatEventDate(event.startsAt);
  const time = `${formatEventTime(event.startsAt)} - ${formatEventTime(event.endsAt)}`;

  const subject = `You're in — ${event.title} (${booking.code})`;
  const preheader = `${tier.name} · ${passes} · ${date} · ${event.venue}, ${event.city}`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>${esc(subject)}</title>
<style>@import url('${FONTS}');</style>
</head>
<body style="margin:0;padding:0;background-color:${INK};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${INK};">
<tr><td align="center" style="padding:18px 12px 26px 12px;">

  <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:560px;max-width:100%;background-color:${CARD};border:1px solid ${LINE};border-radius:16px;overflow:hidden;">

    <tr>
      <td align="center" style="padding:14px 18px;background-color:${CARD_SOFT};border-bottom:1px solid ${LINE};">
        <div style="font-family:${MONO};font-size:14px;font-weight:bold;letter-spacing:4px;color:${GOLD};">KRYPTONX</div>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:24px 20px 0 20px;">
        <div style="font-family:${DISPLAY};font-size:34px;line-height:38px;font-weight:bold;color:${GOLD_SOFT};">${esc(event.title)}</div>
        <div style="font-family:${SANS};font-size:15px;line-height:22px;color:${GOLD};padding-top:4px;">${esc(event.subtitle)}</div>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:16px 24px 0 24px;font-family:${SANS};">
        <p style="margin:0;font-size:15px;line-height:22px;color:${CREAM};">${esc(firstName)}, you&rsquo;re on the list.</p>
        <p style="margin:6px 0 0 0;font-size:13px;line-height:20px;color:${MUTED};">Flash this at the gate. One scan, whole group.</p>
      </td>
    </tr>

    <tr>
      <td style="padding:16px 20px 0 20px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border-radius:12px;">
          <tr>
            <td align="center" style="padding:18px 16px 6px 16px;">
              <img src="${qr}" width="180" height="180" alt="Entry QR code for ticket ${esc(booking.code)}" style="display:block;width:180px;height:180px;border:0;">
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:0 16px 14px 16px;">
              <div style="font-family:${MONO};font-size:22px;letter-spacing:3px;font-weight:bold;color:${INK};">${esc(booking.code)}</div>
              <div style="font-family:${SANS};font-size:11px;color:#7A6A60;padding-top:6px;">${esc(tier.name)} &middot; ${esc(passes)}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:18px 24px 0 24px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${detailRow("Date", date)}
          ${detailRow("Time", `${time} (${event.doorsNote})`)}
          ${detailRow("Venue", `${event.venue}, ${event.city}`)}
        </table>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:4px 24px 0 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td align="center" bgcolor="${GOLD}" style="border-radius:999px;">
              <a href="${url}" style="display:inline-block;padding:12px 28px;font-family:${MONO};font-size:12px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:${INK};text-decoration:none;border-radius:999px;">Open your ticket</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:18px 24px 0 24px;font-family:${SANS};font-size:13px;line-height:20px;color:${MUTED};">
        Doors ${esc(formatEventTime(event.startsAt))}, gates shut 9:00 PM &mdash; the courtyard fills fast. Non-transferable, and leave the pro cameras at home.
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:20px 24px 20px 24px;">
        <div style="font-family:${SANS};font-size:11px;line-height:18px;color:${MUTED};">
          ${esc(SITE.name)} &middot;
          <a href="${SITE.phoneHref}" style="color:${GOLD};text-decoration:none;">${esc(SITE.phone)}</a>
        </div>
      </td>
    </tr>
  </table>

</td></tr>
</table>
</body>
</html>`;

  const text = [
    `${event.title} - ${event.subtitle}`,
    ``,
    `${firstName}, you're on the list.`,
    ``,
    `Ticket code: ${booking.code}`,
    `Pass: ${tier.name} · ${passes}`,
    `Date: ${date}`,
    `Time: ${time} (${event.doorsNote})`,
    `Venue: ${event.venue}, ${event.city}`,
    ``,
    `Open your ticket: ${url}`,
    ``,
    `Flash the QR at the gate. One scan, whole group.`,
    `Gates shut 9:00 PM. Non-transferable.`,
    ``,
    `${SITE.name} · ${SITE.phone}`,
  ].join("\n");

  return { subject, html, text };
}
