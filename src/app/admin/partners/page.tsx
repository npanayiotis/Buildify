import { requireAdmin } from "@/lib/platform";
import { desc, eq, inArray } from "drizzle-orm";
import { Badge, Card } from "@/components/ui";
import { db, partnerCommissions, partners, users } from "@/lib/db";
import { MIN_PAYOUT, paidOn, partnerSummary } from "@/lib/partners";
import { setPartnerStatus, voidCommission } from "../actions";
import { PayAllButton, PayoutButton, StripePayButton } from "./client";
import { env } from "@/lib/env";

export const metadata = { title: "Συνεργάτες · Admin" };

const eur = new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" });
const day = new Intl.DateTimeFormat("el-GR", { day: "numeric", month: "short", year: "numeric" });

/** Partners, what they earned, and the monthly transfers. */
export default async function AdminPartners() {
  // Checked here as well as in the layout: Next.js can render a page without its layout.
  await requireAdmin();
  const list = await db.select({ p: partners, email: users.email, name: users.name }).from(partners).innerJoin(users, eq(users.id, partners.userId)).orderBy(desc(partners.createdAt));
  const rows = await Promise.all(list.map(async (r) => ({ ...r, s: await partnerSummary(r.p) })));
  const recent = await db.select().from(partnerCommissions).orderBy(desc(partnerCommissions.availableAt)).limit(40);
  const names = new Map(list.map((r) => [r.p.id, r.name || r.email]));
  const referred = recent.length
    ? new Map((await db.select({ id: users.id, email: users.email }).from(users).where(inArray(users.id, recent.map((c) => c.referredUserId ?? "")))).map((u) => [u.id, u.email]))
    : new Map<string, string>();
  const now = new Date();
  const due = rows.filter((r) => r.s.payable >= MIN_PAYOUT);
  const stripeOn = Boolean(env.stripeSecretKey);
  const viaStripe = due.filter((r) => r.p.stripeAccountId && r.p.stripeReady);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-0.04em]">Συνεργάτες</h1>
        <p className="mt-1 text-white/60">
          20% από κάθε πληρωμή συνδρομής (χωρίς ΦΠΑ) των πελατών που έφεραν. Τα ποσά γίνονται «προς πληρωμή» 30 μέρες μετά την πληρωμή. Όταν φτάσουν τα {eur.format(MIN_PAYOUT / 100)}: όσοι έχουν συνδέσει Stripe πληρώνονται με ένα κουμπί, οι υπόλοιποι με μεταφορά στο IBAN τους και «Πλήρωσα».
        </p>
      </div>

      {due.length ? (
        <Card className="p-5 ring-1 ring-emerald-400/30">
          <p className="font-semibold">Για πληρωμή αυτόν τον μήνα: {eur.format(due.reduce((a, r) => a + r.s.payable, 0) / 100)} σε {due.length} συνεργάτες</p>
          {stripeOn ? (
            <div className="mt-3">
              <PayAllButton count={viaStripe.length} amount={eur.format(viaStripe.reduce((a, r) => a + r.s.payable, 0) / 100)} />
              {due.length > viaStripe.length ? <p className="mt-2 text-xs text-white/60">{due.length - viaStripe.length} χωρίς Stripe: πλήρωσέ τους με μεταφορά στο IBAN και «Πλήρωσα».</p> : null}
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-white/10 text-white/60">
            <tr>
              <th className="px-4 py-3 font-medium">Συνεργάτης</th>
              <th className="px-4 py-3 font-medium">Κωδικός</th>
              <th className="px-4 py-3 font-medium">Εγγραφές</th>
              <th className="px-4 py-3 font-medium">Πληρώνουν</th>
              <th className="px-4 py-3 font-medium">Αναμονή</th>
              <th className="px-4 py-3 font-medium">Προς πληρωμή</th>
              <th className="px-4 py-3 font-medium">Πληρώθηκαν</th>
              <th className="px-4 py-3 font-medium">Πληρωμή</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length ? (
              rows.map(({ p, email, name, s }) => (
                <tr key={p.id} className="align-top">
                  <td className="px-4 py-3">
                    <div className="font-semibold">{name || email}</div>
                    <div className="text-xs text-white/55">{email}</div>
                    {p.status !== "active" ? <Badge color="yellow">Σε παύση</Badge> : null}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{p.code}</td>
                  <td className="px-4 py-3">{s.signups}</td>
                  <td className="px-4 py-3">{s.paying}</td>
                  <td className="px-4 py-3">{eur.format(s.waiting / 100)}</td>
                  <td className="px-4 py-3 font-semibold">{eur.format(s.payable / 100)}</td>
                  <td className="px-4 py-3">{eur.format(s.paid / 100)}</td>
                  <td className="px-4 py-3 text-xs">
                    {p.stripeAccountId ? (
                      <div className="mb-1">{p.stripeReady ? <Badge color="green">Stripe έτοιμο</Badge> : <Badge color="yellow">Stripe σε εξέλιξη</Badge>}</div>
                    ) : null}
                    {p.payoutIban ? (
                      <>
                        <div className="font-mono">{p.payoutIban}</div>
                        <div className="text-white/55">{p.payoutName}</div>
                      </>
                    ) : p.stripeAccountId ? null : (
                      <span className="text-amber-300">Δεν έχει δώσει</span>
                    )}
                  </td>
                  <td className="space-y-2 px-4 py-3">
                    {stripeOn && s.payable >= MIN_PAYOUT && p.stripeAccountId && p.stripeReady ? <StripePayButton partnerId={p.id} amount={eur.format(s.payable / 100)} /> : null}
                    {s.payable >= MIN_PAYOUT && p.payoutIban ? <PayoutButton partnerId={p.id} amount={eur.format(s.payable / 100)} /> : null}
                    <form action={setPartnerStatus.bind(null, p.id, p.status === "active" ? "paused" : "active")}>
                      <button className="text-xs text-white/60 hover:text-white">{p.status === "active" ? "Παύση" : "Επανενεργοποίηση"}</button>
                    </form>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-white/60">
                  Δεν υπάρχουν συνεργάτες ακόμα. Στείλε σε λογιστές και τυπογραφεία τη σελίδα /partners.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      <section>
        <h2 className="mb-3 font-display text-xl font-bold">Τελευταίες προμήθειες</h2>
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-white/10 text-white/60">
              <tr>
                <th className="px-4 py-3 font-medium">Ημερομηνία πληρωμής</th>
                <th className="px-4 py-3 font-medium">Συνεργάτης</th>
                <th className="px-4 py-3 font-medium">Πελάτης</th>
                <th className="px-4 py-3 font-medium">Πληρωμή χωρίς ΦΠΑ</th>
                <th className="px-4 py-3 font-medium">Προμήθεια</th>
                <th className="px-4 py-3 font-medium">Κατάσταση</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {recent.length ? (
                recent.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-2.5">{day.format(paidOn(c))}</td>
                    <td className="px-4 py-2.5">{names.get(c.partnerId) ?? "-"}</td>
                    <td className="px-4 py-2.5 text-white/75">{(c.referredUserId && referred.get(c.referredUserId)) || "-"}</td>
                    <td className="px-4 py-2.5">{eur.format(c.base / 100)}</td>
                    <td className="px-4 py-2.5 font-semibold">{eur.format(c.amount / 100)}</td>
                    <td className="px-4 py-2.5">
                      {c.status === "paid" ? (
                        <Badge color="green">Πληρώθηκε</Badge>
                      ) : c.status === "void" ? (
                        <Badge color="gray">Ακυρώθηκε</Badge>
                      ) : c.amount < 0 ? (
                        <Badge color="gray">Επιστροφή χρημάτων: αφαιρείται από την επόμενη πληρωμή</Badge>
                      ) : (
                        <div className="flex items-center gap-3">
                          <Badge color={c.availableAt <= now ? "blue" : "yellow"}>{c.availableAt <= now ? "Προς πληρωμή" : `Αναμονή έως ${day.format(c.availableAt)}`}</Badge>
                          <form action={voidCommission.bind(null, c.id)}>
                            <button className="text-xs text-red-300 hover:underline">Ακύρωση</button>
                          </form>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-white/60">
                    Δεν υπάρχουν προμήθειες ακόμα. Δημιουργούνται αυτόματα όταν πληρωθεί μια συνδρομή πελάτη συνεργάτη.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </section>
    </div>
  );
}
