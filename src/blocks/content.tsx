import type { ComponentConfig } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { alignField, anchorField, backgroundField, columnsField, imageField, linkField, text, textarea } from "./fields";
import {
  ArrowRight, Background, Button, Check, Container, Icon, ICON_OPTIONS, Img, Section, SectionHeading,
  meta, siteHref,
} from "./ui";
import { siteText } from "@/site/strings";

const gridCols: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-2 lg:grid-cols-3",
  4: "md:grid-cols-2 lg:grid-cols-4",
};

/* ------------------------------------------------------------------ */

export type TextImageProps = {
  eyebrow: string;
  title: string;
  text: string;
  bullets: { text: string }[];
  image: string;
  imageAlt?: string;
  imagePosition: "left" | "right";
  buttonLabel: string;
  buttonLink: string;
  background: Background;
  anchor: string;
};

export const TextImage: ComponentConfig<TextImageProps> = {
  label: "Κείμενο + εικόνα",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: textarea("Τίτλος", true),
    text: textarea("Κείμενο", true),
    bullets: {
      type: "array",
      label: "Σημεία (προαιρετικά)",
      arrayFields: { text: { type: "text", label: "Κείμενο" } },
      getItemSummary: (item) => item.text || "Σημείο",
      defaultItemProps: { text: "Νέο σημείο" },
    },
    image: imageField(),
    imageAlt: text("Περιγραφή εικόνας (για όσους δεν βλέπουν και για το Google)"),
    imagePosition: {
      type: "radio",
      label: "Θέση εικόνας",
      options: [
        { label: "Δεξιά", value: "right" },
        { label: "Αριστερά", value: "left" },
      ],
    },
    buttonLabel: text("Κουμπί - κείμενο"),
    buttonLink: linkField("Κουμπί - σύνδεσμος"),
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "Η ιστορία μας",
    title: "Λίγα λόγια για εμάς",
    text: "Περιγράψτε ποιοι είστε, πώς ξεκινήσατε και τι σας κάνει διαφορετικούς.",
    bullets: [],
    image: "",
    imagePosition: "right",
    buttonLabel: "",
    buttonLink: "",
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, text: body, bullets, image, imageAlt, imagePosition, buttonLabel, buttonLink, background, anchor, puck }) => {
    // No picture on the live site: the text takes the whole width instead of leaving an empty half.
    const textOnly = !image && !meta(puck).editing;
    return (
    <Section id={anchor} background={background}>
      <Container className={cn("grid items-center gap-12 md:gap-16", textOnly ? "max-w-3xl" : "md:grid-cols-2")}>
        <div className={cn(imagePosition === "left" && !textOnly && "md:order-2")}>
          {eyebrow ? <p className="bf-eyebrow mb-3 text-sm font-semibold uppercase tracking-[0.18em]">{eyebrow}</p> : null}
          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl">{title}</h2>
          <p className="bf-muted mt-5 whitespace-pre-line text-lg leading-relaxed">{body}</p>
          {bullets?.length ? (
            <ul className="mt-6 space-y-3">
              {bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="bf-icon-badge mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{b.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {buttonLabel ? (
            <div className="mt-8">
              <Button href={siteHref(meta(puck), buttonLink)}>
                {buttonLabel} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          ) : null}
        </div>
        <Img src={image} alt={imageAlt ?? ""} hideEmpty={!meta(puck).editing} className="aspect-[4/3] w-full rounded-site" />
      </Container>
    </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type FeaturesProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  columns: number;
  style: "plain" | "cards";
  align: "left" | "center";
  items: { icon: string; title: string; text: string }[];
  background: Background;
  anchor: string;
};

export const Features: ComponentConfig<FeaturesProps> = {
  label: "Πλεονεκτήματα / Υπηρεσίες με εικονίδια",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    align: alignField,
    columns: columnsField([2, 3, 4]),
    style: {
      type: "radio",
      label: "Εμφάνιση",
      options: [
        { label: "Κάρτες", value: "cards" },
        { label: "Απλό", value: "plain" },
      ],
    },
    items: {
      type: "array",
      label: "Στοιχεία",
      arrayFields: {
        icon: { type: "select", label: "Εικονίδιο", options: ICON_OPTIONS },
        title: { type: "text", label: "Τίτλος" },
        text: { type: "textarea", label: "Κείμενο" },
      },
      getItemSummary: (item) => item.title || "Στοιχείο",
      defaultItemProps: { icon: "star", title: "Νέο στοιχείο", text: "Σύντομη περιγραφή." },
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Γιατί να μας επιλέξετε",
    subtitle: "",
    align: "center",
    columns: 3,
    style: "cards",
    items: [
      { icon: "award", title: "Ποιότητα", text: "Δουλεύουμε με προσοχή σε κάθε λεπτομέρεια." },
      { icon: "clock", title: "Συνέπεια", text: "Τηρούμε πάντα τα χρονοδιαγράμματα." },
      { icon: "smile", title: "Εξυπηρέτηση", text: "Είμαστε δίπλα σας πριν και μετά." },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, subtitle, align, columns, style, items, background, anchor }) => (
    <Section id={anchor} background={background}>
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} align={align} />
        <div className={cn("grid gap-6", gridCols[columns] ?? gridCols[3])}>
          {items?.map((item, i) => (
            <div key={i} className={cn(style === "cards" ? "bf-card rounded-site p-7" : "py-2", align === "center" && style === "plain" && "text-center")}>
              <div className={cn("bf-icon-badge mb-5 flex h-12 w-12 items-center justify-center rounded-site", align === "center" && style === "plain" && "mx-auto")}>
                <Icon name={item.icon} className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
              <p className="bf-muted mt-2 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  ),
};

/* ------------------------------------------------------------------ */

export type CardsProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  columns: number;
  items: { image: string; title: string; text: string; price: string; linkLabel: string; link: string }[];
  background: Background;
  anchor: string;
};

export const Cards: ComponentConfig<CardsProps> = {
  label: "Κάρτες με εικόνα (υπηρεσίες, έργα, προϊόντα)",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    columns: columnsField([2, 3, 4]),
    items: {
      type: "array",
      label: "Κάρτες",
      arrayFields: {
        image: imageField(),
        title: { type: "text", label: "Τίτλος" },
        text: { type: "textarea", label: "Κείμενο" },
        price: { type: "text", label: "Τιμή / ετικέτα (προαιρετικά)" },
        linkLabel: { type: "text", label: "Σύνδεσμος - κείμενο" },
        link: linkField(),
      },
      getItemSummary: (item) => item.title || "Κάρτα",
      defaultItemProps: { image: "", title: "Νέα κάρτα", text: "Περιγραφή", price: "", linkLabel: "", link: "" },
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Οι υπηρεσίες μας",
    subtitle: "",
    columns: 3,
    items: [
      { image: "", title: "Υπηρεσία 1", text: "Περιγραφή της υπηρεσίας.", price: "", linkLabel: "", link: "" },
      { image: "", title: "Υπηρεσία 2", text: "Περιγραφή της υπηρεσίας.", price: "", linkLabel: "", link: "" },
      { image: "", title: "Υπηρεσία 3", text: "Περιγραφή της υπηρεσίας.", price: "", linkLabel: "", link: "" },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, subtitle, columns, items, background, anchor, puck }) => {
    const m = meta(puck);
    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <div className={cn("grid gap-6", gridCols[columns] ?? gridCols[3])}>
            {items?.map((item, i) => (
              <article key={i} className="bf-card group flex flex-col overflow-hidden rounded-site">
                <Img src={item.image} alt="" hideEmpty={!meta(puck).editing} className="aspect-[4/3] w-full" />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
                    {item.price ? <span className="bf-price shrink-0 font-semibold">{item.price}</span> : null}
                  </div>
                  <p className="bf-muted mt-2 flex-1 leading-relaxed">{item.text}</p>
                  {item.linkLabel ? (
                    <a href={siteHref(m, item.link)} className="bf-link mt-4 inline-flex items-center gap-1.5 font-semibold">
                      {item.linkLabel} <ArrowRight className="h-4 w-4" />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </Container>
      </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type StatsProps = {
  items: { value: string; label: string }[];
  background: Background;
};

export const Stats: ComponentConfig<StatsProps> = {
  label: "Αριθμοί / στατιστικά",
  fields: {
    items: {
      type: "array",
      label: "Αριθμοί",
      arrayFields: { value: { type: "text", label: "Αριθμός" }, label: { type: "text", label: "Περιγραφή" } },
      getItemSummary: (item) => `${item.value} ${item.label}`,
      defaultItemProps: { value: "100+", label: "Περιγραφή" },
      max: 6,
    },
    background: backgroundField,
  },
  defaultProps: {
    items: [
      { value: "15+", label: "Χρόνια εμπειρίας" },
      { value: "2.000+", label: "Ικανοποιημένοι πελάτες" },
      { value: "4.9★", label: "Μέση βαθμολογία" },
    ],
    background: "brand",
  },
  render: ({ items, background }) => (
    <Section background={background} tight>
      <Container>
        <div className={cn("grid gap-8 text-center", items?.length >= 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-1 sm:grid-cols-3")}>
          {items?.map((item, i) => (
            <div key={i}>
              <div className="font-heading text-4xl font-bold tracking-tight md:text-5xl">{item.value}</div>
              <div className="mt-2 text-sm font-medium uppercase tracking-wider">{item.label}</div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  ),
};

/* ------------------------------------------------------------------ */

export type TextBlockProps = {
  title: string;
  text: string;
  align: "left" | "center";
  background: Background;
  anchor: string;
};

export const TextBlock: ComponentConfig<TextBlockProps> = {
  label: "Κείμενο",
  fields: {
    title: text("Τίτλος", true),
    text: textarea("Κείμενο", true),
    align: alignField,
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    title: "Τίτλος ενότητας",
    text: "Γράψτε εδώ το κείμενό σας. Μπορείτε να αλλάξετε γραμμή με Enter.",
    align: "left",
    background: "default",
    anchor: "",
  },
  render: ({ title, text: body, align, background, anchor }) => (
    <Section id={anchor} background={background}>
      <Container narrow className={cn(align === "center" && "text-center")}>
        {title ? <h2 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">{title}</h2> : null}
        <div className="bf-muted mt-5 whitespace-pre-line text-lg leading-relaxed">{body}</div>
      </Container>
    </Section>
  ),
};

/* ------------------------------------------------------------------ */

export type SpacerProps = { size: "small" | "medium" | "large"; line: "yes" | "no" };

export const Spacer: ComponentConfig<SpacerProps> = {
  label: "Κενό / διαχωριστικό",
  fields: {
    size: {
      type: "radio",
      label: "Μέγεθος",
      options: [
        { label: "Μικρό", value: "small" },
        { label: "Μεσαίο", value: "medium" },
        { label: "Μεγάλο", value: "large" },
      ],
    },
    line: {
      type: "radio",
      label: "Γραμμή",
      options: [
        { label: "Ναι", value: "yes" },
        { label: "Όχι", value: "no" },
      ],
    },
  },
  defaultProps: { size: "medium", line: "no" },
  render: ({ size, line }) => (
    <div className={cn("bg-bg", { small: "py-4", medium: "py-10", large: "py-20" }[size])}>
      {line === "yes" ? (
        <Container>
          <hr className="border-line" />
        </Container>
      ) : null}
    </div>
  ),
};

/* ------------------------------------------------------------------ */

export type VideoProps = { title: string; url: string; background: Background; anchor: string };

function embedUrl(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export const Video: ComponentConfig<VideoProps> = {
  label: "Βίντεο (YouTube / Vimeo)",
  fields: {
    title: text("Τίτλος", true),
    url: { type: "text", label: "Σύνδεσμος βίντεο", placeholder: "https://www.youtube.com/watch?v=..." },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: { title: "", url: "", background: "default", anchor: "" },
  render: ({ title, url, background, anchor, puck }) => {
    const src = url ? embedUrl(url) : null;
    const lang = meta(puck).lang;
    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading title={title} />
          <div className="bf-card mx-auto aspect-video max-w-4xl overflow-hidden rounded-site">
            {src ? (
              <iframe
                src={src}
                title={typeof title === "string" && title ? title : siteText(lang, "video")}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            ) : (
              <div className="bf-muted flex h-full items-center justify-center text-sm">{siteText(lang, "videoHint")}</div>
            )}
          </div>
        </Container>
      </Section>
    );
  },
};
