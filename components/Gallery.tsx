"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ScrollScale } from "@/components/motion/ScrollMotion";
import { GALLERY } from "@/lib/constants";
import SectionHeading from "./SectionHeading";

export default function Gallery() {
  return (
    <section
      id="work"
      className="relative border-y border-[var(--border)] bg-[var(--surface)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-10">
        <SectionHeading
          index="04"
          label="Selected Work"
          title="Moments We've Made."
        />

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY.map((g, i) => (
            <ScrollScale
              key={g.caption}
              from={0.9}
              to={1}
              className={i % 2 === 0 ? "lg:col-span-2" : ""}
            >
            <motion.figure
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.7,
                delay: (i % 3) * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`group h-full relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] shadow-panel transition-all duration-500 ease-out-expo hover:-translate-y-1.5 hover:border-green-accent/40 hover:shadow-lift`}
            >
              <div className="relative aspect-[16/11] overflow-hidden">
                <Image
                  src={g.src}
                  alt={g.caption}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 45vw"
                  className="object-cover transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.07]"
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-bg/85 via-dark-bg/10 to-transparent opacity-85 transition-opacity duration-500 group-hover:opacity-100" />
              </div>

              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <div>
                  <span className="font-label text-[10px] uppercase tracking-eyebrow text-brass-soft">
                    {g.kind}
                  </span>
                  <p className="mt-1.5 font-display text-lg font-bold leading-tight text-white">
                    {g.caption}
                  </p>
                </div>
                <span
                  aria-hidden
                  className="grid h-9 w-9 shrink-0 translate-y-2 place-items-center rounded-full border border-white/25 bg-white/10 text-white opacity-0 backdrop-blur-md transition-all duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M7 17 17 7M7 7h10v10" />
                  </svg>
                </span>
              </figcaption>
            </motion.figure>
            </ScrollScale>
          ))}
        </div>

        <p className="rule mt-14 text-sm italic text-muted-foreground">
          <span className="whitespace-nowrap px-2">
            A glimpse of 100+ events delivered across India
          </span>
        </p>
      </div>
    </section>
  );
}
