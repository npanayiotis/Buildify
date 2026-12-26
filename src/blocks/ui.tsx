import { proxyImage } from "@/lib/img-proxy";
import type { ReactNode } from "react";
import {
  Activity, Aperture, ArrowRight, Award, Baby, Bike, Briefcase, Building2, CakeSlice, Calendar,
  Camera, Car, Check, ChefHat, Clock, Coffee, Dumbbell, FileText, Film, Flame, Gavel, Globe,
  Handshake, Heart, HeartPulse, Landmark, Leaf, Lightbulb, Mail, MapPin, Microscope, Music,
  Palette, PenTool, Phone, Pill, Pizza, Rocket, Salad, Scale, Shield, ShieldCheck, Smile,
  Sparkles, Star, Stethoscope, Syringe, Target, Timer, TrendingUp, Truck, Users, UtensilsCrossed,
  Wifi, Wine, Zap, Scissors, BedDouble, House, Hammer, Wrench, ShoppingBag, GraduationCap, BookOpen,
  KeyRound, Waves, Sun, Gift, Package, HardHat, Ruler, Paintbrush, Sofa, Bath, Plane, Croissant, Flower2,
  Gem, CreditCard, RotateCcw, Trees, Mountain, Calculator, Languages, Laptop, type SvgIcon,
} from "./icons";
import type { PuckContext } from "@puckeditor/core";
import type { SiteMetadata } from "@/lib/types";
import { cn } from "@/lib/utils";

export const ICONS: Record<string, SvgIcon> = {
  check: Check, star: Star, heart: Heart, sparkles: Sparkles, award: Award, shield: ShieldCheck,
  shieldPlain: Shield, zap: Zap, rocket: Rocket, target: Target, lightbulb: Lightbulb, globe: Globe,
  trending: TrendingUp, briefcase: Briefcase, building: Building2, handshake: Handshake,
  users: Users, smile: Smile, clock: Clock, calendar: Calendar, timer: Timer, phone: Phone,
  mail: Mail, pin: MapPin, truck: Truck, car: Car, wifi: Wifi, leaf: Leaf, flame: Flame,
  utensils: UtensilsCrossed, chef: ChefHat, coffee: Coffee, wine: Wine, pizza: Pizza,
  salad: Salad, cake: CakeSlice, dumbbell: Dumbbell, activity: Activity, bike: Bike,
  stethoscope: Stethoscope, heartPulse: HeartPulse, pill: Pill, syringe: Syringe,
  microscope: Microscope, baby: Baby, scale: Scale, gavel: Gavel, landmark: Landmark,
  file: FileText, camera: Camera, aperture: Aperture, film: Film, pen: PenTool, palette: Palette,
  music: Music, scissors: Scissors, bed: BedDouble, house: House, hammer: Hammer, wrench: Wrench,
  bag: ShoppingBag, graduation: GraduationCap, book: BookOpen, key: KeyRound, waves: Waves, sun: Sun,
  gift: Gift, package: Package, hardhat: HardHat, ruler: Ruler, paintbrush: Paintbrush, sofa: Sofa,
  bath: Bath, plane: Plane, croissant: Croissant, flower: Flower2, gem: Gem, card: CreditCard,
  returns: RotateCcw, trees: Trees, mountain: Mountain, calculator: Calculator, languages: Languages, laptop: Laptop,
};

export const ICON_OPTIONS = Object.keys(ICONS).map((k) => ({ label: k, value: k }));

export function Icon({ name, className }: { name?: string; className?: string }) {
  const Cmp = (name && ICONS[name]) || Sparkles;
  return <Cmp className={className} aria-hidden />;
}

export function meta(puck?: PuckContext): SiteMetadata {
  const m = (puck?.metadata ?? {}) as Partial<SiteMetadata>;
  return {
    basePath: m.basePath ?? "",
    pages: m.pages ?? [],
    legal: m.legal,
    currentPath: m.currentPath ?? "/",
    siteId: m.siteId,
    formEndpoint: m.formEndpoint,
    editing: puck?.isEditing ?? m.editing,
    heroOverlay: m.heroOverlay,
    lang: m.lang ?? "el",
    features: m.features,
    apiBase: m.apiBase,
    alternates: m.alternates,
    posts: m.posts,
    products: m.products,
    shop: m.shop,
    bookingEnabled: m.bookingEnabled,
    blogPath: m.blogPath,
    reviewUrl: m.reviewUrl,
  };
}

/** Turns "/menu" into a link that works both in previews and on the live site. */
export function siteHref(m: SiteMetadata, link?: string) {
  if (!link) return "#";
  // Inside the editor canvas links must not navigate away from the page being edited.
  if (m.editing && !link.startsWith("#")) return "#";
  if (!link.startsWith("/") || link.startsWith("//")) return link;
  if (!m.basePath) return link;
  return link === "/" ? m.basePath : `${m.basePath}${link}`;
}

export type Background = "default" | "surface" | "soft" | "brand" | "gradient" | "dark" | "custom";

export const BACKGROUND_OPTIONS = [
  { label: "Κανονικό", value: "default" },
  { label: "Απαλό", value: "surface" },
  { label: "Απαλό χρώμα brand", value: "soft" },
  { label: "Χρώμα brand", value: "brand" },
  { label: "Διαβάθμιση", value: "gradient" },
  { label: "Σκούρο", value: "dark" },
  { label: "Δικό μου χρώμα", value: "custom" },
];

const bgClass: Record<Background, string> = {
  default: "bg-bg text-ink",
  surface: "bg-surface text-ink",
  soft: "bf-bg-soft text-ink",
  brand: "bg-brand text-brand-fg bf-on-color bf-on-brand",
  gradient: "bf-bg-gradient bf-on-color bf-on-brand",
  dark: "bg-[#0c0c0e] text-white bf-on-color",
  // The colour itself comes from SectionStyle (--bf-sec-bg); text picks black or white there.
  custom: "bg-bg text-ink",
};

export function Section({
  id,
  background = "default",
  className,
  children,
  tight,
}: {
  id?: string;
  background?: Background;
  className?: string;
  children: ReactNode;
  tight?: boolean;
}) {
  return (
    <section
      id={id || undefined}
      className={cn(bgClass[background] ?? bgClass.default, tight ? "py-12 md:py-16" : "py-16 md:py-24", className)}
    >
      {children}
    </section>
  );
}

export function Container({ children, className, narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={cn("mx-auto w-full px-5 md:px-8", narrow ? "max-w-3xl" : "max-w-6xl", className)}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
}) {
  if (!eyebrow && !title && !subtitle) return null;
  return (
    <div className={cn("mb-12 max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow ? <p className="bf-eyebrow mb-3 text-sm font-semibold uppercase tracking-[0.18em]">{eyebrow}</p> : null}
      {title ? <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl">{title}</h2> : null}
      {subtitle ? <p className="bf-muted mt-4 text-lg leading-relaxed">{subtitle}</p> : null}
    </div>
  );
}

export function Button({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "light";
  className?: string;
}) {
  const styles = {
    primary: "bf-btn-primary",
    secondary: "bf-btn-secondary",
    light: "bg-white text-zinc-900 hover:bg-white/90",
  }[variant];
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-site px-6 py-3 text-[15px] font-semibold transition",
        styles,
        className,
      )}
    >
      {children}
    </a>
  );
}

/**
 * A picture. With no picture chosen: in the editor a soft placeholder shows where it goes; on the live site
 * (hideEmpty) nothing is drawn, so a removed photo leaves no grey box behind.
 */
export function Img({ src, alt, className, hideEmpty }: { src?: string; alt?: string; className?: string; hideEmpty?: boolean }) {
  if (!src && hideEmpty) return null;
  if (!src) {
    return (
      <div className={cn("bf-img-placeholder flex items-center justify-center", className)}>
        <Camera className="h-8 w-8 opacity-40" aria-hidden />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={proxyImage(src)} alt={alt ?? ""} loading="lazy" className={cn("bf-img object-cover", className)} />;
}

export { ArrowRight, Calendar, Check, Clock, Mail, MapPin, Phone };
