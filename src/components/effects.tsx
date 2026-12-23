"use client";

import { type ReactNode, useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** Deterministic pseudo-random numbers, so server and client render the same particles. */
function seeded(i: number) {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/** Small glowing dots that rise and fade, like the original hero. */
export function Particles({ count = 24, className }: { count?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {Array.from({ length: count }, (_, i) => {
        const size = seeded(i) * 4 + 2;
        return (
          <span
            key={i}
            className="absolute animate-rise rounded-full"
            style={{
              left: `${seeded(i + 100) * 100}%`,
              top: `${seeded(i + 200) * 100}%`,
              width: size,
              height: size,
              background: `hsl(${seeded(i + 300) * 60 + 200} 70% 70%)`,
              boxShadow: `0 0 ${size * 3}px hsl(${seeded(i + 300) * 60 + 200} 80% 65%)`,
              ["--rise-duration" as string]: `${seeded(i + 400) * 3 + 2}s`,
              animationDelay: `${seeded(i + 500) * 2}s`,
            }}
          />
        );
      })}
    </div>
  );
}

/** Large blurred, floating orbs in the colors of the original 3D loader. */
export function GlowOrbs({ className }: { className?: string }) {
  // The light workspace has no floating light; kept so existing pages still render.
  void className;
  return null;
}

/** Fades and slides content in when it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
  x = 0,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  x?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: x ? 0 : 40, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Springy entrance for hero elements. */
export function PopIn({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 260, damping: 20 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** The Syrvane mark: an "S" drawn in one stroke, like a signature, on the brand violet. */
export function BrandMark({ size = 32, className }: { size?: number; className?: string }) {
  const gid = `vq-mark-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden viewBox="0 0 64 64" width={size} height={size} className={cn("shrink-0", className)}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset=".5" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#db2777" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${gid})`} />
      <path d="M44.5 20.5C42 17.2 37.6 15.5 32.6 15.5C25.4 15.5 20.5 19.2 20.5 24.6C20.5 36.6 44.5 31.6 44.5 41.8C44.5 47.2 39.4 50.5 32.2 50.5C26.6 50.5 21.9 48.4 19.5 44.8" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
    </svg>
  );
}
