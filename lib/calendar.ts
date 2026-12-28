import type { MatrixEvent } from "@/lib/events";

function toCalendarStamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function googleCalendarUrl(event: MatrixEvent, ticketCode?: string): string {
  const details = [
    event.tagline,
    `Featuring ${event.artist} (${event.artistNote}).`,
    ticketCode ? `Ticket code: ${ticketCode}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.title} — ${event.subtitle}`,
    dates: `${toCalendarStamp(event.startsAt)}/${toCalendarStamp(event.endsAt)}`,
    details,
    location: event.venueAddress,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
