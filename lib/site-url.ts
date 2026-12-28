import { SITE } from "@/lib/constants";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : SITE.canonical);

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function ticketUrl(eventSlug: string, code: string): string {
  return absoluteUrl(`/events/${eventSlug}/ticket/${code}`);
}

export function qrImageUrl(code: string, size = 320): string {
  return absoluteUrl(`/api/qr/${code}?s=${size}`);
}
