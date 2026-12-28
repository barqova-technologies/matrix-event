"use client";

import { ECOSYSTEM } from "@/lib/constants";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { Drift } from "@/components/motion/ScrollMotion";

function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

export default function Ecosystem() {
  return (
    <section aria-label="Ecosystem" className="grain relative py-20 sm:py-28">
      <Drift speed={0.24} className="pointer-events-none absolute inset-x-0 top-0 h-80">
        <div className="size-full bg-brass/[0.04] blur-[130px]" />
      </Drift>

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <SectionHeading
          index="01"
          label="Ecosystem"
          align="left"
          title={
            <>
              A unit of{" "}
              <span className="text-green-accent">{ECOSYSTEM.parent}.</span>
            </>
          }
          lead={ECOSYSTEM.intro}
        />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {ECOSYSTEM.brands.map((brand, i) => {
            const CardTag = brand.current ? "div" : "a";
            const linkProps = brand.current
              ? {}
              : {
                  href: brand.url,
                  target: "_blank" as const,
                  rel: "noopener noreferrer",
                };
            return (
              <Reveal key={brand.domain} delay={0.05 * i}>
                <CardTag
                  {...linkProps}
                  className={`panel group flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-all duration-500 ease-out-expo md:p-7 ${
                    brand.current
                      ? "border-green-accent/40"
                      : "hover:-translate-y-1.5 hover:border-green-accent/50 hover:shadow-lift"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-bold text-[var(--text)]">
                      {brand.name}
                    </h3>
                    {brand.current ? (
                      <span className="shrink-0 rounded-full border border-green-accent/40 bg-green-accent/10 px-2.5 py-1 font-label text-[10px] uppercase tracking-wide text-green-accent">
                        You are here
                      </span>
                    ) : (
                      <ArrowUpRight className="shrink-0 text-muted-foreground transition-all duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-green-accent" />
                    )}
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {brand.blurb}
                  </p>
                  <span className="mt-5 font-label text-[13px] text-brass dark:text-brass-soft">
                    {brand.domain}
                  </span>
                </CardTag>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <p className="panel mt-12 flex items-start gap-3 overflow-hidden rounded-2xl px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            <span
              aria-hidden
              className="mt-0.5 font-display text-lg leading-none text-brass"
            >
              ∞
            </span>
            {ECOSYSTEM.note}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
