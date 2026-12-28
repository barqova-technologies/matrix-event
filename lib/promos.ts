import "server-only";
import { sql } from "@/lib/db";
import type { TierId } from "@/lib/events";

export type PromoCode = {
  code: string;
  eventSlug: string;
  tier: TierId;
  maxTickets: number;
};

type PromoRow = {
  code: string;
  event_slug: string;
  tier: TierId;
  max_tickets: number;
};

export function normalisePromo(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, "");
}

export async function getPromo(
  eventSlug: string,
  input: string,
): Promise<PromoCode | null> {
  const code = normalisePromo(input);
  if (!code || code.length > 64) return null;

  const rows = (await sql`
    select code, event_slug, tier, max_tickets
      from promo_codes
     where code = ${code}
       and event_slug = ${eventSlug}
       and active
     limit 1
  `) as PromoRow[];

  const row = rows[0];
  if (!row) return null;

  return {
    code: row.code,
    eventSlug: row.event_slug,
    tier: row.tier,
    maxTickets: row.max_tickets,
  };
}

export async function listPromos(eventSlug?: string): Promise<
  (PromoCode & { active: boolean; note: string | null })[]
> {
  const rows = (await (eventSlug
    ? sql`select * from promo_codes where event_slug = ${eventSlug} order by tier, max_tickets`
    : sql`select * from promo_codes order by event_slug, tier, max_tickets`)) as (PromoRow & {
    active: boolean;
    note: string | null;
  })[];

  return rows.map((r) => ({
    code: r.code,
    eventSlug: r.event_slug,
    tier: r.tier,
    maxTickets: r.max_tickets,
    active: r.active,
    note: r.note,
  }));
}
