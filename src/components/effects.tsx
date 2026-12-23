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
/** The Syrvane mark: three stacked layers (website, bookings, shop) that read as an S.
 *  `tone` "dark" (default) is for dark backgrounds, "light" for light ones. */
export function BrandMark({ size = 32, className, tone = "dark" }: { size?: number; className?: string; tone?: "dark" | "light" }) {
  const [a, b, c] = tone === "light" ? ["#2563eb", "#7c3aed", "#db2777"] : ["#3b82f6", "#8b5cf6", "#ec4899"];
  return (
    <svg aria-hidden viewBox="10 14 100 92" width={size} height={size} className={cn("shrink-0", className)}>
      <rect x="16" y="20" width="68" height="22" rx="11" fill={a} />
      <rect x="36" y="49" width="68" height="22" rx="11" fill={b} />
      <rect x="16" y="78" width="68" height="22" rx="11" fill={c} />
    </svg>
  );
}
