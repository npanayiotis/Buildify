import { intlLocale } from "@/lib/i18n";
import { desc, eq } from "drizzle-orm";
import { LifeBuoy } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db, sites, supportTickets } from "@/lib/db";
import { getLocale, getT } from "@/lib/i18n/server";
import { NewTicketForm, TicketReplyForm } from "./client";

export async function generateMetadata() {
  return { title: (await getT())("Υποστήριξη") };
}

export default async function SupportPage() {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const user = await requireUser("/dashboard/support");
  const [tickets, mySites] = await Promise.all([
    db.select().from(supportTickets).where(eq(supportTickets.userId, user.id)).orderBy(desc(supportTickets.updatedAt)),
    db.select({ id: sites.id, name: sites.name }).from(sites).where(eq(sites.userId, user.id)),
  ]);
  const fmt = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short" });
  const status = (s: string) =>
    s === "answered" ? <Badge color="green">{t("Απαντήθηκε")}</Badge> : s === "closed" ? <Badge color="gray">{t("Έκλεισε")}</Badge> : <Badge color="yellow">{t("Σε αναμονή")}</Badge>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="flex items-center gap-3 font-display text-3xl font-bold tracking-[-0.04em]">
          <LifeBuoy className="h-7 w-7 text-violet-brand" aria-hidden /> {t("Υποστήριξη")}
        </h1>
        <p className="mt-1 text-white/60">{t("Γράψτε μας για οτιδήποτε χρειάζεστε. Απαντάμε συνήθως μέσα σε μία εργάσιμη μέρα, εδώ και με email.")}</p>
      </div>

      <NewTicketForm sites={mySites} />

      <section aria-labelledby="my-tickets" className="space-y-4">
        <h2 id="my-tickets" className="font-display text-xl font-bold">
          {t("Τα αιτήματά μου")}
        </h2>
        {tickets.length === 0 ? (
          <p className="text-white/60">{t("Δεν έχετε στείλει αιτήματα ακόμα.")}</p>
        ) : (
          tickets.map((tk) => (
            <Card key={tk.id} className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold">{tk.subject}</h3>
                {status(tk.status)}
              </div>
              <ol className="mt-4 space-y-3">
                {tk.messages.map((m, i) => (
                  <li key={i} className={m.from === "admin" ? "rounded-xl bg-purple-500/10 p-4 ring-1 ring-purple-400/25" : "rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10"}>
                    <p className="mb-1 text-xs font-semibold text-white/50">
                      {m.from === "admin" ? t("Ομάδα Syrvane") : t("Εσείς")} · {fmt.format(new Date(m.at))}
                    </p>
                    <p className="whitespace-pre-line text-sm text-white/85">{m.text}</p>
                  </li>
                ))}
              </ol>
              {tk.status !== "closed" ? <TicketReplyForm ticketId={tk.id} /> : null}
            </Card>
          ))
        )}
      </section>
    </div>
  );
}
