import { requireAdmin } from "@/lib/platform";
import Link from "next/link";
import { desc, gte, inArray, sql } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui";
import { adSpend, db, sites, users } from "@/lib/db";
import { CHANNELS, PAID_CHANNELS, type Channel } from "@/lib/attribution";
import { env } from "@/lib/env";
import { planFor } from "@/lib/plans";
import { TEMPLATES } from "@/templates";
import { deleteAdSpend } from "../actions";
import { LinkBuilder, SpendForm } from "./client";

export const metadata = { title: "Πηγές πελατών" };

const eur = (cents: number) => new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR", maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
const RANGES = [
  { id: "30", label: "30 μέρες", days: 30 },
  { id: "90", label: "3 μήνες", days: 90 },
  { id: "365", label: "12 μήνες", days: 365 },
  { id: "all", label: "Όλα", days: 0 },
];
const label = (c: string | null) => CHANNELS[(c ?? "direct") as Channel] ?? c ?? CHANNELS.direct;

export default async function AdminSources({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const { range = "90" } = await searchParams;
  const r = RANGES.find((x) => x.id === range) ?? RANGES[1];
  // eslint-disable-next-line react-hooks/purity
  const since = r.days ? new Date(Date.now() - r.days * 86_400_000) : null;
  const sinceMonth = since ? since.toISOString().slice(0, 7) : "0000-00";

  const signups = await db
    .select({ id: users.id, channel: users.signupChannel, campaign: sql<string | null>`coalesce(${users.refCode}, ${users.utmCampaign})`, source: users.utmSource })
    .from(users)
    .where(since ? gte(users.createdAt, since) : undefined);
  const ids = signups.map((u) => u.id);
  const paidSites = ids.length
    ? await db
        .select({ userId: sites.userId, plan: sites.plan, interval: sites.billingInterval })
        .from(sites)
        .where(sql`${sites.userId} in ${ids} and ${sites.subscriptionStatus} in ('active','trialing')`)
    : [];
  const mrrByUser = new Map<string, number>();
  for (const s of paidSites) {
    const p = planFor(s.plan);
    mrrByUser.set(s.userId, (mrrByUser.get(s.userId) ?? 0) + (s.interval === "year" ? Math.round(p.yearly / 12) : p.monthly));
  }
  const spendRows = await db.select().from(adSpend).where(gte(adSpend.month, sinceMonth)).orderBy(desc(adSpend.month), desc(adSpend.createdAt));
  const spendByChannel = new Map<string, number>();
  for (const s of spendRows) spendByChannel.set(s.channel, (spendByChannel.get(s.channel) ?? 0) + s.amount);

  type Row = { key: string; signups: number; paying: number; mrr: number; spend: number };
  const group = (keyOf: (u: (typeof signups)[number]) => string) => {
    const m = new Map<string, Row>();
    for (const u of signups) {
      const key = keyOf(u);
      const row = m.get(key) ?? { key, signups: 0, paying: 0, mrr: 0, spend: 0 };
      row.signups++;
      const v = mrrByUser.get(u.id);
      if (v) {
        row.paying++;
        row.mrr += v;
      }
      m.set(key, row);
    }
    return m;
  };
  const byChannel = group((u) => u.channel ?? "direct");
  for (const [ch, amount] of spendByChannel) {
    const row = byChannel.get(ch) ?? { key: ch, signups: 0, paying: 0, mrr: 0, spend: 0 };
    row.spend = amount;
    byChannel.set(ch, row);
  }
  const channelRows = [...byChannel.values()].sort((a, b) => b.paying - a.paying || b.signups - a.signups);
  const campaignRows = [...group((u) => (u.campaign ? `${label(u.channel)} · ${u.campaign}` : "")).values()].filter((x) => x.key).sort((a, b) => b.signups - a.signups).slice(0, 20);

  const total = channelRows.reduce((a, x) => ({ signups: a.signups + x.signups, paying: a.paying + x.paying, mrr: a.mrr + x.mrr, spend: a.spend + x.spend }), { signups: 0, paying: 0, mrr: 0, spend: 0 });
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "–");
  const per = (spend: number, n: number) => (spend && n ? eur(Math.round(spend / n)) : spend ? "κανένας ακόμα" : "–");
  const months = (spend: number, mrr: number) => (spend && mrr ? `${(spend / mrr).toFixed(1)} μήνες` : "–");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Πηγές πελατών</h1>
          <p className="mt-1 text-white/65">Από πού έρχονται οι εγγραφές, πόσοι πληρώνουν και πόσο κόστισε ο καθένας.</p>
        </div>
        <nav aria-label="Περίοδος" className="flex gap-1.5">
          {RANGES.map((x) => (
            <Link key={x.id} href={`/admin/sources?range=${x.id}`} aria-current={x.id === r.id ? "page" : undefined} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 ${x.id === r.id ? "bg-navy text-snow ring-white" : "text-white/75 ring-white/15 hover:bg-white/10"}`}>
              {x.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { l: "Εγγραφές", v: String(total.signups) },
          { l: "Έγιναν πελάτες", v: String(total.paying), h: `${pct(total.paying, total.signups)} των εγγραφών` },
          { l: "Δαπάνη διαφήμισης", v: eur(total.spend) },
          { l: "Κόστος ανά πελάτη", v: per(total.spend, total.paying), h: `ξεχρεώνει σε ${months(total.spend, total.mrr)}` },
        ].map((s) => (
          <Card key={s.l} className="p-5">
            <p className="text-sm text-white/60">{s.l}</p>
            <p className="mt-2 font-display text-3xl font-bold tracking-[-0.03em]">{s.v}</p>
            {s.h ? <p className="mt-1 text-xs text-white/50">{s.h}</p> : null}
          </Card>
        ))}
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <caption className="px-5 pt-5 text-left font-display text-lg font-bold">Ανά κανάλι</caption>
          <thead className="border-b border-white/10 text-left text-white/50">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Κανάλι</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Εγγραφές</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Πελάτες</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Μετατροπή</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Έσοδα / μήνα</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Δαπάνη</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Κόστος ανά πελάτη</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Ξεχρεώνει σε</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {channelRows.length ? (
              channelRows.map((x) => (
                <tr key={x.key}>
                  <th scope="row" className="px-5 py-3 text-left font-semibold">{label(x.key)}</th>
                  <td className="px-5 py-3 text-right">{x.signups}</td>
                  <td className="px-5 py-3 text-right">{x.paying}</td>
                  <td className="px-5 py-3 text-right text-white/70">{pct(x.paying, x.signups)}</td>
                  <td className="px-5 py-3 text-right">{eur(x.mrr)}</td>
                  <td className="px-5 py-3 text-right text-white/70">{x.spend ? eur(x.spend) : "–"}</td>
                  <td className="px-5 py-3 text-right font-semibold">{per(x.spend, x.paying)}</td>
                  <td className="px-5 py-3 text-right text-white/70">{months(x.spend, x.mrr)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-5 py-8 text-center text-white/60">Καμία εγγραφή σε αυτή την περίοδο.</td>
              </tr>
            )}
          </tbody>
        </table>
        <p className="px-5 pb-5 text-xs text-white/50">
          Όσοι γράφτηκαν πριν ξεκινήσει η καταγραφή φαίνονται ως «Απευθείας». «Ξεχρεώνει σε» = πόσοι μήνες συνδρομών καλύπτουν τη δαπάνη.
        </p>
      </Card>

      {campaignRows.length ? (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="px-5 pt-5 text-left font-display text-lg font-bold">Ανά καμπάνια ή συνεργάτη</caption>
            <thead className="border-b border-white/10 text-left text-white/50">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Καμπάνια</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Εγγραφές</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Πελάτες</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Έσοδα / μήνα</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {campaignRows.map((x) => (
                <tr key={x.key}>
                  <th scope="row" className="px-5 py-3 text-left font-semibold">{x.key}</th>
                  <td className="px-5 py-3 text-right">{x.signups}</td>
                  <td className="px-5 py-3 text-right">{x.paying}</td>
                  <td className="px-5 py-3 text-right">{eur(x.mrr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold">Σύνδεσμος για διαφήμιση ή συνεργάτη</h2>
          <p className="mb-4 mt-1 text-sm text-white/65">Βάλτε αυτόν τον σύνδεσμο στη διαφήμιση ή δώστε τον στον συνεργάτη, ώστε οι εγγραφές να μετρηθούν στη σωστή πηγή.</p>
          <LinkBuilder appUrl={env.appUrl} templates={TEMPLATES.map((t) => ({ id: t.id, name: t.name }))} />
        </Card>
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold">Δαπάνες διαφήμισης</h2>
          <p className="mb-4 mt-1 text-sm text-white/65">Γράψτε τι πληρώσατε κάθε μήνα (π.χ. από το Meta Ads Manager), για να βγαίνει το κόστος ανά πελάτη.</p>
          <SpendForm channels={PAID_CHANNELS.map((c) => ({ id: c, label: CHANNELS[c] }))} month={new Date().toISOString().slice(0, 7)} />
          {spendRows.length ? (
            <ul className="mt-4 divide-y divide-white/10 text-sm">
              {spendRows.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="font-semibold">{s.month}</span> · {label(s.channel)}
                    {s.note ? <span className="text-white/55"> · {s.note}</span> : null}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <b>{eur(s.amount)}</b>
                    <form action={deleteAdSpend.bind(null, s.id)}>
                      <button aria-label={`Διαγραφή δαπάνης ${s.month} ${label(s.channel)}`} className="rounded-lg p-1.5 text-white/55 hover:bg-white/10 hover:text-red-300">
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </form>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
