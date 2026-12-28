"use server";

import { revalidatePath } from "next/cache";
import {
  checkIn,
  gateStats,
  getBookingByCode,
  type GateStats,
} from "@/lib/booking";
import { TIERS, getEvent } from "@/lib/events";
import { isGateUnlocked, lockGate, unlockGate } from "@/lib/gate";

export type GateTicket = {
  code: string;
  eventSlug: string;
  eventTitle: string;
  fullName: string;
  mobile: string;
  email: string;
  organisation: string | null;
  tierName: string;
  quantity: number;
  checkedInCount: number;
  remaining: number;
  firstAdmittedAt: string | null;
};

export type LookupResult =
  | { ok: true; ticket: GateTicket }
  | { ok: false; error: string };

export type AdmitResult =
  | { ok: true; ticket: GateTicket; admitted: number; stats: GateStats }
  | { ok: false; error: string; ticket?: GateTicket };

export type UnlockState = { error?: string };

export async function unlockAction(
  _prev: UnlockState,
  formData: FormData,
): Promise<UnlockState> {
  const passcode = String(formData.get("passcode") ?? "");

  if (!passcode.trim()) return { error: "Enter the gate passcode." };
  if (!(await unlockGate(passcode))) return { error: "Wrong passcode." };

  revalidatePath("/gate");
  return {};
}

export async function lockAction(): Promise<void> {
  await lockGate();
  revalidatePath("/gate");
}

function extractCode(scanned: string): string {
  const trimmed = scanned.trim();
  const fromUrl = trimmed.match(/\/ticket\/([A-Za-z0-9-]+)\/?$/);
  return (fromUrl ? fromUrl[1] : trimmed).toUpperCase();
}

function toGateTicket(
  booking: Awaited<ReturnType<typeof getBookingByCode>>,
): GateTicket | null {
  if (!booking) return null;
  const event = getEvent(booking.event_slug);
  return {
    code: booking.code,
    eventSlug: booking.event_slug,
    eventTitle: event?.title ?? booking.event_slug,
    fullName: booking.full_name,
    mobile: booking.mobile,
    email: booking.email,
    organisation: booking.organisation,
    tierName: TIERS[booking.tier].name,
    quantity: booking.quantity,
    checkedInCount: booking.checked_in_count,
    remaining: Math.max(0, booking.quantity - booking.checked_in_count),
    firstAdmittedAt: booking.checked_in_at,
  };
}

export async function lookupTicket(scanned: string): Promise<LookupResult> {
  if (!(await isGateUnlocked())) {
    return { ok: false, error: "Session expired — unlock the gate again." };
  }

  const booking = await getBookingByCode(extractCode(scanned));
  const ticket = toGateTicket(booking);

  if (!ticket) return { ok: false, error: "No ticket matches that code." };
  if (booking!.status !== "confirmed") {
    return { ok: false, error: "This ticket was cancelled." };
  }

  return { ok: true, ticket };
}

export async function admitGuests(
  scanned: string,
  count: number,
): Promise<AdmitResult> {
  if (!(await isGateUnlocked())) {
    return { ok: false, error: "Session expired — unlock the gate again." };
  }

  const code = extractCode(scanned);
  const result = await checkIn(code, count);

  if (!result.ok) {
    return {
      ok: false,
      error: result.reason,
      ticket: toGateTicket(result.booking ?? null) ?? undefined,
    };
  }

  return {
    ok: true,
    ticket: toGateTicket(result.booking)!,
    admitted: result.admitted,
    stats: await gateStats(result.booking.event_slug),
  };
}

export async function refreshStats(eventSlug: string): Promise<GateStats | null> {
  if (!(await isGateUnlocked())) return null;
  return gateStats(eventSlug);
}
