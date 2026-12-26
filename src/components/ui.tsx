import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BrandMark } from "./effects";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary: "syr-grad text-snow shadow-[0_1px_0_rgb(255_255_255/0.2)_inset,0_8px_20px_-8px_rgb(124_58_237/0.65)] hover:brightness-110",
  secondary: "bg-snow text-navy ring-1 ring-inset ring-hair hover:bg-paper hover:ring-navy/25",
  ghost: "text-navy/75 hover:bg-navy/[0.06] hover:text-navy",
  danger: "bg-snow text-red-300 ring-1 ring-inset ring-red-300/40 hover:bg-red-300/[0.06]",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-brand focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-50";

export function Button({ variant = "primary", className, ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={cn(base, variants[variant], className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={cn(base, variants[variant], className)} {...props} />;
}

export function Card({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <div id={id} className={cn("mn-glass rounded-2xl", className)}>
      {children}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-hair bg-snow px-3.5 py-2.5 text-sm text-navy outline-none transition placeholder:text-slate-ink/70 focus:border-violet-brand focus:ring-4 focus:ring-violet-brand/15",
        className,
      )}
      {...props}
    />
  );
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-navy">
      {children}
    </label>
  );
}

const badgeColors = {
  gray: "bg-navy/[0.06] text-slate-ink ring-1 ring-inset ring-navy/10",
  green: "bg-sea/10 text-sea ring-1 ring-inset ring-sea/25",
  yellow: "bg-[#f6b521]/15 text-amber-200 ring-1 ring-inset ring-[#d99a0b]/30",
  red: "bg-[#e5484d]/10 text-red-300 ring-1 ring-inset ring-[#e5484d]/25",
  blue: "bg-violet-brand/10 text-violet-deep ring-1 ring-inset ring-violet-brand/20",
};

export function Badge({ color = "gray", children }: { color?: keyof typeof badgeColors; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", badgeColors[color])}>{children}</span>;
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Syrvane" className={cn("flex items-center gap-2.5 rounded-lg font-display text-[1.3rem] font-bold tracking-[-0.04em] text-navy", className)}>
      <BrandMark size={30} />
      <span>syrvane</span>
    </Link>
  );
}

/** Live, scaled-down preview of a page. */
export function PagePreview({ src, className, aspect = "aspect-[4/3]", title = "Προεπισκόπηση" }: { src: string; className?: string; aspect?: string; title?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-paper", aspect, className)}>
      <iframe
        src={src}
        title={title}
        aria-hidden
        loading="lazy"
        tabIndex={-1}
        className="pointer-events-none absolute left-0 top-0 h-[400%] w-[400%] origin-top-left scale-25 border-0"
      />
    </div>
  );
}
