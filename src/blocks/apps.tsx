import type { ComponentConfig } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/shop";
import { siteText } from "@/site/strings";
import { alignField, anchorField, backgroundField, columnsField, text, textarea } from "./fields";
import { ArrowRight, Background, Calendar, Clock, Container, Img, Section, SectionHeading, meta, siteHref } from "./ui";

const cols: Record<number, string> = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

function formatDate(iso: string | null, lang: "el" | "en") {
  if (!iso) return "";
  return new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

/* ------------------------------------------------------------------ */

export type BlogListProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  align: "left" | "center";
  count: number;
  category: string;
  columns: number;
  background: Background;
  anchor: string;
};

export const BlogList: ComponentConfig<BlogListProps> = {
  label: "Blog (λίστα άρθρων)",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    align: alignField,
    count: { type: "number", label: "Πόσα άρθρα (0 = όλα)", min: 0, max: 60 },
    category: { type: "text", label: "Μόνο από την κατηγορία (προαιρετικά)" },
    columns: columnsField([2, 3, 4]),
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "Blog",
    title: "Νέα & άρθρα",
    subtitle: "",
    align: "center",
    count: 0,
    category: "",
    columns: 3,
    background: "default",
    anchor: "blog",
  },
  render: ({ eyebrow, title, subtitle, align, count, category, columns, background, anchor, puck }) => {
    const m = meta(puck);
    const lang = m.lang ?? "el";
    let posts = m.posts ?? [];
    if (category) posts = posts.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
    if (count > 0) posts = posts.slice(0, count);
    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} align={align} />
          {posts.length === 0 ? (
            <p className="bf-muted text-center">{siteText(lang, "noPosts")}</p>
          ) : (
            <div className={cn("grid gap-8", cols[columns] ?? cols[3])}>
              {posts.map((p) => (
                <a key={p.slug} href={siteHref(m, `/blog/${p.slug}`)} className="bf-card group flex flex-col overflow-hidden rounded-site transition hover:-translate-y-1">
                  <Img src={p.coverImage ?? undefined} alt={p.title} className="aspect-[16/10] w-full" />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="bf-muted flex flex-wrap items-center gap-2 text-xs font-medium">
                      {p.category ? <span className="bf-chip rounded-full px-2.5 py-0.5 font-semibold">{p.category}</span> : null}
                      <span>{formatDate(p.publishedAt, lang)}</span>
                    </div>
                    <h3 className="mt-3 font-heading text-xl font-semibold leading-snug">{p.title}</h3>
                    {p.excerpt ? <p className="bf-muted mt-2 line-clamp-3 flex-1 leading-relaxed">{p.excerpt}</p> : <div className="flex-1" />}
                    <span className="bf-link mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
                      {siteText(lang, "readMore")} <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </Container>
      </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

export type ProductsProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  align: "left" | "center";
  category: string;
  columns: number;
  background: Background;
  anchor: string;
};

export const Products: ComponentConfig<ProductsProps> = {
  label: "E-shop (προϊόντα με καλάθι)",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    align: alignField,
    category: { type: "text", label: "Μόνο από την κατηγορία (προαιρετικά)" },
    columns: columnsField([2, 3, 4]),
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: { eyebrow: "", title: "Τα προϊόντα μας", subtitle: "", align: "center", category: "", columns: 3, background: "default", anchor: "shop" },
  render: ({ eyebrow, title, subtitle, align, category, columns, background, anchor, puck }) => {
    const m = meta(puck);
    const lang = m.lang ?? "el";
    const currency = m.shop?.currency ?? "EUR";
    let products = m.products ?? [];
    if (category) products = products.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} align={align} />
          {products.length === 0 ? (
            <p className="bf-muted text-center">{siteText(lang, "noProducts")}</p>
          ) : (
            <div className={cn("grid gap-6", cols[columns] ?? cols[3])}>
              {products.map((p) => (
                <article key={p.id} className="bf-card flex flex-col overflow-hidden rounded-site">
                  <div className="relative">
                    <a href={siteHref(m, `/p/${p.id}`)} tabIndex={-1} aria-hidden="true">
                      <Img src={p.image ?? undefined} alt="" className="aspect-square w-full" />
                    </a>
                    {p.soldOut ? (
                      <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white">{siteText(lang, "soldOut")}</span>
                    ) : p.comparePrice && p.comparePrice > p.price ? (
                      <span className="bf-btn-primary absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold">
                        −{Math.round(100 - (p.price / p.comparePrice) * 100)}%
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    {p.category ? <div className="bf-eyebrow text-xs font-semibold uppercase tracking-wider">{p.category}</div> : null}
                    <h3 className="mt-1 font-heading text-lg font-semibold">
                      <a href={siteHref(m, `/p/${p.id}`)} className="hover:underline">
                        {p.name}
                      </a>
                    </h3>
                    {p.description ? <p className="bf-muted mt-1 line-clamp-2 flex-1 text-[15px]">{p.description}</p> : <div className="flex-1" />}
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        {p.variants?.length ? <span className="bf-muted mr-1 text-sm">{siteText(lang, "fromPrice")}</span> : null}
                        <span className="text-lg font-bold">{formatMoney(p.price, currency, lang)}</span>
                        {p.comparePrice && p.comparePrice > p.price ? (
                          <span className="bf-muted ml-2 text-sm line-through">{formatMoney(p.comparePrice, currency, lang)}</span>
                        ) : null}
                      </div>
                      {p.variants?.length && !p.soldOut ? (
                        <a href={siteHref(m, `/p/${p.id}`)} className="bf-btn-primary rounded-site px-4 py-2 text-sm font-semibold transition">
                          {siteText(lang, "chooseOptions")}
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled={p.soldOut}
                          data-bf-add={JSON.stringify({ id: p.id, name: p.name, price: p.price, image: p.image })}
                          className="bf-btn-primary rounded-site px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {siteText(lang, "addToCart")}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </Section>
    );
  },
};

/* ------------------------------------------------------------------ */

const reqField = "w-full rounded-site border border-line bg-bg px-4 py-3 text-[15px] text-ink outline-none transition focus:border-brand";

/** Booking request form: date, time and people, sent as a message to the owner. */
function BookingRequestForm({ lang, action, maxPeople }: { lang: "el" | "en"; action?: string; maxPeople: number }) {
  const L = (k: Parameters<typeof siteText>[1]) => siteText(lang, k);
  const label = (text: string, req = false) => (
    <span className="bf-muted mb-1.5 block text-sm font-medium">
      {text}
      {req ? " *" : ""}
    </span>
  );
  return (
    <form data-bf-form data-bf-sent={L("requestSent")} action={action ?? "#"} method="post" className="bf-card space-y-4 rounded-site p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="bf-icon-badge flex h-11 w-11 items-center justify-center rounded-site">
          <Calendar className="h-5 w-5" />
        </span>
        <div>
          <div className="font-heading text-lg font-semibold">{L("requestTitle")}</div>
          <p className="bf-muted text-sm">{L("requestNote")}</p>
        </div>
      </div>
      <input type="hidden" name="kind" value="booking" />
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          {label(L("date"), true)}
          <input name={`extra:${L("date")}`} type="date" required className={reqField} />
        </label>
        <label className="block">
          {label(L("time"), true)}
          <input name={`extra:${L("time")}`} type="time" required step={900} className={reqField} />
        </label>
        <label className="block">
          {label(L("people"), true)}
          <input name={`extra:${L("people")}`} type="number" min={1} max={maxPeople} defaultValue={2} required className={reqField} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          {label(L("name"), true)}
          <input name="name" required autoComplete="name" className={reqField} />
        </label>
        <label className="block">
          {label(L("phone"), true)}
          <input name="phone" type="tel" required autoComplete="tel" className={reqField} />
        </label>
      </div>
      <label className="block">
        {label(L("email"))}
        <input name="email" type="email" autoComplete="email" className={reqField} />
      </label>
      <label className="block">
        {label(L("notes"))}
        <textarea name="message" rows={3} className={reqField} />
      </label>
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button type="submit" className="bf-btn-primary w-full rounded-site px-6 py-3.5 font-semibold transition sm:w-auto">
        {L("sendRequest")}
      </button>
      <p data-bf-form-status role="status" aria-live="polite" className="hidden text-sm font-medium" />
    </form>
  );
}

export type BookingWidgetProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  background: Background;
  anchor: string;
};

export const BookingWidget: ComponentConfig<BookingWidgetProps> = {
  label: "Κρατήσεις (ημερολόγιο ή αίτημα)",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: { eyebrow: "", title: "Κλείστε ραντεβού online", subtitle: "Διαλέξτε υπηρεσία, ημέρα και ώρα. Η κράτηση γίνεται αμέσως.", background: "surface", anchor: "booking" },
  render: ({ eyebrow, title, subtitle, background, anchor, puck }) => {
    const m = meta(puck);
    const lang = m.lang ?? "el";
    return (
      <Section id={anchor} background={background}>
        <Container className="max-w-3xl">
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          {m.bookingEnabled && m.siteId && m.apiBase && !m.editing ? (
            <div data-bf-booking data-site={m.siteId} data-api={m.apiBase} data-lang={lang} className="bf-card min-h-[320px] rounded-site p-6 md:p-8">
              <p className="bf-muted text-center">…</p>
            </div>
          ) : m.bookingEnabled ? (
            // Editor preview of the live calendar.
            <div className="bf-card rounded-site p-6 md:p-8" aria-hidden>
              <div className="flex items-center gap-3">
                <span className="bf-icon-badge flex h-11 w-11 items-center justify-center rounded-site">
                  <Calendar className="h-5 w-5" />
                </span>
                <div className="font-heading text-lg font-semibold">{siteText(lang, "bookNow")}</div>
              </div>
              <div className="mt-6 grid grid-cols-7 gap-2 text-center text-sm">
                {Array.from({ length: 7 }, (_, i) => (
                  <div key={i} className={cn("rounded-site border border-line py-3", i === 1 && "bf-btn-primary")}>
                    <div className="text-xs opacity-70">{(lang === "en" ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] : ["Δε", "Τρ", "Τε", "Πε", "Πα", "Σα", "Κυ"])[i]}</div>
                    <div className="font-semibold">{i + 12}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {["09:00", "09:30", "10:00", "11:30", "12:00", "16:00"].map((h) => (
                  <span key={h} className="inline-flex items-center gap-1.5 rounded-site border border-line px-3 py-2 text-sm">
                    <Clock className="h-3.5 w-3.5 opacity-60" />
                    {h}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            // Online booking off (or not in the plan): a booking request that arrives in the owner's messages.
            <BookingRequestForm lang={lang} action={m.formEndpoint} maxPeople={20} />
          )}
        </Container>
      </Section>
    );
  },
};
