"use client";

import { motion } from "framer-motion";
import { PROCESS } from "@/lib/constants";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { Drift } from "@/components/motion/ScrollMotion";

export default function Process() {
  return (
    <section id="process" className="grain relative py-24 sm:py-32">
      <Drift speed={0.2} className="pointer-events-none absolute inset-x-0 top-1/3 h-72">
        <div className="size-full bg-brass/[0.04] blur-[120px]" />
      </Drift>

      <div className="relative mx-auto max-w-container px-4 sm:px-6 lg:px-10">
        <SectionHeading
          index="03"
          label="How We Work"
          title="From Brief to Teardown."
          lead="Five stages, one point of contact. You always know who to call and what happens next."
        />

        <ol className="relative mt-20 grid gap-10 lg:grid-cols-5 lg:gap-6">

          <motion.span
            aria-hidden
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-5 hidden h-px origin-left bg-gradient-to-r from-green-accent/50 via-brass/40 to-transparent lg:block"
          />
          <motion.span
            aria-hidden
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-6 left-5 top-5 w-px origin-top bg-gradient-to-b from-green-accent/50 via-brass/40 to-transparent lg:hidden"
          />

          {PROCESS.map((p, i) => (
            <li key={p.step} className="group relative">
              <Reveal delay={i * 0.08} y={20}>
                <div className="flex gap-5 lg:block">

                  <span className="relative z-[2] grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--border)] bg-[var(--bg)] font-label text-xs font-semibold text-green-accent transition-all duration-500 ease-out-expo group-hover:border-green-accent group-hover:bg-green-accent group-hover:text-white">
                    {p.step}
                  </span>

                  <div className="lg:mt-6 lg:pr-4">
                    <h3 className="font-display text-lg font-bold leading-snug text-[var(--text)]">
                      {p.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {p.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
