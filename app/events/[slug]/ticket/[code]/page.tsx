import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import AmbienceScroll from "@/components/AmbienceScroll";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { CalendarPlus, MapPin } from "lucide-react";
import Footer from "@/components/Footer";
import TicketStub from "@/components/events/TicketStub";
import { getBookingByCode } from "@/lib/booking";
import { getEvent } from "@/lib/events";
import { googleCalendarUrl } from "@/lib/calendar";
import { toTicketView } from "@/lib/ticket-view";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your ticket",
  robots: { index: false, follow: false },
};

export default async function TicketPage({
  params,
}: {
  params: Promise<{ slug: string; code: string }>;
}) {
  const { slug, code } = await params;

  const event = getEvent(slug);
  if (!event) notFound();

  const booking = await getBookingByCode(code.toUpperCase());
  if (!booking || booking.event_slug !== event.slug || booking.status !== "confirmed") {
    notFound();
  }

  const ticket = toTicketView(booking);
  const fullyAdmitted = booking.checked_in_count >= booking.quantity;

  return (
    <>
      <Navbar />

      <main className="grain relative min-h-screen overflow-hidden pb-24 pt-28">
        <AmbienceScroll tone="warm" />

        <div className="relative z-[2] mx-auto max-w-lg px-4 sm:px-6">
          <Link
            href={`/events/${event.slug}`}
            className="link-underline inline-flex items-center gap-2 font-label text-sm uppercase tracking-wide text-muted-foreground transition-colors hover:text-green-accent"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Event details
          </Link>

          <div className="mt-8 text-center">
            <p className="eyebrow">Confirmed</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
              Your pass
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Show this QR at the gate. Screenshot it — the venue has patchy signal.
            </p>
          </div>

          {fullyAdmitted && (
            <p className="mt-6 rounded-xl border border-brass/35 bg-brass/[0.08] px-4 py-3 text-center text-sm text-muted-foreground">
              All {booking.quantity}{" "}
              {booking.quantity === 1 ? "pass has" : "passes have"} been admitted at
              the gate.
            </p>
          )}

          <Reveal className="mt-7" y={18}>
            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-6 animate-aurora rounded-[2rem] bg-brass/[0.10] blur-[60px]"
              />
              <div className="relative">
                <TicketStub ticket={ticket} event={event} />
              </div>
            </div>
          </Reveal>

          <div className="mt-6 grid gap-2.5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-700">
            <Button asChild variant="brandOutline" size="pill-block">
              <a
                href={googleCalendarUrl(event, ticket.code)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <CalendarPlus aria-hidden />
                Add to calendar
              </a>
            </Button>
            <Button asChild variant="brandOutline" size="pill-block">
              <a href={event.mapsHref} target="_blank" rel="noopener noreferrer">
                <MapPin aria-hidden />
                Get directions
              </a>
            </Button>
          </div>

          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            Trouble at the gate? Call{" "}
            <a href={SITE.phoneHref} className="link-underline text-green-accent">
              {SITE.phone}
            </a>
            .
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
