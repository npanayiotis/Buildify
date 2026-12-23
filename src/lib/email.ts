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

/** Simple branded layout for transactional emails. */
export function emailLayout(title: string, body: string, footer = "Syrvane") {
  // Platform emails carry the Syrvane brand; emails sent for a customer's business carry its name only.
  const platform = footer === "Syrvane";
  const head = platform
    ? `<div style="height:4px;border-radius:4px;background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777);margin-bottom:20px"></div>
  <p style="margin:0 0 20px;font-weight:800;font-size:18px;letter-spacing:-0.3px;color:#7c3aed">Syrvane</p>`
    : "";
  const foot = platform ? `Syrvane · ${esc(env.appUrl.replace(/^https?:\/\//, ""))}` : esc(footer);
  return `<div lang="el" style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;max-width:560px;margin:auto;padding:24px;color:#18181b;line-height:1.55">
  ${head}
  <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${esc(title)}</h1>
  ${body}
  <p style="margin-top:32px;color:#71717a;font-size:12px">${foot}</p>
</div>`;
}

export const escapeHtml = esc;

export function emailButton(href: string, label: string) {
  return `<p style="margin:24px 0"><a href="${esc(href)}" style="background:linear-gradient(90deg,#2563eb,#9333ea);color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600;display:inline-block">${esc(label)}</a></p>`;
}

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
  const t = makeT(input.locale ?? "el");
  const booking = input.kind === "booking";
  const rows: [string, string | undefined][] = [
    [t("Όνομα"), input.name],
    ["Email", input.email],
    [t("Τηλέφωνο"), input.phone],
    ...Object.entries(input.data),
    [t("Μήνυμα"), input.message],
  ];
  const html = `
<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto;color:#18181b">
  <h2 style="margin:0 0 4px">${booking ? t("Νέο αίτημα κράτησης") : t("Νέο μήνυμα")}</h2>
  <p style="margin:0 0 20px;color:#71717a">${esc(input.siteName)}</p>
  <table style="width:100%;border-collapse:collapse">
    ${rows
      .filter(([, v]) => v)
      .map(
        ([k, v]) =>
          `<tr><td style="padding:8px 12px 8px 0;color:#71717a;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px 0;white-space:pre-wrap">${esc(v!)}</td></tr>`,
      )
      .join("")}
  </table>
  ${input.email ? `<p style="margin-top:20px;color:#71717a">${t("Απαντήστε σε αυτό το email για να γράψετε απευθείας στον πελάτη.")}</p>` : ""}
  <p style="margin-top:24px"><a href="${env.appUrl}/dashboard/sites/${input.siteId}/messages" style="color:#7c3aed">${t("Άνοιγμα στη Syrvane")} →</a></p>
</div>`;

  await sendEmail({
    to: input.to,
    replyTo: input.email,
    subject: `${booking ? t("Αίτημα κράτησης") : input.siteName}: ${input.name || input.email || t("νέο μήνυμα")}${booking ? ` · ${input.siteName}` : ""}`,
    html,
  });
}
