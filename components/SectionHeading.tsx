"use client";

import type { ReactNode } from "react";
import Reveal from "./Reveal";

export default function SectionHeading({
  index,
  label,
  title,
  lead,
  align = "center",
  className = "",
}: {
  index: string;
  label: string;
  title: ReactNode;

  lead?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  const centered = align === "center";

  return (
    <div
      className={`relative ${centered ? "text-center" : "text-left"} ${className}`}
    >

      <span
        aria-hidden
        className={`pointer-events-none absolute -top-14 select-none font-display text-[7rem] font-extrabold leading-none text-[var(--text)] opacity-[0.04] sm:-top-20 sm:text-[10rem] ${
          centered ? "left-1/2 -translate-x-1/2" : "-left-1"
        }`}
      >
        {index}
      </span>

      <Reveal>
        <p
          className={`flex items-center gap-3 ${
            centered ? "justify-center" : "justify-start"
          }`}
        >
          {centered && (
            <span className="h-px w-8 bg-brass/40" aria-hidden />
          )}
          <span className="eyebrow">{label}</span>
          <span className="h-px w-8 bg-brass/40" aria-hidden />
        </p>
      </Reveal>

      <Reveal delay={0.05}>
        <h2 className="relative mt-5 font-display text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-[1.05] tracking-tight">
          {title}
        </h2>
      </Reveal>

      {lead && (
        <Reveal delay={0.1}>
          <p
            className={`mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg ${
              centered ? "mx-auto max-w-2xl" : "max-w-xl"
            }`}
          >
            {lead}
          </p>
        </Reveal>
      )}
    </div>
  );
}
