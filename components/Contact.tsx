"use client";

import type { ReactNode } from "react";
import { MAPS_EMBED, MAPS_LINK, SITE } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <rect x="2" y="4" width="20" height="16" rx="2.5" />
      <path d="m2.5 6.5 9.5 7 9.5-7" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

const DETAILS: {
  icon: ReactNode;
  srLabel: string;
  label: string;
  href?: string;
}[] = [
  {
    icon: <PhoneIcon />,
    srLabel: "Phone",
    label: SITE.phone,
    href: SITE.phoneHref,
  },
  {
    icon: <MailIcon />,
    srLabel: "Email",
    label: SITE.email,
    href: SITE.emailHref,
  },
  {
    icon: <InstagramIcon />,
    srLabel: "Instagram",
    label: SITE.instagram,
    href: SITE.instagramHref,
  },
  { icon: <PinIcon />, srLabel: "Address", label: SITE.address },
];

export default function Contact() {
  return (
    <section
      id="contact"
      className="relative border-t border-[var(--border)] bg-[var(--surface)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-10">
        <SectionHeading
          index="06"
          label="Let's Build Something"
          title="Get In Touch"
          lead="Tell us the date, the venue and the outcome you need. We will come back with a costed plan."
        />

        <div className="mt-16 grid items-stretch gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">

          <Reveal>
            <div className="panel flex h-full flex-col overflow-hidden rounded-3xl p-7 sm:p-9">
              <h3 className="font-display text-2xl font-extrabold">
                Matrix Events &amp; Marketing
              </h3>
              <p className="mt-1.5 font-label text-xs uppercase tracking-wide text-muted-foreground">
                {SITE.parent}
              </p>

              <ul className="mt-8 space-y-1">
                {DETAILS.map((d) => {
                  const body = (
                    <>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-green-accent transition-colors duration-300 group-hover/row:border-green-accent group-hover/row:bg-green-accent group-hover/row:text-white">
                        {d.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-label text-[10px] uppercase tracking-eyebrow text-muted-foreground">
                          {d.srLabel}
                        </span>
                        <span className="block text-[15px] leading-snug text-[var(--text)]">
                          {d.label}
                        </span>
                      </span>
                    </>
                  );

                  return (
                    <li key={d.srLabel}>
                      {d.href ? (
                        <a
                          href={d.href}
                          target={
                            d.href.startsWith("http") ? "_blank" : undefined
                          }
                          rel="noopener noreferrer"
                          className="group/row -mx-2 flex items-center gap-4 rounded-xl px-2 py-2.5 transition-colors duration-300 hover:bg-[var(--bg)]"
                        >
                          {body}
                        </a>
                      ) : (
                        <div className="-mx-2 flex items-center gap-4 px-2 py-2.5">
                          {body}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <Button asChild variant="brand" size="pill-block" className="mt-9">
                <a href={SITE.bookingHref}>
                  <span className="sheen" aria-hidden />
                  Book a Meeting
                </a>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="panel-edge group relative h-full min-h-[440px] rounded-[1.9rem]">
              <div className="relative h-full overflow-hidden rounded-[1.9rem] bg-[var(--bg)]">
                <iframe
                  title="Matrix Events location — Vijayant Khand, Gomti Nagar, Lucknow"
                  src={MAPS_EMBED}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full min-h-[440px] w-full saturate-[0.92] contrast-[1.03] dark:grayscale-[0.35] dark:invert-[0.92] dark:hue-rotate-180"
                  style={{ border: 0 }}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-green-primary/20 via-transparent to-green-primary/5 mix-blend-multiply dark:from-dark-bg/40 dark:to-dark-bg/10" />

                <div className="panel pointer-events-none absolute left-4 top-4 flex items-center gap-2 overflow-hidden rounded-full px-3.5 py-2 backdrop-blur-md">
                  <span className="text-green-accent">
                    <PinIcon />
                  </span>
                  <span className="font-label text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text)]">
                    Find Us · Gomti Nagar
                  </span>
                </div>

                <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <span className="relative grid place-items-center">
                    <span className="absolute h-12 w-12 animate-ring-pulse rounded-full bg-green-accent/35" />
                    <span className="relative grid h-9 w-9 place-items-center rounded-full bg-green-primary text-white shadow-glow ring-4 ring-[var(--surface)]">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden
                      >
                        <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" />
                      </svg>
                    </span>
                  </span>
                </span>

                <div className="panel absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 overflow-hidden rounded-2xl px-4 py-3 backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="font-label text-[10px] uppercase tracking-eyebrow text-brass">
                      Matrix HQ
                    </p>
                    <p className="truncate text-sm text-[var(--text)]">
                      Vijayant Khand, Gomti Nagar, Lucknow
                    </p>
                  </div>
                  <a
                    href={MAPS_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-full bg-green-primary px-4 py-2 font-label text-xs font-semibold uppercase tracking-wide text-white transition-colors duration-300 hover:bg-green-accent"
                  >
                    Open ↗
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
