"use client";

import { CLIENTS } from "@/lib/constants";
import SectionHeading from "./SectionHeading";

function Logo({ name, file }: { name: string; file: string }) {
  return (
    <div className="panel mx-2.5 flex h-[86px] w-[208px] shrink-0 items-center justify-center overflow-hidden rounded-2xl px-6 grayscale-[0.45] transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:border-green-accent/40 hover:grayscale-0 hover:shadow-glow dark:opacity-75 dark:grayscale dark:hover:opacity-100 dark:hover:grayscale-0">

      <img
        src={`/clients/${file}.svg`}
        alt={name}
        loading="lazy"
        width={208}
        height={44}
        className="max-h-9 w-auto dark:brightness-150"
      />
    </div>
  );
}

function Row({
  items,
  reverse = false,
}: {
  items: typeof CLIENTS;
  reverse?: boolean;
}) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee-pause overflow-hidden py-2">
      <div
        className={`marquee-track flex ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
      >
        {doubled.map((c, i) => (
          <Logo key={`${c.file}-${i}`} name={c.name} file={c.file} />
        ))}
      </div>
    </div>
  );
}

export default function Clients() {
  const mid = Math.ceil(CLIENTS.length / 2);

  return (
    <section id="clients" className="grain relative py-24 sm:py-32">
      <div className="mx-auto mb-16 max-w-container px-4 sm:px-6 lg:px-10">
        <SectionHeading
          index="05"
          label="Our Clients"
          title="Brands That Trust Us"
          lead="Banks, retail, media and festivals — repeat work from teams who have seen us run a floor."
        />
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[var(--bg)] to-transparent sm:w-36" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[var(--bg)] to-transparent sm:w-36" />
        <div className="space-y-4">
          <Row items={CLIENTS.slice(0, mid)} />
          <Row items={CLIENTS.slice(mid)} reverse />
        </div>
      </div>

      <p className="rule mx-auto mt-14 max-w-container px-4 text-sm italic text-muted-foreground sm:px-6">
        <span className="px-2">
          …among many other prestigious clients and events
        </span>
      </p>
    </section>
  );
}
