import { intlLocale } from "@/lib/i18n";
import { desc, eq } from "drizzle-orm";
import { Download, Inbox, Mail, MessageCircle, Phone } from "lucide-react";
import { Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db, formSubmissions } from "@/lib/db";
import { getLocale, getT } from "@/lib/i18n/server";
import { getOwnedSite } from "@/lib/sites";
import { markSubmissionRead } from "../../../actions";

export async function generateMetadata() {
  return { title: (await getT())("Μηνύματα") };
}

/** Quick ways for the owner to answer a message: email (with subject), phone call, WhatsApp. */
function ReplyLinks({ email, phone, subject, labels }: { email: string | null; phone: string | null; subject: string; labels: { email: string; call: string; whatsapp: string } }) {
  const digits = (phone ?? "").replace(/[^\d+]/g, "");
  const wa = digits ? (digits.startsWith("+") ? digits.slice(1) : digits.length === 8 ? `357${digits}` : digits.replace(/^00/, "")) : "";
  if (!email && !digits) return null;
  const cls = "inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15 hover:bg-white/15";
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {email ? (
        <a className={cls} href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>
          <Mail className="h-3.5 w-3.5" aria-hidden /> {labels.email}
        </a>
      ) : null}
      {digits ? (
        <a className={cls} href={`tel:${digits}`}>
          <Phone className="h-3.5 w-3.5" aria-hidden /> {labels.call}
        </a>
      ) : null}
      {wa ? (
        <a className={cls} href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
          <MessageCircle className="h-3.5 w-3.5" aria-hidden /> {labels.whatsapp}
        </a>
      ) : null}
    </div>
  );
}

function Section({ icon: Icon, title, children, id }: { icon: typeof Inbox; title: string; children: React.ReactNode; id?: string }) {
  return (
    <Card className="p-6">
      <h2 id={id} className="mb-4 flex items-center gap-2 font-display text-lg font-bold">
        <Icon className="h-5 w-5 text-white/45" /> {title}
      </h2>
      {children}
    </Card>
  );
}

export default async function SiteMessagesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const dateFmt = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short" });
  const user = await requireUser(`/dashboard/sites/${id}/messages`);
  const site = await getOwnedSite(user.id, id, "operate");
  const submissions = await db.select().from(formSubmissions).where(eq(formSubmissions.siteId, site.id)).orderBy(desc(formSubmissions.createdAt)).limit(200);
  const unread = submissions.filter((s) => !s.read).length;
  return (
    <div className="space-y-6">
      {/* Messages */}
      <Section id="messages" icon={Inbox} title={unread ? t("Μηνύματα από τη φόρμα ({n} νέα)", { n: unread }) : t("Μηνύματα από τη φόρμα")}>
        {submissions.length ? (
          <div className="mb-3 flex justify-end">
            <a
              href={`/api/sites/${site.id}/export/messages`}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15 hover:bg-white/15"
            >
              <Download className="h-3.5 w-3.5" /> {t("Εξαγωγή σε Excel (CSV)")}
            </a>
          </div>
        ) : null}
        {submissions.length === 0 ? (
          <p className="text-sm text-white/60">{t("Δεν υπάρχουν μηνύματα ακόμα. Όταν κάποιος συμπληρώσει τη φόρμα επικοινωνίας, θα εμφανιστεί εδώ.")}</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {submissions.map((s) => (
              <li key={s.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 font-semibold [overflow-wrap:anywhere]">
                    {!s.read ? <span className="h-2 w-2 rounded-full bg-purple-400" aria-label={t("Νέο")} /> : null}
                    {s.name || t("Χωρίς όνομα")}
                    {s.kind === "booking" ? (
                      <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-bold text-blue-200 ring-1 ring-blue-400/30">{t("Αίτημα κράτησης")}</span>
                    ) : null}
                    <span className="min-w-0 break-words text-sm font-normal text-white/60 [overflow-wrap:anywhere]">
                      {s.email ? (
                        <a href={`mailto:${s.email}`} className="hover:underline">
                          {s.email}
                        </a>
                      ) : null}
                      {s.phone ? ` · ${s.phone}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/45">
                    {dateFmt.format(s.createdAt)}
                    {!s.read ? (
                      <form action={markSubmissionRead.bind(null, site.id, s.id)}>
                        <button className="font-medium text-violet-brand hover:underline">{t("Σήμανση ως αναγνωσμένο")}</button>
                      </form>
                    ) : null}
                  </div>
                </div>
                {s.data && Object.keys(s.data).length ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {Object.entries(s.data).map(([k, v]) => (
                      <span key={k} className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs ring-1 ring-white/10">
                        <span className="text-white/50">{k}:</span> <span className="font-semibold">{v}</span>
                      </span>
                    ))}
                  </div>
                ) : null}
                {s.message ? <p className="mt-2 whitespace-pre-line text-sm text-white/80">{s.message}</p> : null}
                <ReplyLinks
                  email={s.email}
                  phone={s.phone}
                  subject={`${s.kind === "booking" ? t("Η κράτησή σας") : t("Το μήνυμά σας")} · ${site.name}`}
                  labels={{ email: t("Απάντηση με email"), call: t("Κλήση"), whatsapp: "WhatsApp" }}
                />
              </li>
            ))}
          </ul>
        )}
      </Section>

    </div>
  );
}
