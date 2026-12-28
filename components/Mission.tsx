"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Drift, PinnedScene } from "@/components/motion/ScrollMotion";
import { MISSION } from "@/lib/constants";

export default function Mission() {
  const words = MISSION.split(" ");

  return (
    <section className="grain relative overflow-hidden bg-dark-bg py-28 text-[#E9EEE8] sm:py-36">

      <Drift speed={0.22} className="pointer-events-none absolute inset-0 grid place-items-center opacity-[0.055]">
        <Image
          src="/logo-mark.png"
          alt=""
          aria-hidden
          width={620}
          height={620}
          sizes="90vw"
          className="h-[90%] w-auto"
        />
      </Drift>
      <Drift speed={-0.18} className="pointer-events-none absolute left-1/2 top-1/2 size-[480px] -translate-x-1/2 -translate-y-1/2">
        <div className="size-full rounded-full bg-green-accent/[0.08] blur-[150px]" />
      </Drift>
      <Drift speed={0.26} className="pointer-events-none absolute right-1/4 top-1/4 size-[260px]">
        <div className="size-full rounded-full bg-brass/[0.06] blur-[120px]" />
      </Drift>

      <PinnedScene className="relative z-[2] mx-auto max-w-5xl px-4 text-center sm:px-6">
        <p className="eyebrow">Our Mission</p>

        <p className="mt-8 font-display text-[clamp(1.6rem,4.2vw,3rem)] font-bold leading-[1.25]">
          {words.map((w, i) => (
            <motion.span
              key={`${w}-${i}`}
              initial={{ opacity: 0.14 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-15%" }}
              transition={{ duration: 0.4, delay: i * 0.035 }}
              className="inline-block"
            >
              {w}&nbsp;
            </motion.span>
          ))}
        </p>

        <div
          className="mx-auto mt-12 h-px w-24 bg-gradient-to-r from-transparent via-brass/50 to-transparent"
          aria-hidden
        />
      </PinnedScene>
    </section>
  );
}
