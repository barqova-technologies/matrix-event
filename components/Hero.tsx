"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Drift, Parallax } from "@/components/motion/ScrollMotion";
import { SITE } from "@/lib/constants";
import { Button } from "@/components/ui/button";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.12 } },
};

const rise = {
  hidden: { opacity: 0, y: "0.55em" },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
  },
};

const TICKER = [
  "Event Production",
  "Brand Activations",
  "Expo Management",
  "Influencer Marketing",
  "Wedding Production",
  "Social Media",
  "Manpower & Security",
  "Product Launches",
];

const PROOF = [
  { value: "100+", label: "Events" },
  { value: "15+", label: "Brands" },
  { value: "2", label: "Verticals" },
];

export default function Hero() {
  return (
    <section
      id="top"
      className="grain relative flex min-h-[100svh] flex-col justify-center overflow-hidden pb-24 pt-28 lg:pb-20 lg:pt-16"
    >

      <Drift speed={0.1} className="pointer-events-none absolute inset-0">
        <div className="dot-grid size-full" />
      </Drift>
      <div className="spotlight pointer-events-none absolute inset-0" />
      <Drift speed={0.3} className="pointer-events-none absolute -right-32 top-0 size-[560px]">
        <div className="size-full animate-aurora rounded-full bg-green-accent/[0.10] blur-[150px]" />
      </Drift>
      <Drift speed={-0.24} className="pointer-events-none absolute -left-40 bottom-0 size-[460px]">
        <div className="size-full animate-float-slow rounded-full bg-brass/[0.07] blur-[150px]" />
      </Drift>
      <Drift speed={0.18} className="pointer-events-none absolute left-1/3 top-1/2 size-[300px]">
        <div className="size-full animate-aurora rounded-full bg-green-primary/[0.06] blur-[130px] [animation-delay:3s]" />
      </Drift>

      <div className="relative z-[2] mx-auto grid w-full max-w-container items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">

        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div
            variants={rise}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 py-1.5 pl-2.5 pr-4 backdrop-blur-md"
          >
            <span className="relative grid h-4 w-4 place-items-center">
              <span className="absolute h-4 w-4 animate-ring-pulse rounded-full bg-green-accent/40" />
              <span className="h-1.5 w-1.5 rounded-full bg-green-accent" />
            </span>
            <span className="font-label text-[11px] uppercase tracking-eyebrow text-[var(--text)]">
              Events · Marketing · Lucknow
            </span>
          </motion.div>

          <h1 className="font-display font-extrabold leading-[0.88] tracking-[-0.02em]">
            <motion.span
              variants={rise}
              className="text-stroke block text-[clamp(2.9rem,9vw,7rem)]"
            >
              WE MAKE
            </motion.span>
            <motion.span
              variants={rise}
              className="block text-[clamp(2.9rem,9vw,7rem)] text-[var(--text)]"
            >
              EVENTS
            </motion.span>
            <motion.span
              variants={rise}
              className="text-gradient block animate-gradient-pan text-[clamp(2.9rem,9vw,7rem)]"
            >
              HAPPEN.
            </motion.span>
          </h1>

          <motion.p
            variants={rise}
            className="mt-8 max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl"
          >
            Expos, activations, weddings and launches — planned, staffed and
            run on the ground by one accountable team.
          </motion.p>

          <motion.div
            variants={rise}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Button asChild variant="brand" size="pill-lg">
              <a href="#work">
              <span className="sheen" aria-hidden />
              See Our Work
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              </a>
            </Button>
            <Button asChild variant="brandOutline" size="pill-lg">
              <a href={SITE.bookingHref}>Book a Meeting</a>
            </Button>
          </motion.div>

          <motion.dl
            variants={rise}
            className="mt-12 flex divide-x divide-[var(--hairline)] border-t border-[var(--hairline)] pt-6"
          >
            {PROOF.map((p) => (
              <div key={p.label} className="px-5 first:pl-0">
                <dt className="font-display text-2xl font-extrabold leading-none text-green-accent sm:text-3xl">
                  {p.value}
                </dt>
                <dd className="mt-1.5 font-label text-[10px] uppercase tracking-eyebrow text-muted-foreground">
                  {p.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <Parallax speed={-0.14} className="hidden md:block">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto aspect-square w-full max-w-[460px]"
        >

          <div
            className="absolute inset-0 animate-spin-slow rounded-full opacity-70"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, var(--green-accent) 120deg, transparent 200deg)",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
            }}
          />
          <div
            className="absolute inset-6 animate-spin-rev rounded-full opacity-60"
            style={{
              background:
                "conic-gradient(from 180deg, transparent 0deg, var(--brass) 90deg, transparent 160deg)",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 1px), #000 calc(100% - 1px))",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 1px), #000 calc(100% - 1px))",
            }}
          />

          <div className="absolute inset-10 grid place-items-center rounded-full border border-[var(--border)] bg-gradient-to-br from-green-accent/12 via-transparent to-brass/10 shadow-glow backdrop-blur-sm">
            <Image
              src="/logo-mark.png"
              alt={SITE.name}
              width={320}
              height={320}
              priority
              sizes="(max-width: 1024px) 40vw, 300px"
              className="h-[58%] w-auto animate-float drop-shadow-[0_8px_24px_rgba(62,157,120,0.35)]"
            />
          </div>

          <Chip className="left-0 top-6 animate-float" label="100+ Events" />
          <Chip
            className="right-0 top-1/3 animate-float-slow"
            label={`Since ${SITE.foundedYear}`}
            delay="1.2s"
          />
          <Chip
            className="bottom-8 left-4 animate-float"
            label="Gomti Nagar · Lucknow"
            delay="0.6s"
          />
        </motion.div>
        </Parallax>
      </div>

      <div className="marquee-pause absolute inset-x-0 bottom-0 z-[2] overflow-hidden border-y border-[var(--border)] bg-[var(--surface)]/55 py-3 backdrop-blur-md">
        <div className="marquee-track flex animate-marquee whitespace-nowrap">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span
              key={i}
              className="flex items-center font-label text-xs uppercase tracking-[0.22em] text-muted-foreground"
            >
              <span className="px-6">{t}</span>
              <span className="text-brass" aria-hidden>
                ◆
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Chip({
  label,
  className = "",
  delay,
}: {
  label: string;
  className?: string;
  delay?: string;
}) {
  return (
    <span
      style={delay ? { animationDelay: delay } : undefined}
      className={`panel absolute flex items-center gap-2 overflow-hidden rounded-full px-4 py-2 ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-green-accent" />
      <span className="font-label text-[11px] font-medium uppercase tracking-wide text-[var(--text)]">
        {label}
      </span>
    </span>
  );
}
