import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import AmbienceScroll from "@/components/AmbienceScroll";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { Parallax } from "@/components/motion/ScrollMotion";
import BookingForm from "@/components/events/BookingForm";
import ClaimPassDialog from "@/components/events/ClaimPassDialog";
import { SITE } from "@/lib/constants";
import { seatsLeft } from "@/lib/booking";
import {
  EVENTS,
  formatEventDate,
  formatEventTime,
  formatPrice,
  getEvent,
  hasEnded,
  priceRange,
  type MatrixEvent,
  type Tier,
  type TierId,
} from "@/lib/events";
import { absoluteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

export const revalidate = 30;

export function generateStaticParams() {
  return EVENTS.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) return { title: "Event not found" };

  const title = `${event.title} · ${event.subtitle}`;
  const { low } = priceRange(event);
  const description = `${event.tagline}. ${formatEventDate(event.startsAt)}, ${event.doorsNote}, at ${event.venue}, ${event.city}. Passes from ${formatPrice(low)}, or redeem a promo code.`;

  return {
    title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      type: "website",
      title: `${title} · ${SITE.name}`,
      description,
      url: `/events/${event.slug}`,
      images: [{ url: event.poster, width: 1024, height: 1280, alt: event.posterAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [event.poster],
    },
  };
}

async function safeSeatsLeft(slug: string, tier: TierId): Promise<number | null> {
  try {
    return await seatsLeft(slug, tier);
  } catch (error) {
    console.error("seatsLeft failed", error);
    return null;
  }
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) notFound();

  const baithakLeft = await safeSeatsLeft(event.slug, "baithak");
  const ended = hasEnded(event);

  return (
    <>
      <Navbar />

      <main className="grain relative min-h-screen overflow-hidden pb-24 pt-28">
        <AmbienceScroll tone="warm" />

        <div className="relative z-[2] mx-auto max-w-container px-4 sm:px-6 lg:px-10">
          <Link
            href="/events"
            className="link-underline inline-flex items-center gap-2 font-label text-sm uppercase tracking-wide text-muted-foreground transition-colors hover:text-green-accent"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            All events
          </Link>

          <section className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-14">
            <Reveal>
              <Parallax speed={-0.1} className="group relative">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -inset-8 animate-aurora rounded-[2.5rem] bg-brass/[0.12] blur-[70px]"
                />
                <div className="panel-edge relative overflow-hidden rounded-3xl transition-transform duration-700 ease-out-expo group-hover:-translate-y-1.5">
                <Image
                  src={event.poster}
                  alt={event.posterAlt}
                  width={1024}
                  height={1280}
                  priority
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="h-auto w-full rounded-3xl"
                />
                </div>
              </Parallax>
            </Reveal>

            <div>
              <Reveal delay={0.05}>
                <p className="eyebrow">
                  {event.presenter} presents · {event.city}
                </p>
                <h1 className="mt-5 font-display text-[clamp(2.4rem,7vw,4.25rem)] font-extrabold leading-[1.02] tracking-tight">
                  {event.title}
                </h1>
                <p className="mt-2 font-display text-[clamp(1.1rem,3vw,1.6rem)] text-gradient">
                  {event.subtitle}
                </p>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {event.tagline}
                </p>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-7 inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-brass/25 bg-brass/[0.06] px-5 py-3">
                  <span className="font-label text-[0.65rem] uppercase tracking-[0.28em] text-brass">
                    Featuring
                  </span>
                  <span className="font-display text-lg font-bold">{event.artist}</span>
                  <span className="text-sm text-muted-foreground">({event.artistNote})</span>
                </div>
              </Reveal>

              <Reveal delay={0.15}>
                <dl className="mt-8 grid gap-6 sm:grid-cols-3">
                  <Meta label="Date" value={formatEventDate(event.startsAt)} />
                  <Meta
                    label="Time"
                    value={`${formatEventTime(event.startsAt)} – ${formatEventTime(event.endsAt)}`}
                    note={event.doorsNote}
                  />
                  <Meta
                    label="Venue"
                    value={event.venue}
                    note={event.city}
                    href={event.mapsHref}
                  />
                </dl>
              </Reveal>

              <Reveal delay={0.2}>
                <div className="mt-9 flex flex-wrap items-center gap-4">
                  {ended ? (
                    <p className="font-label text-xs tracking-[0.22em] text-muted-foreground uppercase">
                      This night has passed
                    </p>
                  ) : (
                    <>
                      <ClaimPassDialog event={event} />
                      <Button asChild variant="brandOutline" size="pill-lg">
                        <a
                          href={event.ticketsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Buy a ticket
                        </a>
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        Code holders redeem here · everyone else books on Grabto
                      </span>
                    </>
                  )}
                </div>
              </Reveal>
            </div>
          </section>

          <section className="mt-20 grid gap-12 lg:grid-cols-[1fr_minmax(0,460px)] lg:gap-16">
            <div>
              <Reveal>
                <h2 className="font-display text-[clamp(1.6rem,4vw,2.25rem)] font-extrabold tracking-tight">
                  The evening
                </h2>
                <div className="mt-5 space-y-4">
                  {event.about.map((para) => (
                    <p key={para} className="leading-relaxed text-muted-foreground">
                      {para}
                    </p>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.05}>
                <h3 className="mt-14 font-display text-xl font-extrabold tracking-tight">
                  The three seatings
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  You don&rsquo;t pick one here &mdash; a promo code comes
                  tagged to its seating, and a bought ticket names it on the
                  stub.
                </p>
                <div className="mt-6 grid gap-4">
                  {event.tiers.map((tier) => (
                    <TierRow
                      key={tier.id}
                      tier={tier}
                      seatsLeft={tier.id === "baithak" ? baithakLeft : null}
                    />
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <Card className="mt-10 gap-0 rounded-2xl p-6">
                  <p className="eyebrow">Good to know</p>
                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                    <li>Arrive 30 minutes early — the courtyard fills fast.</li>
                    <li>Entry closes at 9:00 PM.</li>
                    <li>Passes are non-transferable &mdash; one name, one entry.</li>
                    <li>
                      Outside food, beverages, and professional cameras are not
                      permitted.
                    </li>
                    <li>
                      Questions?{" "}
                      <a href={SITE.phoneHref} className="link-underline text-green-accent">
                        {SITE.phone}
                      </a>
                    </li>
                  </ul>
                </Card>
              </Reveal>
            </div>

            <div className="lg:sticky lg:top-28 lg:self-start">
              {ended ? (
                <Card className="gap-0 rounded-3xl p-6 text-center sm:p-8">
                  <p className="eyebrow">Closed</p>
                  <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
                    This night has passed
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Bookings for {event.title} are closed. Follow{" "}
                    <a
                      href={SITE.instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline text-green-accent"
                    >
                      {SITE.instagram}
                    </a>{" "}
                    for the next one.
                  </p>
                  <Button asChild variant="brandOutline" size="pill-block" className="mt-6">
                    <Link href="/events">See upcoming events</Link>
                  </Button>
                </Card>
              ) : (
                <BookingForm event={event} />
              )}
            </div>
          </section>
        </div>
      </main>

      <Footer />
      <EventJsonLd event={event} />
    </>
  );
}

function Meta({
  label,
  value,
  note,
  href,
}: {
  label: string;
  value: string;
  note?: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="block font-display text-lg font-bold leading-snug">{value}</span>
      {note && <span className="mt-0.5 block text-sm text-muted-foreground">{note}</span>}
    </>
  );

  return (
    <div>
      <dt className="font-label text-[0.62rem] uppercase tracking-[0.28em] text-brass">
        {label}
      </dt>
      <dd className="mt-2">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline inline-block transition-colors hover:text-green-accent"
          >
            {body}
          </a>
        ) : (
          body
        )}
      </dd>
    </div>
  );
}

function TierRow({
  tier,
  seatsLeft,
}: {
  tier: Tier;
  seatsLeft: number | null;
}) {
  const soldOut = tier.soldOut || (seatsLeft !== null && seatsLeft <= 0);

  return (
    <div
      className={cn(
        "rounded-xl border border-border/60 border-l-[3px] border-l-brass/50 bg-[var(--surface)]/40 p-5 sm:p-6",
        soldOut && "border-l-muted-foreground/40 opacity-70",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h4 className="font-display text-xl font-extrabold tracking-tight">
          {tier.name}
        </h4>
        <div className="flex items-baseline gap-3">
          <span className="font-display text-lg font-bold tabular-nums">
            {formatPrice(tier.faceValue)}
          </span>
          {soldOut && (
            <Badge
              variant="outline"
              className="border-muted-foreground/40 font-label text-[0.6rem] tracking-[0.18em] text-muted-foreground uppercase"
            >
              Sold out
            </Badge>
          )}
        </div>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {tier.blurb}
      </p>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
        {tier.perks.map((perk) => (
          <li key={perk} className="flex gap-2.5">
            <span
              className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-brass"
              aria-hidden
            />
            {perk}
          </li>
        ))}
      </ul>
    </div>
  );
}

function EventJsonLd({ event }: { event: MatrixEvent }) {
  const { low, high } = priceRange(event);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: `${event.title} — ${event.subtitle}`,
    description: event.tagline,
    startDate: event.startsAt,
    endDate: event.endsAt,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [absoluteUrl(event.poster)],
    url: absoluteUrl(`/events/${event.slug}`),
    location: {
      "@type": "Place",
      name: event.venue,
      address: {
        "@type": "PostalAddress",
        streetAddress: event.venue,
        addressLocality: event.city,
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
    },
    performer: { "@type": "MusicGroup", name: event.artist },
    organizer: { "@type": "Organization", name: SITE.name, url: SITE.canonical },
    offers: {
      "@type": "AggregateOffer",
      lowPrice: low,
      highPrice: high,
      priceCurrency: "INR",
      offerCount: event.tiers.length,
      availability: event.tiers.every((tier) => tier.soldOut)
        ? "https://schema.org/SoldOut"
        : "https://schema.org/InStock",
      url: event.ticketsHref,
      validFrom: new Date().toISOString(),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
