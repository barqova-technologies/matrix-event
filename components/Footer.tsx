"use client";

import Image from "next/image";
import Link from "next/link";
import { ECOSYSTEM_LINK, NAV_LINKS, SITE } from "@/lib/constants";
import { Drift } from "@/components/motion/ScrollMotion";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="grain relative overflow-hidden border-t border-[var(--dark-border)] bg-dark-bg text-white">
      <Drift speed={-0.2} className="pointer-events-none absolute -left-24 top-0 size-[320px]">
        <div className="size-full rounded-full bg-green-accent/[0.07] blur-[130px]" />
      </Drift>

      <div className="relative mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr]">

          <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
            <Image
              src="/logo-full-dark.png"
              alt={SITE.name}
              width={150}
              height={135}
              sizes="150px"
              className="logo-glow h-24 w-auto"
            />
            <p className="font-label text-xs uppercase tracking-eyebrow text-green-accent">
              {SITE.parent}
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-white/60">
              {SITE.tagline} Events, activations and marketing run end-to-end
              from Lucknow.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <p className="eyebrow">Explore</p>
            <ul className="mt-5 space-y-2.5">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="link-underline font-label text-sm uppercase tracking-wide text-white/75 transition-colors hover:text-green-accent"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href={ECOSYSTEM_LINK.href}
                  className="link-underline font-label text-sm uppercase tracking-wide text-brass-soft/80 transition-colors hover:text-brass-soft"
                >
                  {ECOSYSTEM_LINK.label}
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="eyebrow">Reach Us</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li>
                <a
                  href={SITE.phoneHref}
                  className="text-white/75 transition-colors hover:text-green-accent"
                >
                  {SITE.phone}
                </a>
              </li>
              <li>
                <a
                  href={SITE.emailHref}
                  className="text-white/75 transition-colors hover:text-green-accent"
                >
                  {SITE.email}
                </a>
              </li>
              <li className="max-w-[26ch] leading-relaxed text-white/55">
                {SITE.address}
              </li>
            </ul>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={SITE.instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid h-10 w-10 place-items-center rounded-full border border-[var(--dark-border)] text-white/75 transition-all duration-300 hover:border-green-accent hover:text-green-accent hover:shadow-glow"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.4"
                    cy="6.6"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>
              <a
                href={SITE.linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="grid h-10 w-10 place-items-center rounded-full border border-[var(--dark-border)] text-white/75 transition-all duration-300 hover:border-green-accent hover:text-green-accent hover:shadow-glow"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden
                >
                  <path d="M4.98 3.5A2.5 2.5 0 1 0 5 8.5a2.5 2.5 0 0 0 0-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21H18.6v-5.4c0-1.3-.02-2.96-1.8-2.96-1.8 0-2.08 1.4-2.08 2.86V21H10z" />
                </svg>
              </a>
              <a
                href={SITE.canonical}
                className="ml-1 font-label text-sm text-white/70 transition-colors hover:text-green-accent"
              >
                {SITE.url}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-[var(--dark-border)] py-5">
        <p className="text-center font-label text-xs text-white/50">
          © {year} {SITE.name}. All rights reserved · Crafted by{" "}
          <a
            href={SITE.craftedBy.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brass-soft/80 transition-colors hover:text-brass-soft"
          >
            {SITE.craftedBy.name}
          </a>
        </p>
      </div>
    </footer>
  );
}
