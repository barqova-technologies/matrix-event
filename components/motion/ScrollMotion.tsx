"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

const EASE_SPRING = { stiffness: 120, damping: 28, mass: 0.4 } as const;

function useSmooth(value: MotionValue<number>, enabled: boolean) {
  const spring = useSpring(value, EASE_SPRING);
  return enabled ? spring : value;
}

export function Parallax({
  speed = 0.3,
  className = "",
  children,
}: {
  speed?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSmooth(scrollYProgress, !reduced);
  const y = useTransform(smooth, [0, 1], [`${speed * 50}%`, `${speed * -50}%`]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduced ? undefined : { y, willChange: "transform" }}>
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollScale({
  from = 0.92,
  to = 1,
  fade = true,
  className = "",
  children,
}: {
  from?: number;
  to?: number;
  fade?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "center 0.6"],
  });
  const smooth = useSmooth(scrollYProgress, !reduced);

  const scale = useTransform(smooth, [0, 1], [from, to]);
  const opacity = useTransform(smooth, [0, 1], [fade ? 0.55 : 1, 1]);

  return (
    <motion.div
      ref={ref}
      style={reduced ? undefined : { scale, opacity, willChange: "transform, opacity" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PinnedScene({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSmooth(scrollYProgress, !reduced);

  const y = useTransform(smooth, [0, 0.35, 0.68, 1], ["14%", "0%", "0%", "-12%"]);
  const scale = useTransform(smooth, [0, 0.35, 0.68, 1], [0.96, 1, 1, 0.97]);
  const opacity = useTransform(smooth, [0, 0.2, 0.8, 1], [0.4, 1, 1, 0.35]);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, scale, opacity, willChange: "transform, opacity" }}>
        {children}
      </motion.div>
    </div>
  );
}

export function Drift({
  speed = 0.18,
  className = "",
  children,
}: {
  speed?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSmooth(scrollYProgress, !reduced);
  const y = useTransform(smooth, [0, 1], [`${speed * 100}%`, `${speed * -100}%`]);
  const scale = useTransform(smooth, [0, 0.5, 1], [1, 1.12, 1]);

  return (
    <div ref={ref} className={className} aria-hidden>
      <motion.div
        style={reduced ? undefined : { y, scale, willChange: "transform" }}
        className="size-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
