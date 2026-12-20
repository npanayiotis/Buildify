"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useT } from "./i18n";

/** Deterministic pseudo-random numbers, so server and client render the same particles. */
function seeded(i: number) {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/** Small glowing dots that rise and fade, like the original Monderna hero. */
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
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      <div className="absolute -left-24 top-10 h-96 w-96 animate-float rounded-full bg-mn-blue/30 blur-3xl" />
      <div className="absolute -right-20 top-40 h-[28rem] w-[28rem] animate-float-slow rounded-full bg-mn-purple/30 blur-3xl [animation-delay:-3s]" />
      <div className="absolute bottom-0 left-1/3 h-72 w-72 animate-float rounded-full bg-mn-cyan/20 blur-3xl [animation-delay:-5s]" />
      <div className="absolute bottom-20 right-1/4 h-56 w-56 animate-float-slow rounded-full bg-mn-emerald/15 blur-3xl [animation-delay:-7s]" />
    </div>
  );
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

/** The Monderna mark: two counter-rotating rings, from the original loader. */
export function RingsMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
      <span className="absolute inset-0 animate-spin-slow rounded-full border-[3px] border-white/90 border-r-transparent" />
      <span className="absolute inset-[22%] animate-spin-reverse rounded-full border-[3px] border-mn-blue border-l-transparent" />
      <span className="h-[18%] w-[18%] rounded-full bg-gradient-to-br from-mn-blue via-mn-purple to-mn-pink" />
    </span>
  );
}

/** Short animated intro, shown once per browser session on the landing page. */
export function IntroSplash() {
  const t = useT();
  const [show, setShow] = useState(false);

  useEffect(() => {
    let seen = true;
    try {
      seen = sessionStorage.getItem("mn-intro") === "1";
      sessionStorage.setItem("mn-intro", "1");
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const raf = requestAnimationFrame(() => setShow(true));
    const t = setTimeout(() => setShow(false), 2200);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, []);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key="intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.6 }}
          onClick={() => setShow(false)}
          className="mn-bg fixed inset-0 z-[100] flex flex-col items-center justify-center"
        >
          <GlowOrbs />
          <Particles count={30} />
          <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 18 }}>
            <RingsMark size={120} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="mn-gradient-text mt-8 font-display text-5xl font-extrabold tracking-tight md:text-7xl"
          >
            Monderna
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-3 text-white/70"
          >
            {t("Η ιστοσελίδα σας, ζωντανή σε λίγα λεπτά")}
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
