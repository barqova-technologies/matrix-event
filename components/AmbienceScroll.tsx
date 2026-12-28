"use client";

import { Drift } from "@/components/motion/ScrollMotion";

export default function AmbienceScroll({
  tone = "house",
  className = "",
}: {
  tone?: "house" | "warm";
  className?: string;
}) {
  const warm = tone === "warm";

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <Drift speed={0.1} className="absolute inset-0">
        <div className="dot-grid size-full" />
      </Drift>

      <div className="spotlight absolute inset-0" />

      <Drift speed={0.28} className="absolute -top-24 -right-32 size-[560px]">
        <div
          className={`size-full animate-aurora rounded-full blur-[150px] ${
            warm ? "bg-brass/[0.12]" : "bg-green-accent/[0.10]"
          }`}
        />
      </Drift>

      <Drift speed={-0.22} className="absolute -bottom-20 -left-40 size-[460px]">
        <div
          className={`size-full animate-float-slow rounded-full blur-[150px] ${
            warm ? "bg-[#7B1E3A]/[0.14]" : "bg-brass/[0.07]"
          }`}
        />
      </Drift>

      <Drift speed={0.16} className="absolute top-1/2 left-1/3 size-[300px]">
        <div
          className={`size-full animate-aurora rounded-full blur-[130px] [animation-delay:3s] ${
            warm ? "bg-[#C8A24A]/[0.07]" : "bg-green-primary/[0.06]"
          }`}
        />
      </Drift>
    </div>
  );
}
