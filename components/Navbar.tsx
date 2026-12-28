"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Menu } from "lucide-react";
import { ECOSYSTEM_LINK, EVENTS_LINK, NAV_LINKS, SITE } from "@/lib/constants";
import { useActiveSection } from "@/lib/useActiveSection";
import ThemeToggle from "./ThemeToggle";

const MobileNav = dynamic(() => import("./MobileNav"));
import dynamic from "next/dynamic";

const SECTION_IDS = NAV_LINKS.map((l) => l.id);

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
            <span className="block font-label text-[8px] uppercase tracking-[0.34em] text-muted-foreground">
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
            href={EVENTS_LINK.href}
            className="hidden rounded-full border border-green-accent/40 bg-green-accent/[0.08] px-4 py-1.5 font-label text-[13px] uppercase tracking-wide text-green-accent transition-colors duration-300 hover:border-green-accent hover:bg-green-accent/15 lg:block"
          >
            {EVENTS_LINK.label}
          </Link>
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
            onClick={() => {
              setEverOpened(true);
              setOpen(true);
            }}
            className="grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-green-accent hover:text-green-accent lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </nav>

      {everOpened && <MobileNav open={open} onOpenChange={setOpen} />}
    </header>
  );
}
