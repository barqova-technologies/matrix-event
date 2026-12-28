"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ECOSYSTEM_LINK, EVENTS_LINK, NAV_LINKS, SITE } from "@/lib/constants";

export default function MobileNav({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-[82%] max-w-sm flex-col border-l border-border bg-[var(--surface)] p-6 lg:hidden"
      >
        <SheetHeader className="p-0">
          <SheetTitle className="eyebrow text-left">Menu</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-1">
          {NAV_LINKS.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              onClick={close}
              className="flex items-baseline gap-3 border-b border-[var(--hairline)] py-3 font-display text-2xl font-bold text-[var(--text)] transition-colors hover:text-green-accent"
            >
              <span className="font-label text-[11px] text-brass">
                {String(i + 1).padStart(2, "0")}
              </span>
              {link.label}
            </a>
          ))}

          <Link
            href={EVENTS_LINK.href}
            onClick={close}
            className="flex items-baseline gap-3 py-3 font-display text-2xl font-bold text-green-accent transition-colors hover:text-green-light"
          >
            <span className="font-label text-[11px] text-green-accent">↗</span>
            {EVENTS_LINK.label}
          </Link>

          <Link
            href={ECOSYSTEM_LINK.href}
            onClick={close}
            className="flex items-baseline gap-3 py-3 font-display text-2xl font-bold text-brass transition-colors hover:text-green-accent dark:text-brass-soft"
          >
            <span className="font-label text-[11px] text-brass">↗</span>
            {ECOSYSTEM_LINK.label}
          </Link>
        </div>

        <Button asChild variant="brand" size="pill-block" className="mt-auto">
          <a href={SITE.bookingHref} onClick={close}>
            <span className="sheen" aria-hidden />
            Book a Meeting
          </a>
        </Button>
      </SheetContent>
    </Sheet>
  );
}
