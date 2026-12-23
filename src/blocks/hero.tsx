import type { ComponentConfig } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { imageField, linkField, text, textarea } from "./fields";
import { ArrowRight, Button, Container, Img, meta, siteHref } from "./ui";

export type HeroProps = {
  variant: "image" | "split" | "centered";
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryLink: string;
  secondaryLabel: string;
  secondaryLink: string;
  image: string;
  imageAlt?: string;
  height: "normal" | "tall" | "full";
  overlay: number;
};

export const Hero: ComponentConfig<HeroProps> = {
  label: "Hero (κεντρική ενότητα)",
  fields: {
    variant: {
      type: "select",
      label: "Στυλ",
      options: [
        { label: "Εικόνα στο φόντο", value: "image" },
        { label: "Κείμενο + εικόνα δίπλα", value: "split" },
        { label: "Μόνο κείμενο", value: "centered" },
      ],
    },
    eyebrow: text("Μικρός τίτλος", true),
    title: textarea("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    primaryLabel: text("Κουμπί 1 - κείμενο"),
    primaryLink: linkField("Κουμπί 1 - σύνδεσμος"),
    secondaryLabel: text("Κουμπί 2 - κείμενο"),
    secondaryLink: linkField("Κουμπί 2 - σύνδεσμος"),
    image: imageField(),
    imageAlt: text("Περιγραφή εικόνας (για όσους δεν βλέπουν και για το Google)"),
    height: {
      type: "select",
      label: "Ύψος",
      options: [
        { label: "Κανονικό", value: "normal" },
        { label: "Ψηλό", value: "tall" },
        { label: "Όλη η οθόνη", value: "full" },
      ],
    },
    overlay: { type: "number", label: "Σκοτείνιασμα εικόνας (0-90)", min: 0, max: 90, step: 5 },
  },
  // "Text only" shows no picture, so its picture fields are hidden; the darkening only applies to a background picture.
  resolveFields: (data, { fields }) => {
    const out = { ...fields } as Record<string, unknown>;
    if (data.props.variant === "centered") {
      delete out.image;
      delete out.imageAlt;
    }
    if (data.props.variant !== "image") delete out.overlay;
    return out as typeof fields;
  },
  defaultProps: {
    variant: "image",
    eyebrow: "Καλώς ήρθατε",
    title: "Ένας τίτλος που κάνει την πρώτη εντύπωση",
    subtitle: "Μια σύντομη περιγραφή για το τι κάνετε και γιατί να σας επιλέξουν.",
    primaryLabel: "Ξεκινήστε",
    primaryLink: "/contact",
    secondaryLabel: "",
    secondaryLink: "",
    image: "",
    height: "tall",
    overlay: 45,
  },
  render: ({ variant, eyebrow, title, subtitle, primaryLabel, primaryLink, secondaryLabel, secondaryLink, image, imageAlt, height, overlay, puck }) => {
    const m = meta(puck);
    const minH = { normal: "min-h-[480px]", tall: "min-h-[640px]", full: "min-h-screen" }[height] ?? "min-h-[640px]";
    const buttons = (light: boolean) =>
      primaryLabel || secondaryLabel ? (
        <div className={cn("mt-9 flex flex-wrap gap-3", variant !== "split" && variant !== "image" && "justify-center")}>
          {primaryLabel ? (
            <Button href={siteHref(m, primaryLink)}>
              {primaryLabel} <ArrowRight className="h-4 w-4" />
            </Button>
          ) : null}
          {secondaryLabel ? (
            <Button href={siteHref(m, secondaryLink)} variant={light ? "light" : "secondary"}>
              {secondaryLabel}
            </Button>
          ) : null}
        </div>
      ) : null;

    if (variant === "split") {
      return (
        <section className="bg-bg text-ink">
          <Container className={cn("grid items-center gap-12 py-16 md:py-24", image || meta(puck).editing ? "md:grid-cols-2" : "max-w-3xl", height === "full" && "min-h-[calc(100vh-72px)]")}>
            <div>
              {eyebrow ? <p className="bf-eyebrow mb-4 text-sm font-semibold uppercase tracking-[0.18em]">{eyebrow}</p> : null}
              <h1 className="font-heading text-4xl font-bold leading-[1.08] tracking-tight md:text-6xl">{title}</h1>
              {subtitle ? <p className="bf-muted mt-6 max-w-xl text-lg leading-relaxed">{subtitle}</p> : null}
              {buttons(false)}
            </div>
            <Img src={image} alt={imageAlt ?? ""} hideEmpty={!meta(puck).editing} className="aspect-[4/5] w-full rounded-site md:aspect-[4/5]" />
          </Container>
        </section>
      );
    }

    if (variant === "centered") {
      return (
        <section className="bf-hero-centered relative overflow-hidden bg-bg text-ink">
          <Container narrow className={cn("flex flex-col items-center justify-center py-24 text-center", minH)}>
            {eyebrow ? (
              <p className="bf-chip mb-6 rounded-full px-4 py-1.5 text-sm font-semibold">{eyebrow}</p>
            ) : null}
            <h1 className="font-heading text-4xl font-bold leading-[1.08] tracking-tight md:text-6xl">{title}</h1>
            {subtitle ? <p className="bf-muted mx-auto mt-6 max-w-2xl text-lg leading-relaxed">{subtitle}</p> : null}
            {buttons(false)}
          </Container>
        </section>
      );
    }

    return (
      <section className={cn("relative isolate flex items-center overflow-hidden bg-[#111] text-white", minH)}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="bf-img absolute inset-0 -z-20 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 -z-20 bg-brand" />
        )}
        <div className="absolute inset-0 -z-10 bg-black" style={{ opacity: (overlay ?? 45) / 100 }} />
        <Container className="py-24">
          <div className="max-w-2xl">
            {eyebrow ? <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{eyebrow}</p> : null}
            <h1 className="font-heading text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">{title}</h1>
            {subtitle ? <p className="mt-6 text-lg leading-relaxed text-white/85">{subtitle}</p> : null}
            {buttons(true)}
          </div>
        </Container>
      </section>
    );
  },
};
