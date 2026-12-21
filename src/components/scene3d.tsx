"use client";

import { useEffect, useId, useRef } from "react";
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

type Kind = "orb" | "ring" | "cube" | "pill" | "pen" | "palette" | "cursor" | "spark" | "puzzle" | "puzzlecube";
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
        {s.kind in GLYPHS ? <Glyph kind={s.kind as keyof typeof GLYPHS} /> : null}
        {s.kind === "puzzlecube" ? <PuzzleCube size={s.size} /> : null}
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

/* Creative symbols, drawn as glossy 3D-looking badges that wobble in space. */
const GLYPHS = {
  pen: "M15 49l3-11 22-22a4 4 0 016 0l2 2a4 4 0 010 6L26 46l-11 3zM36 20l8 8",
  palette:
    "M32 12C20 12 11 20.5 11 31c0 9.5 7.6 17 17 17 2.6 0 3.8-1.7 3.8-3.6 0-2.6-2.1-3.3-2.1-5.6 0-2 1.6-3.4 3.6-3.4H38c8.3 0 15-5.7 15-13.4C53 18.6 43.6 12 32 12z",
  cursor: "M18 12l28 15-12 3.5L28 44z",
  spark: "M32 10c1.8 9.8 5.2 13.2 15 15-9.8 1.8-13.2 5.2-15 15-1.8-9.8-5.2-13.2-15-15 9.8-1.8 13.2-5.2 15-15zM48 38c.8 4 2.2 5.4 6 6-3.8.6-5.2 2-6 6-.8-4-2.2-5.4-6-6 3.8-.6 5.2-2 6-6z",
  puzzle:
    "M14 22h10a5 5 0 1110 0h10v10a5 5 0 110 10v10H34a5 5 0 10-10 0H14V42a5 5 0 100-10z",
} as const;

function Glyph({ kind }: { kind: keyof typeof GLYPHS }) {
  const id = `g-${useId().replace(/:/g, "")}`;
  return (
    <div className="mn3d-glyph">
      <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: "var(--hi)" }} />
            <stop offset=".55" style={{ stopColor: "var(--mid)" }} />
            <stop offset="1" style={{ stopColor: "var(--low)" }} />
          </linearGradient>
        </defs>
        {/* Back copy, offset, gives the badge its depth. */}
        <path d={GLYPHS[kind]} transform="translate(2.5 3)" style={{ fill: kind === "pen" ? "none" : "var(--low)", stroke: "var(--low)" }} opacity=".85" strokeWidth={kind === "pen" ? 6 : 0} strokeLinejoin="round" strokeLinecap="round" />
        <path d={GLYPHS[kind]} fill={kind === "pen" ? "none" : `url(#${id})`} stroke={kind === "pen" ? `url(#${id})` : "rgb(255 255 255 / .55)"} strokeWidth={kind === "pen" ? 6 : 1} strokeLinejoin="round" strokeLinecap="round" />
        {kind === "palette" ? (
          <g>
            <circle cx="22" cy="29" r="3.4" fill="#fde68a" />
            <circle cx="29" cy="21" r="3.4" fill="#93c5fd" />
            <circle cx="39" cy="21" r="3.4" fill="#f9a8d4" />
            <circle cx="45" cy="29" r="3.4" fill="#a7f3d0" />
          </g>
        ) : null}
      </svg>
    </div>
  );
}

/* A 3×3 puzzle cube in the brand colours. The top layer twists now and then; the whole cube turns slowly. */
const FACE_COLORS = { front: "#7c3aed", back: "#2563eb", right: "#db2777", left: "#0ea5e9", top: "#f5f3ff", bottom: "#6366f1" } as const;
type Face = keyof typeof FACE_COLORS;
const FACE_TF: Record<Face, string> = {
  front: "translateZ(calc(var(--c) / 2))",
  back: "rotateY(180deg) translateZ(calc(var(--c) / 2))",
  right: "rotateY(90deg) translateZ(calc(var(--c) / 2))",
  left: "rotateY(-90deg) translateZ(calc(var(--c) / 2))",
  top: "rotateX(90deg) translateZ(calc(var(--c) / 2))",
  bottom: "rotateX(-90deg) translateZ(calc(var(--c) / 2))",
};

function Cubie({ x, y, z }: { x: number; y: number; z: number }) {
  const outer: Record<Face, boolean> = { front: z === 1, back: z === -1, right: x === 1, left: x === -1, top: y === -1, bottom: y === 1 };
  return (
    <div className="mn3d-cubie" style={{ transform: `translate3d(calc(${x} * var(--c)), calc(${y} * var(--c)), calc(${z} * var(--c)))` }}>
      {(Object.keys(FACE_TF) as Face[]).map((f) => (
        <span key={f} className="mn3d-cubie-face" style={{ transform: FACE_TF[f] }}>
          {outer[f] ? <i style={{ background: FACE_COLORS[f] }} /> : null}
        </span>
      ))}
    </div>
  );
}

export function PuzzleCube({ size = 150 }: { size?: number }) {
  const cells: { x: number; y: number; z: number }[] = [];
  for (const y of [-1, 0, 1]) for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) cells.push({ x, y, z });
  return (
    <div className="mn3d-pcube" style={{ "--c": `calc(min(${size}px, 30vw) / 3)` } as React.CSSProperties}>
      <div className="mn3d-pcube-spin">
        <div className="mn3d-pcube-top">
          {cells.filter((c) => c.y === -1).map((c) => <Cubie key={`${c.x}${c.y}${c.z}`} {...c} />)}
        </div>
        <div className="mn3d-pcube-mid">
          {cells.filter((c) => c.y === 0).map((c) => <Cubie key={`${c.x}${c.y}${c.z}`} {...c} />)}
        </div>
        {cells.filter((c) => c.y === 1).map((c) => <Cubie key={`${c.x}${c.y}${c.z}`} {...c} />)}
      </div>
    </div>
  );
}

const SETS: Record<string, Shape[]> = {
  hero: [
    { kind: "cursor", className: "left-[8%] top-[330px]", size: 84, depth: 0.18, hue: "blue" },
    { kind: "palette", className: "right-[7%] top-[290px]", size: 104, depth: 0.12, hue: "violet", delay: 1 },
    { kind: "pen", className: "left-[13%] top-[600px]", size: 78, depth: 0.22, hue: "pink", delay: 2 },
    { kind: "spark", className: "right-[14%] top-[620px]", size: 72, depth: 0.16, hue: "blue", delay: 3 },
    // Phones: two small symbols in the corners, away from the text.
    { kind: "spark", className: "right-[5%] top-[96px] sm:hidden", size: 40, depth: 0.12, hue: "pink", mobile: true },
    { kind: "cursor", className: "left-[4%] top-[150px] sm:hidden", size: 40, depth: 0.08, hue: "violet", delay: 1, mobile: true },
  ],
  a: [
    { kind: "puzzle", className: "-left-4 top-10", size: 96, depth: 0.12, hue: "pink" },
    { kind: "orb", className: "right-[6%] bottom-10", size: 58, depth: 0.2, hue: "violet", delay: 2 },
  ],
  b: [
    { kind: "cube", className: "right-[6%] top-16", size: 60, depth: 0.15, hue: "violet" },
    { kind: "spark", className: "left-[4%] bottom-16", size: 56, depth: 0.25, hue: "pink", delay: 1.5 },
  ],
  light: [
    { kind: "palette", className: "right-[4%] top-10", size: 88, depth: 0.1, hue: "violet" },
    { kind: "pen", className: "left-[3%] bottom-12", size: 64, depth: 0.18, hue: "blue", delay: 1 },
  ],
  c: [
    { kind: "ring", className: "-left-10 top-12", size: 120, depth: 0.12, hue: "violet" },
    { kind: "puzzle", className: "right-[5%] bottom-14", size: 70, depth: 0.2, hue: "blue", delay: 1 },
  ],
  cta: [
    { kind: "cube", className: "left-[9%] top-[20%]", size: 62, depth: 0.15, hue: "blue" },
    { kind: "cursor", className: "right-[12%] top-[22%]", size: 66, depth: 0.2, hue: "pink", delay: 1 },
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
    <div aria-hidden className={cn("mn3d-logo mn3d-in", className)} style={{ width: `min(${size}px, 34vw)`, height: `min(${size}px, 34vw)` }}>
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


/* ---------- First-visit intro: the page assembles itself, then opens ---------- */

/** Runs before the first paint: hides the intro for returning visitors (no flash) and remembers the first visit. */
const INTRO_SCRIPT = `(function(){try{var d=document.documentElement,q=location.search.indexOf("intro=1")>-1,s=sessionStorage.getItem("mn-intro")==="1";if(matchMedia("(prefers-reduced-motion: reduce)").matches||(s&&!q)){d.classList.add("syr-no-intro")}}catch(e){}})();`;

const PIECES = [
  // [className placing the piece in the mock page, start transform]
  ["mn-piece-nav", "translate3d(-60vw,-30vh,200px) rotateZ(-40deg) rotateX(50deg)"],
  ["mn-piece-logo", "translate3d(-30vw,-55vh,120px) rotateZ(60deg)"],
  ["mn-piece-title", "translate3d(55vw,-20vh,260px) rotateY(-70deg) rotateZ(20deg)"],
  ["mn-piece-line1", "translate3d(-55vw,10vh,160px) rotateZ(35deg)"],
  ["mn-piece-line2", "translate3d(50vw,25vh,140px) rotateZ(-30deg)"],
  ["mn-piece-btn", "translate3d(10vw,60vh,220px) rotateX(-60deg) rotateZ(25deg)"],
  ["mn-piece-img", "translate3d(60vw,50vh,300px) rotateY(60deg) rotateZ(-25deg)"],
  ["mn-piece-card1", "translate3d(-60vw,55vh,180px) rotateX(55deg) rotateZ(-20deg)"],
  ["mn-piece-card2", "translate3d(-5vw,70vh,240px) rotateY(-50deg)"],
  ["mn-piece-card3", "translate3d(45vw,70vh,160px) rotateX(60deg) rotateZ(30deg)"],
] as const;

/**
 * Shown every time the home page is opened or reloaded (not when moving back to it inside the site): pieces of a
 * web page fly in and click together, the Syrvane mark appears and holds, and the screen opens like two doors
 * onto the real page. About 4 s; a click or key skips it; skipped for people who turn motion off.
 */
export function SiteIntro({ tagline }: { tagline: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = window as unknown as { __syrIntro?: boolean };
    if (document.documentElement.classList.contains("syr-no-intro") || w.__syrIntro) {
      el.remove();
      return;
    }
    const finish = () => {
      el.dataset.state = "skip";
      setTimeout(() => el.remove(), 500);
    };
    w.__syrIntro = true;
    const done = setTimeout(() => el.remove(), 4600);
    window.addEventListener("pointerdown", finish, { once: true });
    window.addEventListener("keydown", finish, { once: true });
    return () => {
      clearTimeout(done);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
  }, []);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <div ref={ref} aria-hidden className="mn-intro">
        <div className="mn-intro-door mn-intro-left mn-bg" />
        <div className="mn-intro-door mn-intro-right mn-bg" />
        <div className="mn-intro-stage">
          <div className="mn-intro-page">
            {PIECES.map(([cls, from], i) => (
              <span key={cls} className={`mn-piece ${cls}`} style={{ "--from": from, animationDelay: `${120 + i * 55}ms` } as React.CSSProperties} />
            ))}
          </div>
          <div className="mn-intro-brand">
            <BrandGlyph />
            <span>syrvane</span>
            <small>{tagline}</small>
            <i className="mn-intro-bar" />
          </div>
        </div>
      </div>
    </>
  );
}

function BrandGlyph() {
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden>
      <defs>
        <linearGradient id="intro-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset=".5" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#db2777" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#intro-g)" />
      <path d={S_PATH} fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
    </svg>
  );
}
