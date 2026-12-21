"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/*
 * Light 3D for the marketing pages, made with CSS 3D transforms (no WebGL library):
 * a glass "S" that follows the pointer, and slow glass shapes behind the sections that drift a little on scroll.
 * Everything pauses off screen and stays still for people who turn motion off.
 */

const S_PATH =
  "M44.5 20.5C42 17.2 37.6 15.5 32.6 15.5C25.4 15.5 20.5 19.2 20.5 24.6C20.5 36.6 44.5 31.6 44.5 41.8C44.5 47.2 39.4 50.5 32.2 50.5C26.6 50.5 21.9 48.4 19.5 44.8";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- One scroll loop for every parallax shape on the page ---------- */

type Entry = { el: HTMLElement; depth: number; visible: boolean };
const entries = new Set<Entry>();
let ticking = false;
let observer: IntersectionObserver | null = null;

function frame() {
  ticking = false;
  const mid = window.innerHeight / 2;
  for (const e of entries) {
    if (!e.visible) continue;
    const r = e.el.parentElement!.getBoundingClientRect();
    const offset = (r.top + r.height / 2 - mid) * e.depth;
    e.el.style.setProperty("--py", `${offset.toFixed(1)}px`);
  }
}
const onScroll = () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(frame);
  }
};

function register(el: HTMLElement, depth: number) {
  const entry: Entry = { el, depth, visible: false };
  observer ??= new IntersectionObserver(
    (list) => {
      for (const it of list) {
        const found = [...entries].find((x) => x.el === it.target);
        if (found) found.visible = it.isIntersecting;
        (it.target as HTMLElement).dataset.paused = it.isIntersecting ? "false" : "true";
      }
      onScroll();
    },
    { rootMargin: "120px" },
  );
  if (!entries.size) window.addEventListener("scroll", onScroll, { passive: true });
  entries.add(entry);
  observer.observe(el);
  return () => {
    entries.delete(entry);
    observer?.unobserve(el);
    if (!entries.size) window.removeEventListener("scroll", onScroll);
  };
}

/* ---------- Shapes ---------- */

type Kind = "orb" | "ring" | "cube" | "pill";
type Shape = { kind: Kind; className: string; size: number; depth?: number; hue?: "blue" | "violet" | "pink"; delay?: number; mobile?: boolean };

const HUES = {
  blue: ["#93c5fd", "#3b82f6", "#1e3a8a"],
  violet: ["#c4b5fd", "#8b5cf6", "#3b0764"],
  pink: ["#f9a8d4", "#ec4899", "#831843"],
} as const;

function ShapeView({ s, light }: { s: Shape; light?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || reduced()) return;
    return register(ref.current, s.depth ?? 0.12);
  }, [s.depth]);
  const [hi, mid, low] = HUES[s.hue ?? "violet"];
  const style = { width: s.size, height: s.size, animationDelay: `${s.delay ?? 0}s`, "--hi": hi, "--mid": mid, "--low": low } as React.CSSProperties;
  return (
    <div ref={ref} className={cn("mn3d-shape absolute", !s.mobile && "hidden sm:block", light && "mn3d-light", s.className)} style={style}>
      <div className="mn3d-in h-full w-full" style={{ animationDelay: `${(s.delay ?? 0) * 0.15 + 0.2}s` }}>
        {s.kind === "orb" ? <div className="mn3d-orb" /> : null}
        {s.kind === "pill" ? <div className="mn3d-pill" /> : null}
        {s.kind === "ring" ? (
          <div className="mn3d-ring-wrap">
            <div className="mn3d-ring" />
          </div>
        ) : null}
        {s.kind === "cube" ? (
          <div className="mn3d-cube-wrap">
            <div className="mn3d-cube">
              {["front", "back", "right", "left", "top", "bottom"].map((f) => (
                <span key={f} className={`mn3d-face mn3d-${f}`} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const SETS: Record<string, Shape[]> = {
  hero: [
    { kind: "orb", className: "left-[6%] top-[360px]", size: 86, depth: 0.18, hue: "blue" },
    { kind: "ring", className: "right-[7%] top-[300px]", size: 150, depth: 0.1, hue: "violet", delay: 1 },
    { kind: "cube", className: "left-[13%] top-[640px]", size: 60, depth: 0.22, hue: "pink", delay: 2 },
    { kind: "pill", className: "right-[14%] top-[660px]", size: 66, depth: 0.16, hue: "blue", delay: 3 },
    // Phones: two small shapes in the corners, away from the text.
    { kind: "orb", className: "right-[6%] top-[100px] sm:hidden", size: 34, depth: 0.12, hue: "pink", mobile: true },
    { kind: "ring", className: "-left-6 top-[150px] sm:hidden", size: 64, depth: 0.08, hue: "violet", delay: 1, mobile: true },
  ],
  a: [
    { kind: "ring", className: "-left-10 top-10", size: 130, depth: 0.12, hue: "pink" },
    { kind: "orb", className: "right-[6%] bottom-10", size: 62, depth: 0.2, hue: "violet", delay: 2 },
  ],
  b: [
    { kind: "cube", className: "right-[5%] top-14", size: 58, depth: 0.15, hue: "violet" },
    { kind: "orb", className: "left-[4%] bottom-16", size: 44, depth: 0.25, hue: "pink", delay: 1.5 },
  ],
  light: [
    { kind: "ring", className: "right-[4%] top-10", size: 120, depth: 0.1, hue: "violet" },
    { kind: "orb", className: "left-[3%] bottom-12", size: 54, depth: 0.18, hue: "blue", delay: 1 },
  ],
  cta: [
    { kind: "orb", className: "left-[10%] top-[18%]", size: 74, depth: 0.15, hue: "pink" },
    { kind: "cube", className: "right-[12%] top-[22%]", size: 60, depth: 0.2, hue: "blue", delay: 1 },
    { kind: "ring", className: "right-[22%] bottom-[6%]", size: 110, depth: 0.08, hue: "violet", delay: 2 },
  ],
};

/** Decorative 3D shapes behind a section. The section needs `relative isolate`. */
export function Shapes3D({ set, light }: { set: keyof typeof SETS; light?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {SETS[set].map((s, i) => (
        <ShapeView key={i} s={s} light={light} />
      ))}
    </div>
  );
}

/* ---------- The glass S ---------- */

/** The Syrvane mark as a thick glass tile: floats, and turns toward the pointer on computers. */
export function Logo3D({ size = 120, className }: { size?: number; className?: string }) {
  const tilt = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = tilt.current;
    if (!el || reduced() || !window.matchMedia("(pointer: fine)").matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--rx", `${y.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${x.toFixed(2)}deg`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      tx = Math.max(-1, Math.min(1, dx * 2)) * 28;
      ty = Math.max(-1, Math.min(1, -dy * 2)) * 22;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  const layers = 14;
  return (
    <div aria-hidden className={cn("mn3d-logo mn3d-in", className)} style={{ width: size, height: size }}>
      <div className="mn3d-logo-float h-full w-full">
        <div ref={tilt} className="mn3d-logo-tilt h-full w-full">
          {/* Extrusion: stacked slices give the tile its thickness. */}
          {Array.from({ length: layers }, (_, i) => (
            <div key={i} className="mn3d-logo-slice" style={{ transform: `translateZ(${-i * 2.2}px)`, filter: `brightness(${0.55 + (layers - i) * 0.02})` }} />
          ))}
          <div className="mn3d-logo-face">
            <svg viewBox="0 0 64 64" className="h-full w-full">
              <path d={S_PATH} fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
            </svg>
            <span className="mn3d-logo-gloss" />
          </div>
        </div>
      </div>
      <div className="mn3d-logo-shadow" />
    </div>
  );
}
