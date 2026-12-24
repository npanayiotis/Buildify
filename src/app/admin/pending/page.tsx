import { requireAdmin } from "@/lib/platform";
import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, CalendarX, CreditCard, Handshake, LifeBuoy, ServerCrash } from "lucide-react";
import { Card } from "@/components/ui";
import { pendingItems } from "@/lib/admin";

export const metadata = { title: "Εκκρεμότητες" };

const eur = (cents: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" }).format(cents / 100);

function Group({ id, icon: Icon, title, hint, count, children }: { id: string; icon: typeof AlertTriangle; title: string; hint: string; count: number; children: ReactNode }) {
  return (
    <Card className="p-6">
      <section aria-labelledby={id}>
        <div className="flex items-start gap-3">
          <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${count ? "text-amber-300" : "text-white/35"}`} aria-hidden />
          <div className="min-w-0 flex-1">
            <h2 id={id} className="font-display text-lg font-bold">
              {title} <span className="text-white/50">({count})</span>
            </h2>
            <p className="text-sm text-white/60">{hint}</p>
          </div>
        </div>
        {count ? <ul className="mt-4 divide-y divide-white/10 text-sm">{children}</ul> : <p className="mt-4 text-sm text-emerald-300">Τίποτα εδώ.</p>}
      </section>
    </Card>
  );
}

function Row({ main, sub, action }: { main: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <div className="font-semibold">{main}</div>
        {sub ? <div className="text-white/60">{sub}</div> : null}
      </div>
      {action}
    </li>
  );
}

const btn = "shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15";

export default async function AdminPending() {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const p = await pendingItems();
  const fmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium" });
  const mail = (to: string, subject: string) => `mailto:${to}?subject=${encodeURIComponent(subject)}`;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Εκκρεμότητες</h1>
        <p className="mt-2 text-white/65">{p.total ? `${p.total} πράγματα περιμένουν κάποια ενέργεια.` : "Όλα είναι εντάξει."}</p>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Group id="g-overdue" icon={CreditCard} title="Καθυστερημένες συνδρομές" hint="Η κάρτα απορρίφθηκε. Το Stripe ξαναδοκιμάζει και ο ιδιοκτήτης έχει ειδοποιηθεί. Αν δεν πληρωθεί, το site κλείνει." count={p.overdue.length}>
          {p.overdue.map(({ site, email, name }) => (
            <Row
              key={site.id}
              main={site.name}
              sub={`${name || email} · ${email}`}
              action={<a href={mail(email, `Η συνδρομή για το ${site.name}`)} className={btn}>Email</a>}
            />
          ))}
        </Group>
        <Group id="g-failed-pay" icon={AlertTriangle} title="Αποτυχημένες πληρωμές (30 μέρες)" hint="Χρεώσεις συνδρομής που δεν πέρασαν." count={p.failedPayments.length}>
          {p.failedPayments.map((x) => (
            <Row key={x.id} main={`${eur(x.amount)} · ${fmt.format(x.createdAt)}`} sub={x.email ?? "—"} action={<Link href="/admin/payments?status=failed" className={btn}>Πληρωμές</Link>} />
          ))}
        </Group>
        <Group id="g-ending" icon={CalendarX} title="Sites που κλείνουν σύντομα" hint="Ο ιδιοκτήτης ακύρωσε. Το site μένει online μέχρι το τέλος της περιόδου (επόμενες 14 μέρες)." count={p.ending.length}>
          {p.ending.map(({ site, email }) => (
            <Row
              key={site.id}
              main={site.name}
              sub={`${email} · κλείνει ${site.currentPeriodEnd ? fmt.format(site.currentPeriodEnd) : "σύντομα"}`}
              action={<a href={mail(email, `Το ${site.name} κλείνει σύντομα`)} className={btn}>Email</a>}
            />
          ))}
        </Group>
        <Group id="g-publish" icon={ServerCrash} title="Σφάλματα δημοσίευσης" hint="Sites που δεν ανέβηκαν. Συνήθως λείπει το VERCEL_TOKEN ή υπάρχει πρόβλημα με το domain." count={p.failedPublish.length}>
          {p.failedPublish.map(({ site, email }) => (
            <Row key={site.id} main={site.name} sub={site.lastDeployError ? site.lastDeployError.slice(0, 140) : email} action={<Link href={`/admin/sites?q=${encodeURIComponent(site.slug)}`} className={btn}>Site</Link>} />
          ))}
        </Group>
        <Group id="g-tickets" icon={LifeBuoy} title="Ανοιχτά αιτήματα υποστήριξης" hint="Πελάτες που περιμένουν απάντηση." count={p.tickets.length}>
          {p.tickets.map((x) => (
            <Row key={x.id} main={x.subject} sub={`${x.name || x.email} · ${fmt.format(x.createdAt)}`} action={<Link href={`/admin/support/${x.id}`} className={btn}>Απάντηση</Link>} />
          ))}
        </Group>
        <Group id="g-leads" icon={Handshake} title="Νέα αιτήματα πελατών" hint="Θέλουν να τους φτιάξουμε το site ή έχουν ερώτηση πώλησης." count={p.newLeads.length}>
          {p.newLeads.map((x) => (
            <Row key={x.id} main={x.business || x.name} sub={`${x.name} · ${x.email} · ${fmt.format(x.createdAt)}`} action={<Link href="/admin/leads" className={btn}>Άνοιγμα</Link>} />
          ))}
        </Group>
      </div>
    </div>
  );
}
