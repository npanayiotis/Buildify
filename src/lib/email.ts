import "server-only";
import { env } from "@/lib/env";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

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
}) {
  if (!env.resendApiKey) return;
  const rows: [string, string | undefined][] = [
    ["Όνομα / Name", input.name],
    ["Email", input.email],
    ["Τηλέφωνο / Phone", input.phone],
    ...Object.entries(input.data),
    ["Μήνυμα / Message", input.message],
  ];
  const html = `
<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto;color:#18181b">
  <h2 style="margin:0 0 4px">Νέο μήνυμα · New message</h2>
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
  <p style="margin-top:24px"><a href="${env.appUrl}/dashboard/sites/${input.siteId}" style="color:#7c3aed">Monderna →</a></p>
</div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resendApiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.emailFrom,
      to: [input.to],
      reply_to: input.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) ? input.email : undefined,
      subject: `${input.siteName}: ${input.name || input.email || "νέο μήνυμα / new message"}`,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}
