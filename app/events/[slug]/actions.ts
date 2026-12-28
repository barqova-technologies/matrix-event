"use server";

import { revalidatePath } from "next/cache";
import {
  createBooking,
  seatsLeft,
  type FieldErrors,
} from "@/lib/booking";
import { TIERS, getEvent, hasEnded, type TierId } from "@/lib/events";
import { getPromo } from "@/lib/promos";
import { sendTicketEmail } from "@/lib/mailer";
import { toTicketView, type TicketView } from "@/lib/ticket-view";

export type PromoState =
  | { status: "idle" }
  | { status: "invalid"; error: string }
  | {
      status: "valid";
      code: string;
      tier: TierId;
      tierName: string;
      tierBlurb: string;
      maxTickets: number;
      seatsLeft: number | null;
    };

export type BookingState =
  | { status: "idle" }
  | { status: "error"; errors: FieldErrors }
  | {
      status: "success";
      ticket: TicketView;
      alreadyBooked: boolean;
      emailSent: boolean;
    };

export async function applyPromo(
  eventSlug: string,
  rawCode: string,
): Promise<PromoState> {
  const event = getEvent(eventSlug);
  if (!event) return { status: "invalid", error: "That event is not open." };
  if (hasEnded(event)) {
    return { status: "invalid", error: "Bookings for this night are closed." };
  }

  if (!rawCode.trim()) {
    return { status: "invalid", error: "Enter the promo code you were given." };
  }

  const promo = await getPromo(event.slug, rawCode);
  if (!promo) {
    return {
      status: "invalid",
      error: "We don't recognise that code. Check it and try again.",
    };
  }

  const tier = TIERS[promo.tier];
  const left = await seatsLeft(event.slug, promo.tier);

  if (tier.soldOut || (left !== null && left <= 0)) {
    return {
      status: "invalid",
      error: `${tier.name} is sold out, so this code can't be redeemed. Call us or book another seating.`,
    };
  }

  return {
    status: "valid",
    code: promo.code,
    tier: promo.tier,
    tierName: tier.name,
    tierBlurb: tier.blurb,
    maxTickets: left === null ? promo.maxTickets : Math.min(promo.maxTickets, left),
    seatsLeft: left,
  };
}

export async function submitBooking(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const read = (key: string) => String(formData.get(key) ?? "");

  if (read("website").trim()) {
    return { status: "error", errors: { form: "Something went wrong. Please try again." } };
  }

  const eventSlug = read("eventSlug");
  const event = getEvent(eventSlug);
  if (!event) {
    return { status: "error", errors: { form: "That event is not open." } };
  }
  if (hasEnded(event)) {
    return {
      status: "error",
      errors: { form: "Bookings for this night are closed." },
    };
  }

  const result = await createBooking({
    eventSlug: event.slug,
    promoCode: read("promoCode"),
    quantity: Number(read("quantity")),
    fullName: read("fullName"),
    mobile: read("mobile"),
    email: read("email"),
    organisation: read("organisation"),
  });

  if (!result.ok) return { status: "error", errors: result.errors };

  const { sent } = result.alreadyBooked
    ? { sent: false }
    : await sendTicketEmail(result.booking, event);

  revalidatePath(`/events/${event.slug}`);

  return {
    status: "success",
    ticket: toTicketView(result.booking),
    alreadyBooked: result.alreadyBooked,
    emailSent: sent,
  };
}
