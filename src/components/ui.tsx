import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BrandMark } from "./effects";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-[length:200%_auto] bg-left text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_30px_-10px_rgb(124_58_237/0.7)] hover:bg-right",
  secondary: "bg-white/[0.06] text-white ring-1 ring-inset ring-white/15 backdrop-blur hover:bg-white/[0.12] hover:ring-white/25",
  ghost: "text-white/75 hover:bg-white/10 hover:text-white",
  danger: "bg-red-500/10 text-red-300 ring-1 ring-red-400/30 hover:bg-red-500/20",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1e1038] disabled:cursor-not-allowed disabled:opacity-50";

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

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mn-glass rounded-2xl shadow-xl shadow-black/20", className)}>{children}</div>;
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-purple-400 focus:ring-4 focus:ring-purple-500/20",
        className,
      )}
      {...props}
    />
  );
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-white/80">
      {children}
    </label>
  );
}

const badgeColors = {
  gray: "bg-white/10 text-white/75 ring-1 ring-white/15",
  green: "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30",
  yellow: "bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30",
  red: "bg-red-400/15 text-red-300 ring-1 ring-red-400/30",
  blue: "bg-blue-400/15 text-blue-200 ring-1 ring-blue-400/30",
};

export function Badge({ color = "gray", children }: { color?: keyof typeof badgeColors; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", badgeColors[color])}>{children}</span>;
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Voquish" className={cn("flex items-center gap-2.5 rounded-lg font-display text-[1.35rem] font-bold tracking-[-0.045em] text-white", className)}>
      <BrandMark size={30} />
      <span>voquish</span>
    </Link>
  );
}

/** Live, scaled-down preview of a page. */
export function PagePreview({ src, className, aspect = "aspect-[4/3]", title = "Προεπισκόπηση" }: { src: string; className?: string; aspect?: string; title?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-white/5", aspect, className)}>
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
