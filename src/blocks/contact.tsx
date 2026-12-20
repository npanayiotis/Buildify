import type { ComponentConfig } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { anchorField, backgroundField, text, textarea } from "./fields";
import { Background, Clock, Container, Mail, MapPin, Phone, Section, SectionHeading, meta } from "./ui";
import { siteText } from "@/site/strings";

export type ContactProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  showForm: "yes" | "no";
  formTitle: string;
  askPhone: "yes" | "no";
  askMessage: "yes" | "no";
  extraFields: { label: string; type: "text" | "date" | "time" | "number" | "select" | "textarea"; options: string; required: "yes" | "no" }[];
  buttonLabel: string;
  showMap: "yes" | "no";
  background: Background;
  anchor: string;
};

const field =
  "w-full rounded-site border border-line bg-bg px-4 py-3 text-[15px] text-ink outline-none transition focus:border-brand";

export const Contact: ComponentConfig<ContactProps> = {
  label: "Επικοινωνία (φόρμα + στοιχεία + χάρτης)",
  fields: {
    eyebrow: text("Μικρός τίτλος", true),
    title: text("Τίτλος", true),
    subtitle: textarea("Υπότιτλος", true),
    address: textarea("Διεύθυνση"),
    phone: text("Τηλέφωνο"),
    email: text("Email"),
    hours: textarea("Ωράριο"),
    showForm: {
      type: "radio",
      label: "Φόρμα επικοινωνίας",
      options: [
        { label: "Ναι", value: "yes" },
        { label: "Όχι", value: "no" },
      ],
    },
    formTitle: text("Τίτλος φόρμας"),
    askPhone: {
      type: "radio",
      label: "Πεδίο τηλεφώνου",
      options: [
        { label: "Ναι", value: "yes" },
        { label: "Όχι", value: "no" },
      ],
    },
    askMessage: {
      type: "radio",
      label: "Πεδίο μηνύματος",
      options: [
        { label: "Ναι", value: "yes" },
        { label: "Όχι", value: "no" },
      ],
    },
    extraFields: {
      type: "array",
      label: "Επιπλέον πεδία φόρμας (π.χ. ημερομηνία κράτησης)",
      arrayFields: {
        label: { type: "text", label: "Τίτλος πεδίου" },
        type: {
          type: "select",
          label: "Τύπος",
          options: [
            { label: "Κείμενο", value: "text" },
            { label: "Ημερομηνία", value: "date" },
            { label: "Ώρα", value: "time" },
            { label: "Αριθμός", value: "number" },
            { label: "Επιλογές", value: "select" },
            { label: "Μεγάλο κείμενο", value: "textarea" },
          ],
        },
        options: { type: "text", label: "Επιλογές (με κόμμα, για τύπο «Επιλογές»)" },
        required: {
          type: "radio",
          label: "Υποχρεωτικό",
          options: [
            { label: "Ναι", value: "yes" },
            { label: "Όχι", value: "no" },
          ],
        },
      },
      getItemSummary: (item) => item.label || "Πεδίο",
      defaultItemProps: { label: "Ημερομηνία", type: "date", options: "", required: "yes" },
      max: 10,
    },
    buttonLabel: text("Κουμπί φόρμας"),
    showMap: {
      type: "radio",
      label: "Χάρτης (από τη διεύθυνση)",
      options: [
        { label: "Ναι", value: "yes" },
        { label: "Όχι", value: "no" },
      ],
    },
    background: backgroundField,
    anchor: anchorField,
  },
  defaultProps: {
    eyebrow: "",
    title: "Επικοινωνήστε μαζί μας",
    subtitle: "Στείλτε μας μήνυμα και θα σας απαντήσουμε σύντομα.",
    address: "Οδός 1, Λευκωσία",
    phone: "+357 22 000000",
    email: "info@example.com",
    hours: "Δευ - Παρ: 09:00 - 18:00",
    showForm: "yes",
    formTitle: "Στείλτε μήνυμα",
    askPhone: "yes",
    askMessage: "yes",
    extraFields: [],
    buttonLabel: "Αποστολή",
    showMap: "yes",
    background: "default",
    anchor: "contact",
  },
  render: ({ eyebrow, title, subtitle, address, phone, email, hours, showForm, formTitle, askPhone, askMessage, extraFields, buttonLabel, showMap, background, anchor, puck }) => {
    const m = meta(puck);
    const L = (k: Parameters<typeof siteText>[1]) => siteText(m.lang, k);
    const mapQuery = typeof address === "string" ? address.replace(/\n/g, ", ") : "";
    const details = [
      { icon: MapPin, label: L("address"), value: address, href: mapQuery ? `https://maps.google.com/?q=${encodeURIComponent(mapQuery)}` : undefined },
      { icon: Phone, label: L("phone"), value: phone, href: typeof phone === "string" ? `tel:${phone.replace(/\s/g, "")}` : undefined },
      { icon: Mail, label: L("email"), value: email, href: typeof email === "string" ? `mailto:${email}` : undefined },
      { icon: Clock, label: L("hours"), value: hours },
    ].filter((d) => d.value);

    return (
      <Section id={anchor} background={background}>
        <Container>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <div className={cn("grid gap-10", showForm === "yes" && "lg:grid-cols-5")}>
            <div className={cn("space-y-6", showForm === "yes" ? "lg:col-span-2" : "mx-auto grid w-full max-w-4xl gap-6 space-y-0 sm:grid-cols-2")}>
              {details.map((d, i) => (
                <div key={i} className="flex gap-4">
                  <span className="bf-icon-badge flex h-11 w-11 shrink-0 items-center justify-center rounded-site">
                    <d.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="bf-muted text-sm">{d.label}</div>
                    {d.href ? (
                      <a href={d.href} className="whitespace-pre-line font-semibold hover:underline">
                        {d.value}
                      </a>
                    ) : (
                      <div className="whitespace-pre-line font-semibold">{d.value}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {showForm === "yes" ? (
              <form
                data-bf-form
                action={m.formEndpoint ?? "#"}
                method="post"
                className="bf-card space-y-4 rounded-site p-6 md:p-8 lg:col-span-3"
              >
                {formTitle ? <h3 className="font-heading text-xl font-semibold">{formTitle}</h3> : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <input name="name" required placeholder={L("name")} aria-label={L("name")} className={cn(field, askPhone === "no" && "sm:col-span-2")} />
                  {askPhone !== "no" ? <input name="phone" type="tel" placeholder={L("phone")} aria-label={L("phone")} className={field} /> : null}
                </div>
                <input name="email" type="email" required placeholder={L("email")} aria-label={L("email")} className={field} />
                {extraFields?.length ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {extraFields.map((f, i) => {
                      if (!f.label) return null;
                      const name = `extra:${f.label}`;
                      const req = f.required === "yes";
                      const wide = f.type === "textarea";
                      return (
                        <label key={i} className={cn("block text-sm font-medium", wide && "sm:col-span-2")}>
                          <span className="bf-muted mb-1.5 block">
                            {f.label}
                            {req ? " *" : ""}
                          </span>
                          {f.type === "select" ? (
                            <select name={name} required={req} className={field} defaultValue="">
                              <option value="" disabled>
                                {L("choose")}
                              </option>
                              {(f.options ?? "")
                                .split(",")
                                .map((o) => o.trim())
                                .filter(Boolean)
                                .map((o) => (
                                  <option key={o} value={o}>
                                    {o}
                                  </option>
                                ))}
                            </select>
                          ) : f.type === "textarea" ? (
                            <textarea name={name} required={req} rows={3} className={field} />
                          ) : (
                            <input name={name} type={f.type || "text"} required={req} min={f.type === "number" ? 0 : undefined} className={field} />
                          )}
                        </label>
                      );
                    })}
                  </div>
                ) : null}
                {askMessage !== "no" ? (
                  <textarea name="message" required={!extraFields?.length} rows={5} placeholder={L("message")} aria-label={L("message")} className={field} />
                ) : null}
                {/* Honeypot against spam bots */}
                <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                <button type="submit" className="bf-btn-primary w-full rounded-site px-6 py-3.5 font-semibold transition sm:w-auto">
                  {buttonLabel || L("send")}
                </button>
                <p data-bf-form-status className="hidden text-sm font-medium" />
              </form>
            ) : null}
          </div>

          {showMap === "yes" && mapQuery ? (
            <div className="bf-card mt-12 h-80 overflow-hidden rounded-site">
              <iframe
                title={L("map")}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : null}
        </Container>
      </Section>
    );
  },
};
