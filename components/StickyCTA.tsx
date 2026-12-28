"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SITE } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export default function StickyCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const past = window.scrollY > window.innerHeight * 0.9;
      const contact = document.getElementById("contact");
      const atContact = contact
        ? contact.getBoundingClientRect().top < window.innerHeight * 0.75
        : false;
      setVisible(past && !atContact);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}

          className="fixed inset-x-0 bottom-0 z-30 px-4 pb-4 sm:bottom-6 sm:left-auto sm:right-6 sm:px-0 sm:pb-0"
        >
          <div className="panel mx-auto flex items-center gap-4 overflow-hidden rounded-2xl px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-full sm:pl-6 sm:pr-2">
            <p className="min-w-0 flex-1 text-sm leading-tight sm:flex-none">
              <span className="block font-label text-[10px] uppercase tracking-eyebrow text-brass">
                Planning something?
              </span>
              <span className="text-[var(--text)]">
                Let&apos;s talk dates.
              </span>
            </p>
            <Button asChild variant="brand" size="pill" className="h-10 shrink-0 px-5">
              <a href={SITE.bookingHref}>
                <span className="sheen" aria-hidden />
                Book
              </a>
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
