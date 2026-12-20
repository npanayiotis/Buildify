import type { ComponentConfig } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { anchorField, backgroundField, text, textarea } from "./fields";
import { Background, Clock, Container, Mail, MapPin, Phone, Section, SectionHeading, meta } from "./ui";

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
    buttonLabel: "Αποστολή",
    showMap: "yes",
    background: "default",
    anchor: "contact",
  },
  render: ({ eyebrow, title, subtitle, address, phone, email, hours, showForm, formTitle, buttonLabel, showMap, background, anchor, puck }) => {
    const m = meta(puck);
    const mapQuery = typeof address === "string" ? address.replace(/\n/g, ", ") : "";
    const details = [
      { icon: MapPin, label: "Διεύθυνση", value: address, href: mapQuery ? `https://maps.google.com/?q=${encodeURIComponent(mapQuery)}` : undefined },
      { icon: Phone, label: "Τηλέφωνο", value: phone, href: typeof phone === "string" ? `tel:${phone.replace(/\s/g, "")}` : undefined },
      { icon: Mail, label: "Email", value: email, href: typeof email === "string" ? `mailto:${email}` : undefined },
      { icon: Clock, label: "Ωράριο", value: hours },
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
                  <input name="name" required placeholder="Ονοματεπώνυμο" className={field} />
                  <input name="phone" placeholder="Τηλέφωνο" className={field} />
                </div>
                <input name="email" type="email" required placeholder="Email" className={field} />
                <textarea name="message" required rows={5} placeholder="Το μήνυμά σας" className={field} />
                {/* Honeypot against spam bots */}
                <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                <button type="submit" className="bf-btn-primary w-full rounded-site px-6 py-3.5 font-semibold transition sm:w-auto">
                  {buttonLabel || "Αποστολή"}
                </button>
                <p data-bf-form-status className="hidden text-sm font-medium" />
              </form>
            ) : null}
          </div>

          {showMap === "yes" && mapQuery ? (
            <div className="bf-card mt-12 h-80 overflow-hidden rounded-site">
              <iframe
                title="Χάρτης"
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
