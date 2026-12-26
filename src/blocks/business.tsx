import type { ComponentConfig } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { alignField, anchorField, backgroundField, columnsField, imageField, linkField, text, textarea } from "./fields";
import {
  ArrowRight, Background, Button, Check, Clock, Container, Img, Section, SectionHeading, meta, siteHref,
} from "./ui";
import { SITE_DAYS, siteText } from "@/site/strings";
import { parseHoursRows } from "@/lib/hours";

/* ------------------------------------------------------------------ */

type Diet = "" | "vegan" | "vegetarian" | "glutenfree" | "spicy" | "chef";
type MenuItem = { name: string; description: string; price: string; tag: string; diet?: Diet };

/** Dietary marks next to a dish, in the site's language, with a small icon (shown to everyone, read by screen readers). */
const DIET_ICON: Record<Exclude<Diet, "">, string> = { vegan: "🌱", vegetarian: "🥕", glutenfree: "🌾", spicy: "🌶️", chef: "⭐" };
export type MenuProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  layout: "two" | "one";
  categories: { name: string; items: MenuItem[] }[];
  /** A line under the menu, e.g. about allergens (EU rules ask restaurants to inform about them). */
  note?: string;
  background: Background;
  anchor: string;
};

export const Menu: ComponentConfig<MenuProps> = {
  label: "Μενού / τιμοκατάλογος",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    layout: {
      type: "radio",
      label: "Διάταξη",
      options: [
        { label: "2 στήλες", value: "two" },
        { label: "1 στήλη", value: "one" },
      ],
    },
    categories: {
      type: "array",
      label: "Κατηγορίες",
      arrayFields: {
        name: { type: "text", label: "Όνομα κατηγορίας" },
        items: {
          type: "array",
          label: "Πιάτα / προϊόντα",
          arrayFields: {
            name: { type: "text", label: "Όνομα" },
            description: { type: "textarea", label: "Περιγραφή" },
            price: { type: "text", label: "Τιμή" },
            tag: { type: "text", label: "Ετικέτα (π.χ. Νέο)" },
            diet: {
              type: "select",
              label: "Διατροφική ένδειξη",
              options: [
                { label: "Καμία", value: "" },
                { label: "🌱 Vegan", value: "vegan" },
                { label: "🥕 Χορτοφαγικό", value: "vegetarian" },
                { label: "🌾 Χωρίς γλουτένη", value: "glutenfree" },
                { label: "🌶️ Πικάντικο", value: "spicy" },
                { label: "⭐ Σπεσιαλιτέ", value: "chef" },
              ],
            },
          },
          getItemSummary: (item) => `${item.name || "Πιάτο"} ${item.price ? "· " + item.price : ""}`,
          defaultItemProps: { name: "Νέο πιάτο", description: "", price: "€0", tag: "", diet: "" },
        },
      },
      getItemSummary: (item) => item.name || "Κατηγορία",
      defaultItemProps: { name: "Νέα κατηγορία", items: [] },
    },
    note: textarea("Σημείωση κάτω από το μενού (π.χ. αλλεργιογόνα)", true),
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Το μενού μας",
    note: "",
    subtitle: "",
    layout: "two",
    categories: [
      {
        name: "Ορεκτικά",
        items: [
          { name: "Χωριάτικη σαλάτα", description: "Ντομάτα, αγγούρι, φέτα, ελιές", price: "€8", tag: "" },
          { name: "Χαλλούμι σχάρας", description: "Με μέλι και σουσάμι", price: "€7", tag: "" },
        ],
      },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, subtitle, layout, categories, note, background, anchor, puck }) => {
    const lang = meta(puck).lang === "en" ? "en" : "el";
    return (
    <Section id={anchor} background={background}>
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className={cn("grid gap-x-16 gap-y-14", layout === "two" && "md:grid-cols-2")}>
          {categories?.map((cat, ci) => (
            <div key={ci}>
              <h3 className="bf-menu-category mb-6 border-b border-line pb-3 font-heading text-2xl font-semibold">{cat.name}</h3>
              <ul className="space-y-6">
                {cat.items?.map((item, ii) => (
                  <li key={ii}>
                    <div className="flex items-baseline gap-3">
                      <span className="font-semibold">{item.name}</span>
                      {item.tag ? <span className="bf-chip rounded-full px-2 py-0.5 text-xs font-semibold">{item.tag}</span> : null}
                      {item.diet ? (
                        <span className="bf-chip whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold">
                          <span aria-hidden>{DIET_ICON[item.diet]} </span>
                          {siteText(lang, item.diet)}
                        </span>
                      ) : null}
                      <span className="bf-dots mx-1 flex-1 translate-y-[-4px] border-b border-dotted border-line" />
                      <span className="bf-price font-semibold">{item.price}</span>
                    </div>
                    {item.description ? <p className="bf-muted mt-1 text-[15px]">{item.description}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {note ? <p className="bf-muted mt-12 text-center text-sm">{note}</p> : null}
      </Container>
    </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type GalleryProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  columns: number;
  aspect: "square" | "landscape" | "portrait";
  images: { url: string; caption: string }[];
  background: Background;
  anchor: string;
};

export const Gallery: ComponentConfig<GalleryProps> = {
  label: "Γκαλερί φωτογραφιών",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    columns: columnsField([2, 3, 4]),
    aspect: {
      type: "select",
      label: "Σχήμα φωτογραφιών",
      options: [
        { label: "Τετράγωνο", value: "square" },
        { label: "Οριζόντιο", value: "landscape" },
        { label: "Κάθετο", value: "portrait" },
      ],
    },
    images: {
      type: "array",
      label: "Φωτογραφίες",
      arrayFields: { url: imageField("Φωτογραφία"), caption: { type: "text", label: "Λεζάντα" } },
      getItemSummary: (item, i) => item.caption || `Φωτογραφία ${(i ?? 0) + 1}`,
      defaultItemProps: { url: "", caption: "" },
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Γκαλερί",
    subtitle: "",
    columns: 3,
    aspect: "square",
    images: [
      { url: "", caption: "" },
      { url: "", caption: "" },
      { url: "", caption: "" },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, subtitle, columns, aspect, images, background, anchor, puck }) => {
    const ratio = { square: "aspect-square", landscape: "aspect-[4/3]", portrait: "aspect-[3/4]" }[aspect] ?? "aspect-square";
    const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns] ?? "sm:grid-cols-3";
    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <div className={cn("grid grid-cols-1 gap-4", cols)} data-bf-gallery>
            {images?.map((img, i) => (
              <figure key={i} className="group relative cursor-zoom-in overflow-hidden rounded-site">
                <Img src={img.url} alt={img.caption} hideEmpty={!meta(puck).editing} className={cn("w-full transition duration-500 group-hover:scale-105", ratio)} />
                {img.caption ? (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm font-medium text-white">
                    {img.caption}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        </Container>
      </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type TestimonialsProps = {
  eyebrow: string;
  title: string;
  items: { quote: string; name: string; role: string; avatar: string; rating: number }[];
  /** e.g. "4,9 ★ · 120 κριτικές στο Google" — only what the owner writes, never invented. */
  summary?: string;
  /** "Leave us a Google review" button, when the review link is set in the site's settings. */
  reviewButton?: "show" | "hide";
  background: Background;
  anchor: string;
};

export const Testimonials: ComponentConfig<TestimonialsProps> = {
  label: "Κριτικές πελατών",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    items: {
      type: "array",
      label: "Κριτικές",
      arrayFields: {
        quote: { type: "textarea", label: "Κείμενο" },
        name: { type: "text", label: "Όνομα" },
        role: { type: "text", label: "Ιδιότητα" },
        avatar: imageField("Φωτογραφία"),
        rating: { type: "number", label: "Αστέρια (0-5)", min: 0, max: 5 },
      },
      getItemSummary: (item) => item.name || "Κριτική",
      defaultItemProps: { quote: "Εξαιρετική εμπειρία!", name: "Όνομα", role: "", avatar: "", rating: 5 },
    },
    summary: text("Βαθμολογία (π.χ. 4,9 ★ · 120 κριτικές στο Google)", true),
    reviewButton: {
      type: "radio",
      label: "Κουμπί «Αφήστε μας κριτική στο Google» (ο σύνδεσμος μπαίνει στις Ρυθμίσεις)",
      options: [
        { label: "Ναι", value: "show" },
        { label: "Όχι", value: "hide" },
      ],
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Τι λένε οι πελάτες μας",
    items: [
      { quote: "Εξαιρετική εξυπηρέτηση και άψογο αποτέλεσμα.", name: "Μαρία Κ.", role: "", avatar: "", rating: 5 },
      { quote: "Τους προτείνω ανεπιφύλακτα.", name: "Γιώργος Π.", role: "", avatar: "", rating: 5 },
      { quote: "Θα ξαναέρθω σίγουρα!", name: "Ελένη Σ.", role: "", avatar: "", rating: 5 },
    ],
    background: "surface",
    anchor: "",
  },
  render: ({ eyebrow, title, items, summary, reviewButton, background, anchor, puck }) => {
    const m = meta(puck);
    const lang = m.lang === "en" ? "en" : "el";
    const reviewUrl = reviewButton !== "hide" ? m.reviewUrl : undefined;
    return (
    <Section id={anchor} background={background}>
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} />
        {summary ? <p className="-mt-6 mb-10 text-center text-lg font-semibold">{summary}</p> : null}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items?.map((t, i) => (
            <figure key={i} className="bf-card flex flex-col rounded-site p-7">
              {t.rating ? (
                <div className="bf-stars mb-4 text-lg tracking-widest" aria-label={`${t.rating}/5`}>
                  {"★".repeat(Math.max(0, Math.min(5, t.rating)))}
                </div>
              ) : null}
              <blockquote className="flex-1 text-[17px] leading-relaxed">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {t.avatar ? <Img src={t.avatar} alt={t.name} className="h-11 w-11 rounded-full" /> : null}
                <div>
                  <div className="font-semibold">{t.name}</div>
                  {t.role ? <div className="bf-muted text-sm">{t.role}</div> : null}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        {reviewUrl ? (
          <div className="mt-10 text-center">
            <a href={reviewUrl} target="_blank" rel="noopener noreferrer" className="bf-btn-primary inline-flex items-center gap-2 rounded-site px-6 py-3 font-semibold transition">
              <span aria-hidden>★</span> {siteText(lang, "leaveReview")}
            </a>
          </div>
        ) : null}
      </Container>
    </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type TeamProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  columns: number;
  members: { photo: string; name: string; role: string; bio: string }[];
  background: Background;
  anchor: string;
};

export const Team: ComponentConfig<TeamProps> = {
  label: "Ομάδα",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    columns: columnsField([2, 3, 4]),
    members: {
      type: "array",
      label: "Μέλη",
      arrayFields: {
        photo: imageField("Φωτογραφία"),
        name: { type: "text", label: "Όνομα" },
        role: { type: "text", label: "Θέση" },
        bio: { type: "textarea", label: "Σύντομο βιογραφικό" },
      },
      getItemSummary: (item) => item.name || "Μέλος",
      defaultItemProps: { photo: "", name: "Όνομα Επώνυμο", role: "Θέση", bio: "" },
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Η ομάδα μας",
    subtitle: "",
    columns: 3,
    members: [
      { photo: "", name: "Όνομα Επώνυμο", role: "Θέση", bio: "" },
      { photo: "", name: "Όνομα Επώνυμο", role: "Θέση", bio: "" },
      { photo: "", name: "Όνομα Επώνυμο", role: "Θέση", bio: "" },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, subtitle, columns, members, background, anchor, puck }) => {
    const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns] ?? "";
    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <div className={cn("grid gap-8", cols)}>
            {members?.map((m, i) => (
              <div key={i} className="text-center">
                <Img src={m.photo} alt={m.name} hideEmpty={!meta(puck).editing} className="mx-auto aspect-[4/5] w-full rounded-site" />
                <h3 className="mt-5 font-heading text-lg font-semibold">{m.name}</h3>
                <p className="bf-eyebrow text-sm font-medium">{m.role}</p>
                {m.bio ? <p className="bf-muted mt-2 text-[15px] leading-relaxed">{m.bio}</p> : null}
              </div>
            ))}
          </div>
        </Container>
      </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type PricingProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  plans: {
    name: string;
    price: string;
    period: string;
    description: string;
    features: string;
    highlighted: "yes" | "no";
    buttonLabel: string;
    buttonLink: string;
  }[];
  background: Background;
  anchor: string;
};

export const Pricing: ComponentConfig<PricingProps> = {
  label: "Πακέτα / τιμές",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    plans: {
      type: "array",
      label: "Πακέτα",
      arrayFields: {
        name: { type: "text", label: "Όνομα" },
        price: { type: "text", label: "Τιμή" },
        period: { type: "text", label: "Περίοδος (π.χ. / μήνα)" },
        description: { type: "text", label: "Σύντομη περιγραφή" },
        features: { type: "textarea", label: "Τι περιλαμβάνει (ένα ανά γραμμή)" },
        highlighted: {
          type: "radio",
          label: "Προτεινόμενο",
          options: [
            { label: "Ναι", value: "yes" },
            { label: "Όχι", value: "no" },
          ],
        },
        buttonLabel: { type: "text", label: "Κουμπί - κείμενο" },
        buttonLink: linkField("Κουμπί - σύνδεσμος"),
      },
      getItemSummary: (item) => `${item.name} · ${item.price}`,
      defaultItemProps: {
        name: "Πακέτο",
        price: "€0",
        period: "/ μήνα",
        description: "",
        features: "Παροχή 1\nΠαροχή 2",
        highlighted: "no",
        buttonLabel: "Επιλογή",
        buttonLink: "/contact",
      },
      max: 4,
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Πακέτα",
    subtitle: "",
    plans: [
      { name: "Βασικό", price: "€29", period: "/ μήνα", description: "", features: "Παροχή 1\nΠαροχή 2", highlighted: "no", buttonLabel: "Επιλογή", buttonLink: "/contact" },
      { name: "Premium", price: "€49", period: "/ μήνα", description: "", features: "Παροχή 1\nΠαροχή 2\nΠαροχή 3", highlighted: "yes", buttonLabel: "Επιλογή", buttonLink: "/contact" },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, subtitle, plans, background, anchor, puck }) => {
    const m = meta(puck);
    const cols = { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-2 lg:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }[plans?.length ?? 1] ?? "md:grid-cols-2 lg:grid-cols-3";
    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <div className={cn("mx-auto grid max-w-5xl items-stretch gap-6", cols)}>
            {plans?.map((p, i) => {
              const hl = p.highlighted === "yes";
              return (
                <div key={i} className={cn("flex flex-col rounded-site p-8", hl ? "bf-plan-highlight" : "bf-card")}>
                  <h3 className="font-heading text-lg font-semibold">{p.name}</h3>
                  {p.description ? <p className="mt-1 text-sm opacity-75">{p.description}</p> : null}
                  <div className="mt-5 flex flex-wrap items-baseline gap-x-1">
                    <span className="break-words font-heading text-4xl font-bold tracking-tight">{p.price}</span>
                    <span className="text-sm opacity-70">{p.period}</span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-3 text-[15px]">
                    {(p.features ?? "")
                      .split("\n")
                      .filter((f) => f.trim())
                      .map((f, fi) => (
                        <li key={fi} className="flex gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0" />
                          {f}
                        </li>
                      ))}
                  </ul>
                  {p.buttonLabel ? (
                    <Button href={siteHref(m, p.buttonLink)} variant={hl ? "light" : "primary"} className="mt-8 w-full">
                      {p.buttonLabel}
                    </Button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Container>
      </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type CTAProps = {
  title: string;
  text: string;
  buttonLabel: string;
  buttonLink: string;
  secondaryLabel: string;
  secondaryLink: string;
  image: string;
  background: Background;
};

export const CTA: ComponentConfig<CTAProps> = {
  label: "Κάλεσμα σε δράση (CTA)",
  fields: {
    title: textarea("Τίτλος", true),
    text: textarea("Κείμενο", true),
    buttonLabel: text("Κουμπί 1 - κείμενο"),
    buttonLink: linkField("Κουμπί 1 - σύνδεσμος"),
    secondaryLabel: text("Κουμπί 2 - κείμενο"),
    secondaryLink: linkField("Κουμπί 2 - σύνδεσμος"),
    image: imageField("Εικόνα φόντου (προαιρετικά)"),
    background: backgroundField,
  },
  defaultProps: {
    title: "Έτοιμοι να ξεκινήσουμε;",
    text: "Επικοινωνήστε μαζί μας σήμερα.",
    buttonLabel: "Επικοινωνία",
    buttonLink: "/contact",
    secondaryLabel: "",
    secondaryLink: "",
    image: "",
    background: "brand",
  },
  render: ({ title, text: body, buttonLabel, buttonLink, secondaryLabel, secondaryLink, image, background, puck }) => {
    const m = meta(puck);
    if (image) {
      return (
        <section className="relative isolate overflow-hidden py-24 text-center text-white md:py-32">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="bf-img absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-black/55" />
          <Container narrow>
            <h2 className="whitespace-pre-line font-heading text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
            {body ? <p className="mx-auto mt-5 max-w-xl text-lg text-white/85">{body}</p> : null}
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              {buttonLabel ? <Button href={siteHref(m, buttonLink)}>{buttonLabel}</Button> : null}
              {secondaryLabel ? <Button href={siteHref(m, secondaryLink)} variant="light">{secondaryLabel}</Button> : null}
            </div>
          </Container>
        </section>
      );
    }
    return (
      <Section background={background}>
        <Container narrow className="text-center">
          <h2 className="whitespace-pre-line font-heading text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
          {body ? <p className="mx-auto mt-5 max-w-xl text-lg opacity-95">{body}</p> : null}
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {buttonLabel ? (
              <Button href={siteHref(m, buttonLink)} variant={background === "brand" || background === "dark" ? "light" : "primary"}>
                {buttonLabel} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : null}
            {secondaryLabel ? <Button href={siteHref(m, secondaryLink)} variant="secondary">{secondaryLabel}</Button> : null}
          </div>
        </Container>
      </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type FAQProps = {
  eyebrow: string;
  title: string;
  align: "left" | "center";
  items: { question: string; answer: string }[];
  background: Background;
  anchor: string;
};

export const FAQ: ComponentConfig<FAQProps> = {
  label: "Συχνές ερωτήσεις",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    align: alignField,
    items: {
      type: "array",
      label: "Ερωτήσεις",
      arrayFields: { question: { type: "text", label: "Ερώτηση" }, answer: { type: "textarea", label: "Απάντηση" } },
      getItemSummary: (item) => item.question || "Ερώτηση",
      defaultItemProps: { question: "Νέα ερώτηση;", answer: "Απάντηση." },
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Συχνές ερωτήσεις",
    align: "center",
    items: [
      { question: "Πώς μπορώ να κλείσω ραντεβού;", answer: "Τηλεφωνικά ή μέσα από τη φόρμα επικοινωνίας." },
      { question: "Ποιες είναι οι ώρες λειτουργίας;", answer: "Δευτέρα με Παρασκευή, 09:00 - 18:00." },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, align, items, background, anchor }) => (
    <Section id={anchor} background={background}>
      <Container narrow>
        <SectionHeading eyebrow={eyebrow} title={title} align={align} />
        <div className="divide-y divide-line border-y border-line">
          {items?.map((item, i) => (
            <details key={i} className="bf-faq group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold">
                {item.question}
                <span className="bf-faq-icon text-2xl leading-none transition group-open:rotate-45">+</span>
              </summary>
              <p className="bf-muted mt-3 whitespace-pre-line leading-relaxed">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  ),
};

/* ------------------------------------------------------------------ */

export type HoursProps = {
  title: string;
  note: string;
  rows: { day: string; hours: string }[];
  /** Live "Open now · closes at 21:00" badge (Cyprus time), when the rows can be read. */
  openNow?: "show" | "hide";
  image: string;
  background: Background;
  anchor: string;
};

export const Hours: ComponentConfig<HoursProps> = {
  label: "Ωράριο λειτουργίας",
  fields: {
    title: text("Τίτλος", true),
    note: textarea("Σημείωση", true),
    rows: {
      type: "array",
      label: "Ημέρες",
      arrayFields: { day: { type: "text", label: "Ημέρα" }, hours: { type: "text", label: "Ώρες" } },
      getItemSummary: (item) => `${item.day}: ${item.hours}`,
      defaultItemProps: { day: "Ημέρα", hours: "09:00 - 17:00" },
    },
    openNow: {
      type: "radio",
      label: "Ένδειξη «Ανοιχτά τώρα»",
      options: [
        { label: "Ναι", value: "show" },
        { label: "Όχι", value: "hide" },
      ],
    },
    image: imageField("Εικόνα (προαιρετικά)"),
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    title: "Ωράριο",
    openNow: "show",
    note: "",
    rows: [
      { day: "Δευτέρα - Παρασκευή", hours: "09:00 - 21:00" },
      { day: "Σάββατο", hours: "10:00 - 22:00" },
      { day: "Κυριακή", hours: "Κλειστά" },
    ],
    image: "",
    background: "surface",
    anchor: "",
  },
  render: ({ title, note, rows, openNow, image, background, anchor, puck }) => {
    const lang = meta(puck).lang === "en" ? "en" : "el";
    const week = openNow === "hide" ? null : parseHoursRows(rows);
    return (
    <Section id={anchor} background={background}>
      <Container className={cn("grid items-center gap-12", image && "md:grid-cols-2")}>
        <div className={cn(!image && "mx-auto w-full max-w-xl")}>
          <div className="mb-6 flex items-center gap-3">
            <span className="bf-icon-badge flex h-11 w-11 items-center justify-center rounded-site">
              <Clock className="h-5 w-5" />
            </span>
            <h2 className="font-heading text-3xl font-bold tracking-tight">{title}</h2>
          </div>
          {week ? (
            // Filled in the visitor's browser (the page itself may be cached): see OPEN_NOW_SCRIPT.
            <p
              data-bf-hours={JSON.stringify(week)}
              data-open={siteText(lang, "openNow")}
              data-closed={siteText(lang, "closedNow")}
              data-closes={siteText(lang, "closesAt")}
              data-opens={siteText(lang, "opensAt")}
              data-opens-day={siteText(lang, "opensDayAt")}
              data-tomorrow={siteText(lang, "tomorrow")}
              data-days={JSON.stringify(SITE_DAYS[lang])}
              role="status"
              hidden
              className="bf-card -mt-2 mb-5 inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[15px] font-semibold"
            >
              <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-current opacity-60" />
              <span />
            </p>
          ) : null}
          <dl className="divide-y divide-line">
            {rows?.map((r, i) => (
              <div key={i} className="flex justify-between gap-6 py-3.5 text-[17px]">
                <dt className="font-medium">{r.day}</dt>
                <dd className="bf-muted text-right">{r.hours}</dd>
              </div>
            ))}
          </dl>
          {note ? <p className="bf-muted mt-5 text-sm">{note}</p> : null}
        </div>
        {image ? <Img src={image} alt="" className="aspect-[4/3] w-full rounded-site" /> : null}
      </Container>
    </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type ScheduleProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  rows: { day: string; time: string; name: string; info: string }[];
  background: Background;
  anchor: string;
};

export const Schedule: ComponentConfig<ScheduleProps> = {
  label: "Πρόγραμμα (μαθήματα, εκδηλώσεις)",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    rows: {
      type: "array",
      label: "Γραμμές",
      arrayFields: {
        day: { type: "text", label: "Ημέρα" },
        time: { type: "text", label: "Ώρα" },
        name: { type: "text", label: "Τίτλος" },
        info: { type: "text", label: "Πληροφορία (π.χ. γυμναστής)" },
      },
      getItemSummary: (item) => `${item.day} ${item.time} · ${item.name}`,
      defaultItemProps: { day: "Δευτέρα", time: "18:00", name: "Μάθημα", info: "" },
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Εβδομαδιαίο πρόγραμμα",
    subtitle: "",
    rows: [
      { day: "Δευτέρα", time: "18:00", name: "Μάθημα", info: "" },
      { day: "Τετάρτη", time: "18:00", name: "Μάθημα", info: "" },
    ],
    background: "default",
    anchor: "",
  },
  render: ({ eyebrow, title, subtitle, rows, background, anchor, puck }) => {
    const lang = meta(puck).lang;
    return (
    <Section id={anchor} background={background}>
      <Container className="max-w-4xl">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className="bf-card overflow-hidden rounded-site">
          <table className="w-full text-left text-[15px]">
            <thead className="bf-table-head">
              <tr>
                <th className="px-5 py-3.5 font-semibold">{siteText(lang, "day")}</th>
                <th className="px-5 py-3.5 font-semibold">{siteText(lang, "time")}</th>
                <th className="px-5 py-3.5 font-semibold">{siteText(lang, "what")}</th>
                <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">{siteText(lang, "info")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows?.map((r, i) => (
                <tr key={i}>
                  <td className="px-5 py-3.5 font-medium">{r.day}</td>
                  <td className="bf-muted px-5 py-3.5">{r.time}</td>
                  <td className="px-5 py-3.5 font-semibold">{r.name}</td>
                  <td className="bf-muted hidden px-5 py-3.5 sm:table-cell">{r.info}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </Section>
    );
  },
};
