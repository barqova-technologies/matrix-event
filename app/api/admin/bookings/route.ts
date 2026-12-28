import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { isGateUnlocked } from "@/lib/gate";
import type { BookingRecord } from "@/lib/booking";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLUMNS = [
  "code",
  "event_slug",
  "tier",
  "quantity",
  "promo_code",
  "full_name",
  "mobile",
  "email",
  "organisation",
  "status",
  "checked_in_count",
  "checked_in_at",
  "created_at",
] as const;

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key");
  const exportKey = process.env.ADMIN_EXPORT_KEY;

  const authorised =
    (await isGateUnlocked()) || Boolean(exportKey && key === exportKey);

  if (!authorised) {
    return new NextResponse("Unauthorised", { status: 401 });
  }

  const rows = (await sql`
    select * from bookings order by created_at desc
  `) as BookingRecord[];

  const csv = [
    COLUMNS.join(","),
    ...rows.map((row) => COLUMNS.map((col) => csvCell(row[col])).join(",")),
  ].join("\r\n");

  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="matrix-bookings-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
