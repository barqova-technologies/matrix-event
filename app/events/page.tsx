import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AmbienceScroll from "@/components/AmbienceScroll";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { ScrollScale } from "@/components/motion/ScrollMotion";
import SectionHeading from "@/components/SectionHeading";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowRight } from "lucide-react";
import { SITE } from "@/lib/constants";
import {
  formatEventDate,
  formatEventTime,
  formatPrice,
  pastEvents,
  priceRange,
  upcomingEvents,
  type MatrixEvent,
} from "@/lib/events";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "Events",
  description:
    "Live nights, showcases, and experiences produced by Matrix Events & Marketing in Lucknow. Book your pass.",
  alternates: { canonical: "/events" },
  openGraph: {
    title: `Events · ${SITE.name}`,
    description:
      "Live nights, showcases, and experiences produced by Matrix Events & Marketing in Lucknow.",
    url: "/events",
    type: "website",
  },
};

export default function EventsPage() {
  const upcoming = upcomingEvents();
  const past = pastEvents();

  return (
    <>
      <Navbar />

      <main className="grain relative min-h-screen overflow-hidden pb-24 pt-28">
        <AmbienceScroll />

        <div className="relative z-[2] mx-auto max-w-container px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="link-underline inline-flex items-center gap-2 font-label text-sm uppercase tracking-wide text-muted-foreground transition-colors hover:text-green-accent"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to site
          </Link>

          <div className="pt-14">
            <SectionHeading
              index="06"
              label="What's on"
              title={
                <>
                  Nights we are <span className="text-gradient">putting on</span>
                </>
              }
              lead="Our own productions, open to the city and booked straight from here."
              align="left"
            />
          </div>

          {upcoming.length === 0 ? (
            <Reveal>
              <p className="mt-16 text-muted-foreground">
                Nothing on sale right now. Follow{" "}
                <a
                  href={SITE.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-green-accent"
                >
                  {SITE.instagram}
                </a>{" "}
                for the next announcement.
              </p>
            </Reveal>
          ) : (
            <div className="mt-16 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {upcoming.map((event, i) => (
                <Reveal key={event.slug} delay={i * 0.06}>
                  <ScrollScale from={0.93} to={1}>
                    <EventCard event={event} />
                  </ScrollScale>
                </Reveal>
              ))}
            </div>
          )}

          {past.length > 0 && (
            <section className="mt-24">
              <Reveal>
                <h2 className="font-label text-xs tracking-[0.28em] text-muted-foreground uppercase">
                  Past nights
                </h2>
              </Reveal>
              <div className="mt-8 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                {past.map((event, i) => (
                  <Reveal key={event.slug} delay={i * 0.06}>
                    <EventCard event={event} past />
                  </Reveal>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

function EventCard({ event, past = false }: { event: MatrixEvent; past?: boolean }) {
  return (
    <Link href={`/events/${event.slug}`} className="group block h-full">
      <Card
        className={`h-full gap-0 overflow-hidden rounded-3xl p-0 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 ${
          past ? "opacity-70 grayscale" : ""
        }`}
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={event.poster}
            alt={event.posterAlt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
          <Badge
            variant="outline"
            className="absolute top-4 left-4 border-brass/40 bg-[#20070E]/85 font-label text-[0.6rem] tracking-[0.22em] text-brass-soft uppercase backdrop-blur"
          >
            {past ? "Ended" : `From ${formatPrice(priceRange(event).low)}`}
          </Badge>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <p className="eyebrow">{event.presenter} presents</p>
          <h3 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">
            {event.title}
          </h3>
          <p className="mt-1 text-sm italic text-muted-foreground">
            {event.subtitle}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {event.tagline}
          </p>

          <Separator className="my-6" />

          <div className="space-y-1.5 text-sm">
            <p className="font-medium">{formatEventDate(event.startsAt)}</p>
            <p className="text-muted-foreground">
              {formatEventTime(event.startsAt)} – {formatEventTime(event.endsAt)} ·{" "}
              {event.venue}, {event.city}
            </p>
          </div>

          <span className="mt-6 inline-flex items-center gap-2 font-label text-xs tracking-[0.18em] text-green-accent uppercase">
            {past ? "View details" : "Grab a pass"}
            <ArrowRight
              className="size-3.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
              aria-hidden
            />
          </span>
        </div>
      </Card>
    </Link>
  );
}
