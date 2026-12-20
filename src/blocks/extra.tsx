import type { ComponentConfig, RichText as RichTextValue } from "@puckeditor/core";
import { filterXSS } from "xss";
import { cn } from "@/lib/utils";
import { alignField, anchorField, backgroundField, columnsField, imageField, linkField, text, textarea } from "./fields";
import { Background, Container, Img, Section, SectionHeading, meta, siteHref } from "./ui";

/* ------------------------------------------------------------------ */

export type RichTextProps = { content: RichTextValue; width: "narrow" | "wide"; background: Background; anchor: string };

const SAFE_HTML = {
  whiteList: {
    p: ["style"], br: [], strong: [], b: [], em: [], i: [], u: [], s: [], h1: ["style"], h2: ["style"], h3: ["style"], h4: ["style"],
    ul: [], ol: [], li: [], blockquote: [], a: ["href", "target", "rel"], code: [], pre: [], hr: [], span: ["style"],
  },
  css: { whiteList: { "text-align": true } },
};

export const RichText: ComponentConfig<RichTextProps> = {
  label: "Μορφοποιημένο κείμενο",
  fields: {
    content: { type: "richtext", label: "Κείμενο", contentEditable: true },
    width: {
      type: "radio",
      label: "Πλάτος",
      options: [
        { label: "Στενό", value: "narrow" },
        { label: "Φαρδύ", value: "wide" },
      ],
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    content:
      "<h2>Τίτλος</h2><p>Γράψτε εδώ με <strong>έντονα</strong>, <em>πλάγια</em>, λίστες και συνδέσμους.</p><ul><li>Πρώτο σημείο</li><li>Δεύτερο σημείο</li></ul>",
    width: "narrow",
    background: "default",
    anchor: "",
  },
  render: ({ content, width, background, anchor }) => (
    <Section id={anchor} background={background}>
      <Container narrow={width === "narrow"}>
        {typeof content === "string" ? (
          <div className="bf-prose" dangerouslySetInnerHTML={{ __html: filterXSS(content, SAFE_HTML) }} />
        ) : (
          <div className="bf-prose">{content}</div>
        )}
      </Container>
    </Section>
  ),
};

/* ------------------------------------------------------------------ */

export type ImageBlockProps = {
  image: string;
  alt: string;
  caption: string;
  link: string;
  size: "medium" | "large" | "full";
  rounded: "yes" | "no";
  background: Background;
  anchor: string;
};

export const ImageBlock: ComponentConfig<ImageBlockProps> = {
  label: "Εικόνα",
  fields: {
    image: imageField(),
    alt: { type: "text", label: "Περιγραφή εικόνας (για Google και τυφλούς)" },
    caption: text("Λεζάντα", true),
    link: linkField("Σύνδεσμος (προαιρετικά)"),
    size: {
      type: "radio",
      label: "Μέγεθος",
      options: [
        { label: "Μεσαίο", value: "medium" },
        { label: "Μεγάλο", value: "large" },
        { label: "Όλο το πλάτος", value: "full" },
      ],
    },
    rounded: {
      type: "radio",
      label: "Στρογγυλεμένες γωνίες",
      options: [
        { label: "Ναι", value: "yes" },
        { label: "Όχι", value: "no" },
      ],
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: { image: "", alt: "", caption: "", link: "", size: "large", rounded: "yes", background: "default", anchor: "" },
  render: ({ image, alt, caption, link, size, rounded, background, anchor, puck }) => {
    const img = (
      <Img
        src={image}
        alt={alt}
        className={cn("w-full", size === "full" ? "max-h-[80vh]" : "", !image && "aspect-[16/9]", rounded === "yes" && size !== "full" && "rounded-site")}
      />
    );
    const body = (
      <figure>
        {link ? <a href={siteHref(meta(puck), link)}>{img}</a> : img}
        {caption ? <figcaption className="bf-muted mt-3 text-center text-sm">{caption}</figcaption> : null}
      </figure>
    );
    if (size === "full") return <section id={anchor || undefined}>{body}</section>;
    return (
      <Section id={anchor} background={background} tight>
        <Container narrow={size === "medium"}>{body}</Container>
      </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type LogosProps = {
  title: string;
  logos: { image: string; name: string; link: string }[];
  grayscale: "yes" | "no";
  background: Background;
};

export const Logos: ComponentConfig<LogosProps> = {
  label: "Λογότυπα συνεργατών / πελατών",
  fields: {
    title: text("Τίτλος", true),
    logos: {
      type: "array",
      label: "Λογότυπα",
      arrayFields: { image: imageField("Λογότυπο"), name: { type: "text", label: "Όνομα" }, link: linkField() },
      getItemSummary: (item) => item.name || "Λογότυπο",
      defaultItemProps: { image: "", name: "Συνεργάτης", link: "" },
      max: 16,
    },
    grayscale: {
      type: "radio",
      label: "Ασπρόμαυρα",
      options: [
        { label: "Ναι", value: "yes" },
        { label: "Όχι", value: "no" },
      ],
    },
    background: backgroundField,
  },
  defaultProps: {
    title: "Μας εμπιστεύονται",
    logos: [
      { image: "", name: "Συνεργάτης 1", link: "" },
      { image: "", name: "Συνεργάτης 2", link: "" },
      { image: "", name: "Συνεργάτης 3", link: "" },
      { image: "", name: "Συνεργάτης 4", link: "" },
    ],
    grayscale: "yes",
    background: "default",
  },
  render: ({ title, logos, grayscale, background }) => (
    <Section background={background} tight>
      <Container>
        {title ? <p className="bf-muted mb-8 text-center text-sm font-semibold uppercase tracking-[0.18em]">{title}</p> : null}
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
          {logos?.map((l, i) => {
            const inner = l.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={l.image}
                alt={l.name}
                loading="lazy"
                className={cn("h-10 w-auto max-w-[150px] object-contain transition md:h-12", grayscale === "yes" && "opacity-60 grayscale hover:opacity-100 hover:grayscale-0")}
              />
            ) : (
              <span className="font-heading text-lg font-bold opacity-50">{l.name}</span>
            );
            return l.link ? (
              <a key={i} href={l.link} target="_blank" rel="noopener noreferrer">
                {inner}
              </a>
            ) : (
              <span key={i}>{inner}</span>
            );
          })}
        </div>
      </Container>
    </Section>
  ),
};

/* ------------------------------------------------------------------ */

export type StepsProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  align: "left" | "center";
  columns: number;
  steps: { title: string; text: string }[];
  background: Background;
  anchor: string;
};

export const Steps: ComponentConfig<StepsProps> = {
  label: "Βήματα / διαδικασία",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    align: alignField,
    columns: columnsField([2, 3, 4]),
    steps: {
      type: "array",
      label: "Βήματα",
      arrayFields: { title: { type: "text", label: "Τίτλος" }, text: { type: "textarea", label: "Κείμενο" } },
      getItemSummary: (item, i) => `${(i ?? 0) + 1}. ${item.title || ""}`,
      defaultItemProps: { title: "Νέο βήμα", text: "Περιγραφή" },
      max: 8,
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Πώς δουλεύουμε",
    subtitle: "",
    align: "center",
    columns: 3,
    steps: [
      { title: "Επικοινωνία", text: "Μας λέτε τι χρειάζεστε." },
      { title: "Πρόταση", text: "Σας στέλνουμε σαφή πρόταση και κόστος." },
      { title: "Υλοποίηση", text: "Το κάνουμε πραγματικότητα, στην ώρα του." },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, subtitle, align, columns, steps, background, anchor }) => {
    const cols = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }[columns] ?? "md:grid-cols-3";
    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} align={align} />
          <ol className={cn("grid gap-8", cols)}>
            {steps?.map((s, i) => (
              <li key={i} className={cn("relative", align === "center" && "text-center")}>
                <div
                  className={cn(
                    "bf-btn-primary mb-5 flex h-12 w-12 items-center justify-center rounded-full font-heading text-lg font-bold",
                    align === "center" && "mx-auto",
                  )}
                >
                  {i + 1}
                </div>
                <h3 className="font-heading text-lg font-semibold">{s.title}</h3>
                <p className="bf-muted mt-2 leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
    );
  },
};
