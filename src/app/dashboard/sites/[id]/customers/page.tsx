import { intlLocale } from "@/lib/i18n";
import { Download, Mail, Phone, Search, Users } from "lucide-react";
import { Card } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { siteCustomers } from "@/lib/customers";
import { getLocale, getT } from "@/lib/i18n/server";
import { getOwnedSite } from "@/lib/sites";

export async function generateMetadata() {
  return { title: (await getT())("Πελάτες") };
}

/** Everyone who booked, ordered or wrote, in one list: built from what the business already has, nothing to enter by hand. */
export default async function CustomersPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string }> }) {
  const { id } = await params;
  const q = ((await searchParams).q ?? "").trim().toLowerCase().slice(0, 80);
  const user = await requireUser(`/dashboard/sites/${id}/customers`);
  const site = await getOwnedSite(user.id, id, "manage");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const loc = intlLocale(locale);
  const all = await siteCustomers(site.id);
  const list = q ? all.filter((c) => [c.name, c.email, c.phone].some((v) => v.toLowerCase().includes(q))) : all;
  const money = new Intl.NumberFormat(loc, { style: "currency", currency: "EUR" });
  const day = new Intl.DateTimeFormat(loc, { day: "numeric", month: "short", year: "numeric" });
  const returning = all.filter((c) => c.bookings + c.orders > 1).length;
  const spent = all.reduce((a, c) => a + c.spent, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em]">{t("Πελάτες")}</h2>
          <p className="mt-1 max-w-2xl text-slate-ink">{t("Όσοι έκλεισαν ραντεβού, αγόρασαν ή σας έγραψαν, σε μία λίστα. Γεμίζει μόνη της.")}</p>
        </div>
        <a href={`/api/sites/${site.id}/export/customers`} className="inline-flex items-center gap-2 rounded-xl bg-snow px-4 py-2.5 text-sm font-semibold text-navy ring-1 ring-inset ring-hair hover:bg-paper">
          <Download className="h-4 w-4" aria-hidden /> {t("Εξαγωγή σε Excel (CSV)")}
        </a>
      </div>

      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-hair bg-hair sm:grid-cols-3">
        {[
          { l: t("Πελάτες"), v: String(all.length) },
          { l: t("Ξαναήρθαν"), v: String(returning) },
          { l: t("Αγορές από το e-shop"), v: money.format(spent / 100) },
        ].map((x) => (
          <div key={x.l} className="bg-snow p-5">
            <dt className="text-sm text-slate-ink">{x.l}</dt>
            <dd className="tabular mt-1 font-display text-2xl font-bold">{x.v}</dd>
          </div>
        ))}
      </dl>

      <form role="search" className="flex max-w-md gap-2">
        <label htmlFor="q" className="sr-only">
          {t("Αναζήτηση πελάτη")}
        </label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-ink" aria-hidden />
          <input id="q" name="q" defaultValue={q} placeholder={t("Όνομα, email ή τηλέφωνο")} className="w-full rounded-xl border border-hair bg-snow py-2.5 pl-9 pr-3 text-sm outline-none focus:border-violet-brand focus:ring-4 focus:ring-violet-brand/15" />
        </div>
        <button className="rounded-xl bg-navy px-4 text-sm font-semibold text-snow hover:opacity-90">{t("Αναζήτηση")}</button>
      </form>

      {list.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-14 text-center">
          <Users className="h-8 w-8 text-violet-brand" aria-hidden />
          <p className="mt-3 font-semibold">{q ? t("Δεν βρέθηκε πελάτης.") : t("Δεν υπάρχουν ακόμα πελάτες.")}</p>
          {!q ? <p className="mt-1 max-w-sm text-sm text-slate-ink">{t("Μόλις κάποιος κλείσει ραντεβού, αγοράσει ή σας γράψει, θα εμφανιστεί εδώ.")}</p> : null}
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-hair text-left text-xs text-slate-ink">
                <th scope="col" className="px-5 py-3 font-semibold">{t("Πελάτης")}</th>
                <th scope="col" className="px-3 py-3 text-right font-semibold">{t("Ραντεβού")}</th>
                <th scope="col" className="px-3 py-3 text-right font-semibold">{t("Παραγγελίες")}</th>
                <th scope="col" className="px-3 py-3 text-right font-semibold">{t("Αγορές")}</th>
                <th scope="col" className="px-3 py-3 text-right font-semibold">{t("Μηνύματα")}</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">{t("Τελευταία φορά")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hair">
              {list.slice(0, 300).map((c) => (
                <tr key={c.key} className="hover:bg-paper">
                  <td className="px-5 py-3">
                    <div className="font-medium">{c.name || t("Χωρίς όνομα")}</div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-ink">
                      {c.email ? (
                        <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1 hover:text-violet-deep">
                          <Mail className="h-3 w-3" aria-hidden /> {c.email}
                        </a>
                      ) : null}
                      {c.phone ? (
                        <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 hover:text-violet-deep">
                          <Phone className="h-3 w-3" aria-hidden /> {c.phone}
                        </a>
                      ) : null}
                    </div>
                  </td>
                  <td className="tabular px-3 py-3 text-right">{c.bookings || "—"}</td>
                  <td className="tabular px-3 py-3 text-right">{c.orders || "—"}</td>
                  <td className="tabular px-3 py-3 text-right">{c.spent ? money.format(c.spent / 100) : "—"}</td>
                  <td className="tabular px-3 py-3 text-right">{c.messages || "—"}</td>
                  <td className="tabular px-5 py-3 text-right text-slate-ink">{day.format(c.last)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length > 300 ? <p className="border-t border-hair px-5 py-3 text-xs text-slate-ink">{t("Εμφανίζονται οι 300 πιο πρόσφατοι. Για όλους, κάντε εξαγωγή.")}</p> : null}
        </Card>
      )}
    </div>
  );
}
