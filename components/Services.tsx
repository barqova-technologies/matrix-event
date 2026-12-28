"use client";

import { SERVICES } from "@/lib/constants";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function Services() {
  return (
    <section
      id="services"
      className="relative border-y border-[var(--border)] bg-[var(--surface)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-10">
        <SectionHeading
          index="02"
          label="What We Do"
          title="Two Verticals. One Standard."
          lead="Everything below is delivered in-house or by vendors we have worked with before. No subcontracting the relationship."
        />

        <div className="mt-16 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {SERVICES.map((svc, i) => (
            <Reveal key={svc.title} delay={i * 0.1}>
              <article className="panel group h-full overflow-hidden rounded-3xl p-7 transition-all duration-500 ease-out-expo hover:-translate-y-1.5 hover:border-green-accent/40 hover:shadow-lift sm:p-9">

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="eyebrow">{svc.tag}</span>
                    <h3 className="mt-3 font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold leading-tight">
                      {svc.title}
                    </h3>
                  </div>
                  <span
                    aria-hidden
                    className="shrink-0 font-display text-5xl font-extrabold leading-none text-brass/15 transition-colors duration-500 group-hover:text-brass/30"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <p className="mt-5 leading-relaxed text-muted-foreground">{svc.summary}</p>

                <div
                  className="my-7 h-px w-full bg-[var(--hairline)]"
                  aria-hidden
                />

                <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {svc.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-snug text-[var(--text)]"
                    >
                      <span
                        aria-hidden
                        className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-green-accent"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
