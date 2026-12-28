"use client";

import Image from "next/image";
import { ABOUT_IMAGE, SITE, STATS } from "@/lib/constants";
import CountUp from "./CountUp";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function About() {
  return (
    <section id="about" className="grain relative py-24 sm:py-32">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-10">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">

          <div>
            <SectionHeading
              index="01"
              label="Who We Are"
              align="left"
              title={
                <>
                  Built on Experience.{" "}
                  <span className="text-green-accent">
                    Driven by Execution.
                  </span>
                </>
              }
            />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
                Matrix Events &amp; Marketing is a Lucknow-based event
                management and marketing company established in{" "}
                {SITE.foundedYear}. A unit of Infinity Ventures, we specialise
                in creative, well-executed events and impactful brand
                experiences — from corporate expos to large-scale festivals.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
                The company is young; the people running it are not. Our
                founding team brought eight years of combined experience to
                day one — which is why the first hundred events were delivered
                without a learning curve.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="flex justify-center">
            <div className="relative w-full max-w-md rotate-2 transition-transform duration-700 ease-out-expo hover:rotate-0">
              <div className="panel-edge group relative aspect-[4/5] overflow-hidden rounded-[1.75rem]">
                <Image
                  src={ABOUT_IMAGE}
                  alt="Event production with stage lights and a crowd"
                  fill
                  sizes="(max-width: 1024px) 90vw, 40vw"
                  className="object-cover transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.06]"
                />

                <div className="pointer-events-none absolute inset-0 bg-green-primary/25 mix-blend-color" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-bg/55 via-transparent to-brass/10" />
              </div>
              <span className="panel absolute -left-4 top-6 -rotate-6 overflow-hidden rounded-full px-4 py-2 font-label text-xs uppercase tracking-wide text-green-accent">
                Est. {SITE.foundedYear}
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <dl className="panel mt-20 grid grid-cols-2 gap-y-10 overflow-hidden rounded-3xl px-6 py-10 sm:px-10 lg:grid-cols-4 lg:divide-x lg:divide-[var(--hairline)]">
            {STATS.map((s) => (
              <div key={s.label} className="min-w-0 px-2 text-center lg:px-6">
                <dt className="font-display text-[clamp(2.25rem,5vw,3.25rem)] font-extrabold leading-none tracking-tight text-green-accent">
                  <span className="tabular-nums">
                    <CountUp value={s.value} suffix={s.suffix} />
                  </span>
                </dt>
                <dd className="mx-auto mt-3 max-w-[12ch] font-label text-[11px] uppercase leading-tight tracking-eyebrow text-muted-foreground">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
