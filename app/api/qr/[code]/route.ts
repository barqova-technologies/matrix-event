import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getBookingByCode } from "@/lib/booking";
import { ticketUrl } from "@/lib/site-url";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;

  let booking = null;
  try {
    booking = await getBookingByCode(code.toUpperCase());
  } catch (error) {
    console.error("QR lookup failed", error);
  }

  if (!booking) {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const requested = Number(new URL(request.url).searchParams.get("s") ?? 320);
  const width = Math.min(640, Math.max(160, Number.isFinite(requested) ? requested : 320));

  const png = await QRCode.toBuffer(ticketUrl(booking.event_slug, booking.code), {
    type: "png",
    width,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#101A16FF", light: "#FFFFFFFF" },
  });

  return new NextResponse(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Length": String(png.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
