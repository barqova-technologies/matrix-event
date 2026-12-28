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

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Helvetica, Arial, sans-serif";
const MONO = "'Courier New', Courier, monospace";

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
      <td style="padding:0 0 14px 0;font-family:${SANS};">
        <div style="font-size:10px;letter-spacing:2.4px;text-transform:uppercase;color:${MUTED};">${esc(label)}</div>
        <div style="font-size:15px;line-height:22px;color:${CREAM};padding-top:4px;">${esc(value)}</div>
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

  const subject = `Your ${event.title} pass is confirmed (${booking.code})`;
  const preheader = `${tier.name} · ${passes} · ${date} · ${event.venue}, ${event.city}`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:${INK};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${INK};">
<tr><td align="center" style="padding:28px 14px 40px 14px;">

  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background-color:${CARD};border:1px solid ${LINE};border-radius:18px;overflow:hidden;">

    <tr>
      <td align="center" style="padding:26px 24px 18px 24px;background-color:${CARD_SOFT};border-bottom:1px solid ${LINE};">
        <div style="font-family:${SANS};font-size:17px;font-weight:bold;letter-spacing:5px;color:${GOLD};">KRYPTONX</div>
        <div style="font-family:${SANS};font-size:9px;letter-spacing:2.6px;color:${MUTED};padding-top:7px;">MUSIC &middot; ENTERTAINMENT &middot; CULTURE &middot; EXPERIENCES</div>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:34px 28px 6px 28px;">
        <div style="font-family:${SERIF};font-size:40px;line-height:46px;color:${GOLD_SOFT};">${esc(event.title)}</div>
        <div style="font-family:${SERIF};font-style:italic;font-size:20px;line-height:28px;color:${GOLD};padding-top:2px;">${esc(event.subtitle)}</div>
        <div style="font-family:${SANS};font-size:13px;line-height:20px;color:${MUTED};padding-top:12px;">${esc(event.tagline)}</div>
        <div style="font-size:0;line-height:0;padding-top:22px;">
          <span style="display:inline-block;width:46px;height:1px;background-color:${LINE};vertical-align:middle;"></span>
          <span style="display:inline-block;padding:0 10px;font-family:${SERIF};font-size:14px;color:${GOLD};vertical-align:middle;">&#10022;</span>
          <span style="display:inline-block;width:46px;height:1px;background-color:${LINE};vertical-align:middle;"></span>
        </div>
      </td>
    </tr>

    <tr>
      <td style="padding:22px 36px 0 36px;font-family:${SANS};">
        <p style="margin:0;font-size:16px;line-height:25px;color:${CREAM};">${esc(firstName)}, your entry is confirmed.</p>
        <p style="margin:10px 0 0 0;font-size:14px;line-height:23px;color:${MUTED};">Show the QR below at the gate &mdash; on your phone is fine. One scan admits your whole group.</p>
      </td>
    </tr>

    <tr>
      <td style="padding:24px 28px 8px 28px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border-radius:14px;">
          <tr>
            <td align="center" style="padding:26px 20px 10px 20px;">
              <img src="${qr}" width="200" height="200" alt="Entry QR code for ticket ${esc(booking.code)}" style="display:block;width:200px;height:200px;border:0;">
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:0 20px 8px 20px;">
              <div style="font-family:${MONO};font-size:25px;letter-spacing:3px;font-weight:bold;color:${INK};">${esc(booking.code)}</div>
              <div style="font-family:${SANS};font-size:10px;letter-spacing:2.2px;text-transform:uppercase;color:#7A6A60;padding-top:6px;">Ticket code</div>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:14px 20px 24px 20px;border-top:1px dashed #D9CFC2;">
              <span style="display:inline-block;background-color:${CARD};color:${GOLD_SOFT};font-family:${SANS};font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;padding:8px 16px;border-radius:999px;">${esc(tier.name)}</span>
              <span style="display:inline-block;font-family:${SANS};font-size:14px;color:${INK};padding:8px 0 0 10px;vertical-align:middle;">${esc(passes)}</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:22px 36px 0 36px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${detailRow("Date", date)}
          ${detailRow("Time", `${time} (${event.doorsNote})`)}
          ${detailRow("Venue", `${event.venue}, ${event.city}`)}
          ${detailRow("Booked by", `${booking.full_name} · ${booking.mobile}`)}
        </table>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:6px 36px 4px 36px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td align="center" bgcolor="${GOLD}" style="border-radius:999px;">
              <a href="${url}" style="display:inline-block;padding:15px 34px;font-family:${SANS};font-size:13px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:${INK};text-decoration:none;border-radius:999px;">View &amp; save your ticket</a>
            </td>
          </tr>
        </table>
        <div style="font-family:${SANS};font-size:11px;color:${MUTED};padding-top:12px;">Keep this email &mdash; it is your entry.</div>
      </td>
    </tr>

    <tr>
      <td style="padding:26px 36px 0 36px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${CARD_SOFT};border:1px solid ${LINE};border-radius:12px;">
          <tr>
            <td style="padding:18px 20px;font-family:${SANS};font-size:13px;line-height:22px;color:${MUTED};">
              <div style="font-size:10px;letter-spacing:2.4px;text-transform:uppercase;color:${GOLD};padding-bottom:10px;">Before you come</div>
              &#8226; Arrive 30 minutes early &mdash; the courtyard fills fast.<br>
              &#8226; Entry closes at 9:00 PM.<br>
              &#8226; Your pass is complimentary and non-transferable.<br>
              &#8226; Outside food, beverages, and professional cameras are not permitted.
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:28px 36px 30px 36px;border-top:1px solid ${LINE};">
        <div style="font-family:${SANS};font-size:12px;line-height:20px;color:${MUTED};">
          <strong style="color:${CREAM};">${esc(SITE.name)}</strong><br>
          ${esc(SITE.address)}<br>
          <a href="${SITE.emailHref}" style="color:${GOLD};text-decoration:none;">${esc(SITE.email)}</a>
          &nbsp;&middot;&nbsp;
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
    `${firstName}, your entry is confirmed.`,
    ``,
    `Ticket code: ${booking.code}`,
    `Pass: ${tier.name} · ${passes}`,
    `Date: ${date}`,
    `Time: ${time} (${event.doorsNote})`,
    `Venue: ${event.venue}, ${event.city}`,
    ``,
    `View and save your ticket: ${url}`,
    ``,
    `Show the QR on that page at the gate. One scan admits your whole group.`,
    `Arrive 30 minutes early. Entry closes at 9:00 PM.`,
    ``,
    `${SITE.name} · ${SITE.email} · ${SITE.phone}`,
  ].join("\n");

  return { subject, html, text };
}
