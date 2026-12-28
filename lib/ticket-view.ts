import type { BookingRecord } from "@/lib/booking";
import { TIERS, type TierId } from "@/lib/events";

export type TicketView = {
  code: string;
  eventSlug: string;
  tier: TierId;
  tierName: string;
  quantity: number;
  fullName: string;
  mobile: string;
  email: string;
  organisation: string | null;
  checkedInCount: number;
  qrSrc: string;
  ticketHref: string;
};

export function toTicketView(booking: BookingRecord): TicketView {
  return {
    code: booking.code,
    eventSlug: booking.event_slug,
    tier: booking.tier,
    tierName: TIERS[booking.tier].name,
    quantity: booking.quantity,
    fullName: booking.full_name,
    mobile: booking.mobile,
    email: booking.email,
    organisation: booking.organisation,
    checkedInCount: booking.checked_in_count,
    qrSrc: `/api/qr/${booking.code}?s=480`,
    ticketHref: `/events/${booking.event_slug}/ticket/${booking.code}`,
  };
}
