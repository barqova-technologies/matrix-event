"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ECOSYSTEM_LINK, NAV_LINKS, SITE } from "@/lib/constants";
import { useActiveSection } from "@/lib/useActiveSection";
import ThemeToggle from "./ThemeToggle";

const SECTION_IDS = NAV_LINKS.map((l) => l.id);

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out-expo ${
        scrolled
          ? "border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-container items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">

        <Link
          href="/#top"
          className="flex shrink-0 items-center gap-2.5"
          aria-label={SITE.name}
        >
          <Image
            src="/logo-m-green.png"
            alt=""
            aria-hidden
            width={36}
            height={36}
            priority
            className="logo-glow h-9 w-9 object-contain"
          />
          <span className="leading-none">
            <span className="block font-display text-lg font-extrabold tracking-tight text-green-primary dark:text-green-accent">
              MATRIX
            </span>
            <span className="block font-label text-[8px] uppercase tracking-[0.34em] text-muted">
              Events &amp; Marketing
            </span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)]/70 p-1 backdrop-blur-xl lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = active === link.id;
            return (
              <li key={link.href} className="relative">
                <a
                  href={link.href}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative block rounded-full px-3.5 py-1.5 font-label text-[13px] uppercase tracking-wide transition-colors duration-300 ${
                    isActive
                      ? "text-white"
                      : "text-[var(--text)] hover:text-green-accent"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-green-primary to-green-accent shadow-glow"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={ECOSYSTEM_LINK.href}
            className="hidden rounded-full border border-brass/35 px-4 py-1.5 font-label text-[13px] uppercase tracking-wide text-brass transition-colors duration-300 hover:border-brass hover:bg-brass/10 lg:block dark:text-brass-soft"
          >
            {ECOSYSTEM_LINK.label}
          </Link>
          <ThemeToggle />
          <button
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-drawer"
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-green-accent hover:text-green-accent lg:hidden"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              id="mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              className="fixed right-0 top-0 z-50 flex h-full w-[82%] max-w-sm flex-col border-l border-[var(--border)] bg-[var(--surface)] p-6 lg:hidden"
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="eyebrow">Menu</span>
                <button
                  ref={closeRef}
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-[var(--border)] text-[var(--text)] transition-colors hover:border-green-accent hover:text-green-accent"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link, i) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * i + 0.1 }}
                    className="flex items-baseline gap-3 border-b border-[var(--hairline)] py-3 font-display text-2xl font-bold text-[var(--text)] transition-colors hover:text-green-accent"
                  >
                    <span className="font-label text-[11px] text-brass">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {link.label}
                  </motion.a>
                ))}
                <motion.div
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * NAV_LINKS.length + 0.1 }}
                >
                  <Link
                    href={ECOSYSTEM_LINK.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-3 py-3 font-display text-2xl font-bold text-brass transition-colors hover:text-green-accent dark:text-brass-soft"
                  >
                    <span className="font-label text-[11px] text-brass">↗</span>
                    {ECOSYSTEM_LINK.label}
                  </Link>
                </motion.div>
              </div>

              <a
                href={SITE.bookingHref}
                onClick={() => setOpen(false)}
                className="btn btn-primary mt-auto w-full"
              >
                <span className="sheen" aria-hidden />
                Book a Meeting
              </a>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
