import "server-only";
import { sql } from "@/lib/db";
import { TIERS, getEvent, type TierId } from "@/lib/events";
import { getPromo } from "@/lib/promos";

export type BookingRecord = {
  id: number;
  code: string;
  event_slug: string;
  tier: TierId;
  quantity: number;
  promo_code: string;
  full_name: string;
  mobile: string;
  email: string;
  organisation: string | null;
  status: "confirmed" | "cancelled";
  checked_in_count: number;
  checked_in_at: string | null;
  last_checked_in_at: string | null;
  created_at: string;
};

export type FieldName =
  | "promoCode"
  | "quantity"
  | "fullName"
  | "mobile"
  | "email"
  | "organisation"
  | "form";

export type FieldErrors = Partial<Record<FieldName, string>>;

export type BookingInput = {
  eventSlug: string;
  promoCode: string;
  quantity: number;
  fullName: string;
  mobile: string;
  email: string;
  organisation?: string;
};

const TICKET_ALPHABET = "ACDEFGHJKLMNPQRTUVWXY3467989";
const CODE_PREFIX: Record<string, string> = { "shaam-e-ishq": "SEI" };

export const TICKET_CODE_PATTERN = /^[A-Z]{2,4}-[A-Z0-9]{6}$/;

function randomCode(eventSlug: string): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const body = Array.from(bytes, (b) => TICKET_ALPHABET[b % TICKET_ALPHABET.length]).join("");
  return `${CODE_PREFIX[eventSlug] ?? "MX"}-${body}`;
}

export function normaliseMobile(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function normaliseEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  if (email.length > 254) return null;
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) ? email : null;
}

export async function ticketsIssued(eventSlug: string, tier: TierId): Promise<number> {
  const rows = (await sql`
    select coalesce(sum(quantity), 0)::int as issued
      from bookings
     where event_slug = ${eventSlug}
       and tier = ${tier}
       and status = 'confirmed'
  `) as { issued: number }[];
  return rows[0]?.issued ?? 0;
}

export async function seatsLeft(eventSlug: string, tier: TierId): Promise<number | null> {
  const capacity = TIERS[tier].capacity;
  if (capacity === null) return null;
  return Math.max(0, capacity - (await ticketsIssued(eventSlug, tier)));
}

export async function getBookingByCode(code: string): Promise<BookingRecord | null> {
  if (!TICKET_CODE_PATTERN.test(code)) return null;
  const rows = (await sql`
    select * from bookings where code = ${code} limit 1
  `) as BookingRecord[];
  return rows[0] ?? null;
}

async function findExisting(
  eventSlug: string,
  tier: TierId,
  mobile: string,
): Promise<BookingRecord | null> {
  const rows = (await sql`
    select * from bookings
     where event_slug = ${eventSlug}
       and tier = ${tier}
       and mobile = ${mobile}
       and status = 'confirmed'
     limit 1
  `) as BookingRecord[];
  return rows[0] ?? null;
}

export type CreateBookingResult =
  | { ok: true; booking: BookingRecord; alreadyBooked: boolean }
  | { ok: false; errors: FieldErrors };

export async function createBooking(input: BookingInput): Promise<CreateBookingResult> {
  const errors: FieldErrors = {};

  const event = getEvent(input.eventSlug);
  if (!event) return { ok: false, errors: { form: "That event is no longer open." } };

  const promo = await getPromo(input.eventSlug, input.promoCode);
  if (!promo) {
    return { ok: false, errors: { promoCode: "That promo code isn't valid." } };
  }

  const quantity = Number(input.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.quantity = "Choose at least one pass.";
  } else if (quantity > promo.maxTickets) {
    errors.quantity = `${promo.code} covers up to ${promo.maxTickets} passes.`;
  }

  const fullName = input.fullName.trim().replace(/\s+/g, " ");
  if (fullName.length < 2 || fullName.length > 80) {
    errors.fullName = "Enter your full name.";
  }

  const mobile = normaliseMobile(input.mobile);
  if (!mobile) errors.mobile = "Enter a valid 10-digit Indian mobile number.";

  const email = normaliseEmail(input.email);
  if (!email) errors.email = "Enter a valid email address.";

  const organisation = input.organisation?.trim() ?? "";
  if (organisation.length > 120) {
    errors.organisation = "Keep this under 120 characters.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const tier = promo.tier;
  const capacity = TIERS[tier].capacity;

  if (TIERS[tier].soldOut) {
    return {
      ok: false,
      errors: { promoCode: `${TIERS[tier].name} is sold out.` },
    };
  }

  try {
    const rows = (await sql`
      insert into bookings
        (code, event_slug, tier, quantity, promo_code,
         full_name, mobile, email, organisation)
      select ${randomCode(event.slug)}, ${event.slug}, ${tier}, ${quantity}, ${promo.code},
             ${fullName}, ${mobile}, ${email}, ${organisation || null}
       where ${capacity}::int is null
          or (select coalesce(sum(quantity), 0)
                from bookings
               where event_slug = ${event.slug}
                 and tier = ${tier}
                 and status = 'confirmed') + ${quantity} <= ${capacity}::int
      returning *
    `) as BookingRecord[];

    const booking = rows[0];
    if (!booking) {
      const left = await seatsLeft(event.slug, tier);
      return {
        ok: false,
        errors: {
          quantity:
            left && left > 0
              ? `Not enough ${TIERS[tier].name} seats left for that many passes. Try fewer.`
              : `${TIERS[tier].name} is fully booked.`,
        },
      };
    }

    return { ok: true, booking, alreadyBooked: false };
  } catch (error) {
    if (isUniqueViolation(error)) {
      const existing = await findExisting(event.slug, tier, mobile!);
      if (existing) return { ok: true, booking: existing, alreadyBooked: true };
    }
    console.error("createBooking failed", error);
    return {
      ok: false,
      errors: { form: "Something went wrong saving your booking. Please try again." },
    };
  }
}

function isUniqueViolation(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;
  if (code === "23505") return true;
  return error instanceof Error && /duplicate key value/i.test(error.message);
}

export type CheckInResult =
  | { ok: true; booking: BookingRecord; admitted: number }
  | { ok: false; reason: string; booking?: BookingRecord };

export async function checkIn(code: string, count: number): Promise<CheckInResult> {
  if (!TICKET_CODE_PATTERN.test(code)) {
    return { ok: false, reason: "That is not a Matrix ticket code." };
  }
  if (!Number.isInteger(count) || count < 1) {
    return { ok: false, reason: "Admit at least one guest." };
  }

  const booking = await getBookingByCode(code);
  if (!booking) return { ok: false, reason: "No ticket found for that code." };
  if (booking.status !== "confirmed") {
    return { ok: false, reason: "This ticket was cancelled.", booking };
  }

  const remaining = booking.quantity - booking.checked_in_count;
  if (remaining <= 0) {
    return { ok: false, reason: "All passes on this ticket are already admitted.", booking };
  }
  if (count > remaining) {
    return {
      ok: false,
      reason: `Only ${remaining} ${remaining === 1 ? "pass is" : "passes are"} left on this ticket.`,
      booking,
    };
  }

  const rows = (await sql`
    update bookings
       set checked_in_count   = checked_in_count + ${count},
           checked_in_at      = coalesce(checked_in_at, now()),
           last_checked_in_at = now()
     where code = ${code}
       and status = 'confirmed'
       and checked_in_count + ${count} <= quantity
    returning *
  `) as BookingRecord[];

  const updated = rows[0];
  if (!updated) {
    return {
      ok: false,
      reason: "Another scanner just admitted these passes. Scan again.",
      booking,
    };
  }

  return { ok: true, booking: updated, admitted: count };
}

export type GateStats = {
  bookings: number;
  ticketsIssued: number;
  admitted: number;
};

export async function gateStats(eventSlug: string): Promise<GateStats> {
  const rows = (await sql`
    select count(*)::int                             as bookings,
           coalesce(sum(quantity), 0)::int           as tickets_issued,
           coalesce(sum(checked_in_count), 0)::int   as admitted
      from bookings
     where event_slug = ${eventSlug}
       and status = 'confirmed'
  `) as { bookings: number; tickets_issued: number; admitted: number }[];

  const row = rows[0];
  return {
    bookings: row?.bookings ?? 0,
    ticketsIssued: row?.tickets_issued ?? 0,
    admitted: row?.admitted ?? 0,
  };
}
