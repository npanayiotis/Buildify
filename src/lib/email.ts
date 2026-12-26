import "server-only";
import { env } from "@/lib/env";
import { makeT, type Locale } from "@/lib/i18n";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const emailEnabled = () => Boolean(env.resendApiKey);

/** Sends one email through Resend's HTTP API. Returns false when email isn't configured. */
/** "Café Lena" <notifications@syrvane.com>: the business name in front of the platform's verified sending address. */
export function fromWithName(name: string) {
  const addr = env.emailFrom.match(/<([^>]+)>/)?.[1] ?? env.emailFrom;
  const clean = name.replace(/["<>\r\n]/g, "").trim().slice(0, 60);
  return clean ? `"${clean}" <${addr}>` : env.emailFrom;
}

export async function sendEmail(input: { to: string; subject: string; html: string; replyTo?: string | null; from?: string; fromName?: string }) {
  if (!env.resendApiKey) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resendApiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: input.from ?? (input.fromName ? fromWithName(input.fromName) : env.emailFrom),
      to: [input.to],
      reply_to: input.replyTo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.replyTo) ? input.replyTo : undefined,
      subject: input.subject,
      html: input.html,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return true;
}

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const INK = "#18181b";
const MUTED = "#71717a";
const LINE = "#ececf1";

/** The language of an email from its title's script, for the footer words when the caller doesn't say. */
const guessLang = (text: string): Locale => (/[\u0400-\u04FF]/.test(text) ? "ru" : /[\u0370-\u03FF\u1F00-\u1FFF]/.test(text) ? "el" : "en");

export type EmailLayoutOptions = {
  /** The grey line next to the subject in the inbox. Worth writing: it decides many opens. */
  preheader?: string;
  /** Language of the email (footer words and the lang attribute). */
  lang?: Locale;
};

/**
 * One layout for every email: a white card on a light grey page, built with tables and inline styles so it looks the
 * same in Gmail, Outlook, Apple Mail and on phones.
 * Platform emails (footer "Syrvane") carry the Syrvane logo and footer links. Emails sent for a customer's business
 * (footer = the business name) carry only that name: no Syrvane branding or offers inside a business's emails.
 */
export function emailLayout(title: string, body: string, footer = "Syrvane", opts: EmailLayoutOptions = {}) {
  const platform = footer === "Syrvane";
  const lang = opts.lang ?? guessLang(title);
  const t = makeT(lang);
  const app = env.appUrl;
  const pre = opts.preheader
    ? `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:#f4f4f7">${esc(opts.preheader)}${"&#8199;&#65279;&#847;".repeat(40)}</div>`
    : "";
  const brand = platform
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="vertical-align:middle"><a href="${esc(app)}" style="text-decoration:none"><img src="${esc(app)}/apple-icon.png" width="34" height="34" alt="Syrvane" style="display:block;border:0;border-radius:9px"></a></td>
        <td style="vertical-align:middle;padding-left:10px;font-family:${FONT};font-size:21px;font-weight:800;letter-spacing:-0.6px;color:${INK}"><a href="${esc(app)}" style="color:${INK};text-decoration:none">syrvane</a></td>
      </tr></table>`
    : `<div style="font-family:${FONT};font-size:18px;font-weight:700;color:${INK}">${esc(footer)}</div>`;
  const link = (href: string, label: string) => `<a href="${esc(href)}" style="color:${MUTED};text-decoration:underline">${esc(label)}</a>`;
  const company = process.env.LEGAL_COMPANY_NAME?.trim();
  const address = process.env.LEGAL_COMPANY_ADDRESS?.trim();
  const foot = platform
    ? `<p style="margin:0 0 6px"><a href="${esc(app)}" style="color:#52525b;font-weight:700;text-decoration:none">Syrvane</a> · ${esc(t("Η πλατφόρμα για τη μικρή επιχείρηση"))}</p>
       <p style="margin:0 0 6px">${link(`${app}/help`, t("Βοήθεια"))} · ${link(`${app}/contact`, t("Επικοινωνία"))} · ${link(`${app}/pricing`, t("Τιμές"))}</p>
       ${company ? `<p style="margin:0">${esc([company, address].filter(Boolean).join(", "))}</p>` : ""}`
    : `<p style="margin:0">${esc(footer)}</p>`;
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f7;-webkit-text-size-adjust:100%">${pre}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f7"><tr><td align="center" style="padding:28px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border:1px solid ${LINE};border-radius:18px;overflow:hidden">
    ${platform ? `<tr><td style="height:6px;line-height:6px;font-size:0;background:#7c3aed;background-image:linear-gradient(90deg,#2563eb,#7c3aed,#db2777)">&nbsp;</td></tr>` : ""}
    <tr><td style="padding:28px 32px 0">${brand}</td></tr>
    <tr><td style="padding:22px 32px 12px;font-family:${FONT};font-size:16px;line-height:1.6;color:${INK}">
      <h1 style="margin:0 0 16px;font-family:${FONT};font-size:24px;line-height:1.25;letter-spacing:-0.4px;color:${INK}">${esc(title)}</h1>
      ${body}
    </td></tr>
    <tr><td style="padding:22px 32px 28px;border-top:1px solid ${LINE};font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED}">${foot}</td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

export const escapeHtml = esc;

/** A button that works everywhere (a table cell with a colour, not only CSS). `secondary` is a quiet outline button. */
export function emailButton(href: string, label: string, variant: "primary" | "secondary" = "primary") {
  const primary = variant === "primary";
  const cell = primary
    ? `bgcolor="#7c3aed" style="border-radius:999px;background:#7c3aed;background-image:linear-gradient(90deg,#2563eb,#9333ea)"`
    : `style="border-radius:999px;border:1px solid #d4d4d8;background:#ffffff"`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0"><tr><td align="center" ${cell}><a href="${esc(href)}" style="display:inline-block;padding:${primary ? "14px 28px" : "11px 22px"};font-family:${FONT};font-size:${primary ? 16 : 15}px;font-weight:700;line-height:1.2;color:${primary ? "#ffffff" : INK};text-decoration:none;border-radius:999px">${esc(label)}</a></td></tr></table>`;
}

/** A small heading inside an email. */
export const emailHeading = (text: string) => `<h2 style="margin:28px 0 12px;font-family:${FONT};font-size:18px;line-height:1.3;color:${INK}">${esc(text)}</h2>`;

/** A soft coloured box for an offer or a tip. `text` may hold simple HTML. */
export function emailCallout(title: string, text: string, link?: { href: string; label: string }) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;background:#f5f3ff;border:1px solid #e4dcff;border-radius:14px"><tr><td style="padding:18px 20px;font-family:${FONT};font-size:15px;line-height:1.55;color:#3f3f46">
    <p style="margin:0 0 6px;font-weight:700;font-size:16px;color:${INK}">${esc(title)}</p>
    <p style="margin:0">${text}</p>
    ${link ? `<p style="margin:12px 0 0"><a href="${esc(link.href)}" style="color:#6d28d9;font-weight:700;text-decoration:none">${esc(link.label)} &rarr;</a></p>` : ""}
  </td></tr></table>`;
}

/** A list with check marks. Items may hold simple HTML. */
export function emailChecks(items: string[]) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 16px">${items
    .map((i) => `<tr><td style="vertical-align:top;padding:4px 10px 4px 0;color:#16a34a;font-weight:700;font-family:${FONT}">&#10003;</td><td style="padding:4px 0;font-family:${FONT};font-size:15px;line-height:1.5;color:#3f3f46">${i}</td></tr>`)
    .join("")}</table>`;
}

/** Numbered steps, each with a bold title, a line of text and an optional link. Text may hold simple HTML. */
export function emailSteps(items: { title: string; text: string; link?: { href: string; label: string } }[]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 16px">${items
    .map(
      (it, i) => `<tr>
      <td style="vertical-align:top;width:40px;padding:6px 12px 14px 0"><div style="width:30px;height:30px;line-height:30px;border-radius:999px;background:#ede9fe;color:#6d28d9;text-align:center;font-family:${FONT};font-weight:800;font-size:14px">${i + 1}</div></td>
      <td style="vertical-align:top;padding:6px 0 14px;font-family:${FONT};font-size:15px;line-height:1.55;color:#3f3f46">
        <p style="margin:0 0 2px;font-weight:700;font-size:16px;color:${INK}">${esc(it.title)}</p>
        <p style="margin:0">${it.text}</p>
        ${it.link ? `<p style="margin:6px 0 0"><a href="${esc(it.link.href)}" style="color:#6d28d9;font-weight:700;text-decoration:none">${esc(it.link.label)} &rarr;</a></p>` : ""}
      </td></tr>`,
    )
    .join("")}</table>`;
}

/** Small grey print (reassurance lines, P.S., opt-out). May hold simple HTML. */
export const emailSmall = (html: string) => `<p style="margin:16px 0 0;font-family:${FONT};font-size:13px;line-height:1.55;color:${MUTED}">${html}</p>`;

/** Emails the site owner about a new form message, through Resend's HTTP API. */
export async function sendFormNotification(input: {
  to: string;
  siteName: string;
  siteId: string;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  data: Record<string, string>;
  kind?: "message" | "booking";
  /** The owner's language (from their account). */
  locale?: Locale;
}) {
  if (!env.resendApiKey) return;
  const { subject, html } = formNotificationEmail(input);
  await sendEmail({ to: input.to, replyTo: input.email, subject, html });
}

/** The owner's "new message / new booking request" email, built without sending (for previews and tests). */
export function formNotificationEmail(input: Parameters<typeof sendFormNotification>[0]) {
  const t = makeT(input.locale ?? "el");
  const booking = input.kind === "booking";
  const rows: [string, string | undefined][] = [
    [t("Όνομα"), input.name],
    ["Email", input.email],
    [t("Τηλέφωνο"), input.phone],
    ...Object.entries(input.data),
    [t("Μήνυμα"), input.message],
  ];
  const title = booking ? t("Νέο αίτημα κράτησης") : t("Νέο μήνυμα");
  const table = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:4px 0 8px">
    ${rows
      .filter(([, v]) => v)
      .map(
        ([k, v]) =>
          `<tr><td style="padding:10px 14px 10px 0;border-bottom:1px solid #ececf1;color:#71717a;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #ececf1;white-space:pre-wrap">${esc(v!)}</td></tr>`,
      )
      .join("")}
  </table>`;
  const html = emailLayout(
    title,
    `<p style="margin:0 0 12px;color:#71717a">${esc(input.siteName)}</p>${table}` +
      (input.email ? emailSmall(esc(t("Απαντήστε σε αυτό το email για να γράψετε απευθείας στον πελάτη."))) : "") +
      emailButton(`${env.appUrl}/dashboard/sites/${input.siteId}/messages`, t("Άνοιγμα στη Syrvane")),
    "Syrvane",
    { preheader: [input.name, input.message].filter(Boolean).join(": ").slice(0, 120), lang: input.locale ?? "el" },
  );

  return {
    subject: `${booking ? t("Αίτημα κράτησης") : input.siteName}: ${input.name || input.email || t("νέο μήνυμα")}${booking ? ` · ${input.siteName}` : ""}`,
    html,
  };
}
