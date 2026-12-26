import { intlLocale } from "@/lib/i18n";
import { Handshake } from "lucide-react";
import { Badge, Button, Card, Label } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { getLocale, getT } from "@/lib/i18n/server";
import { HOLD_DAYS, MIN_PAYOUT, paidOn, partnerOf, partnerSummary, publicPartnerName, recentCommissions } from "@/lib/partners";
import { CopyLink, DisplayNameForm, JoinForm, PayoutForm, ShareText } from "./client";
import { PLANS } from "@/lib/plans";
import { connectPartnerStripe, openPartnerStripe } from "./actions";
import { PARTNER_COUNTRIES, syncPartnerStripe } from "@/lib/partner-payouts";

export async function generateMetadata() {
  return { title: (await getT())("Πρόγραμμα συνεργατών") };
}

/** The partner's own page: their link, who signed up through it, what they earned and where it is paid. */
export default async function PartnerPage({ searchParams }: { searchParams: Promise<{ stripe?: string }> }) {
  const user = await requireUser("/dashboard/partner");
  const back = (await searchParams).stripe;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const partner = await partnerOf(user.id);
  const money = new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency: "EUR" });
  const date = new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" });

  if (!partner) {
    return (
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-bold tracking-[-0.04em]">
            <Handshake className="h-7 w-7 text-violet-brand" aria-hidden /> {t("Πρόγραμμα συνεργατών")}
          </h1>
          <p className="mt-2 text-white/70">{t("Προτείνετε τη Syrvane σε πελάτες και γνωστούς σας και κερδίστε 20% από κάθε μηνιαία ή ετήσια πληρωμή τους, για όσο μένουν συνδρομητές.")}</p>
        </div>
        <Card className="p-6">
          <ul className="space-y-2 text-sm text-white/80">
            <li>✓ {t("Παίρνετε έναν προσωπικό σύνδεσμο. Όποιος γραφτεί από αυτόν μετράει για εσάς.")}</li>
            <li>✓ {t("20% από κάθε πληρωμή συνδρομής, χωρίς ΦΠΑ, για όσο πληρώνει ο πελάτης.")}</li>
            <li>✓ {t("Πληρωμή με τραπεζική μεταφορά μία φορά τον μήνα, όταν το υπόλοιπο φτάσει τα {min}.", { min: money.format(MIN_PAYOUT / 100) })}</li>
            <li>✓ {t("Βλέπετε εδώ, σε πραγματικό χρόνο, εγγραφές, πελάτες και κέρδη.")}</li>
          </ul>
          <div className="mt-6 border-t border-white/10 pt-6">
            <JoinForm />
          </div>
        </Card>
      </div>
    );
  }

  // Back from Stripe's sign-up: read the account's state right away rather than waiting for the webhook.
  const stripeOn = Boolean(env.stripeSecretKey);
  const stripeReady = stripeOn && partner.stripeAccountId && back ? await syncPartnerStripe(partner).catch(() => partner.stripeReady) : partner.stripeReady;
  const s = await partnerSummary(partner);
  const shownName = publicPartnerName(partner, user.name);
  const price = PLANS.basic.price;
  const rows = await recentCommissions(partner.id, 30);
  const home = `${env.appUrl}/?ref=${partner.code}`;
  const now = new Date();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-bold tracking-[-0.04em]">
            <Handshake className="h-7 w-7 text-violet-brand" aria-hidden /> {t("Πρόγραμμα συνεργατών")}
          </h1>
          <p className="mt-1 text-white/60">{t("Κερδίζετε {rate}% από κάθε πληρωμή των πελατών που φέρνετε.", { rate: partner.rate })}</p>
        </div>
        {partner.status !== "active" ? <Badge color="yellow">{t("Σε παύση")}</Badge> : null}
      </div>

      <Card className="space-y-4 p-6">
        <h2 className="font-display text-lg font-bold">{t("Ο σύνδεσμός σας")}</h2>
        <CopyLink value={home} label={t("Ο σύνδεσμός σας")} />
        <p className="text-sm text-white/60">
          {t("Μπορείτε να βάλετε τον κωδικό σας σε οποιαδήποτε σελίδα μας, π.χ. {example}. Μετράει στην ίδια επίσκεψη, και για 90 μέρες αν ο επισκέπτης επιτρέψει να το θυμόμαστε.", { example: `${env.appUrl}/for/kommotiria?ref=${partner.code}` })}
        </p>
        <div className="border-t border-white/10 pt-4">
          <p className="mb-3 text-sm text-white/70">
            {t("Όποιος ανοίξει τον σύνδεσμό σας βλέπει ένα μικρό μήνυμα «Σας το συστήνει: {name}». Ο κόσμος εμπιστεύεται περισσότερο κάτι που του πρότεινε δικός του άνθρωπος.", { name: shownName ?? "…" })}
          </p>
          <DisplayNameForm value={partner.displayName ?? ""} fallback={publicPartnerName({ displayName: null }, user.name) ?? t("π.χ. Λογιστικό Γραφείο Κ.")} />
        </div>
      </Card>

      <Card className="space-y-5 p-6">
        <div>
          <h2 className="font-display text-lg font-bold">{t("Υλικό για να το μοιραστείτε")}</h2>
          <p className="mt-1 text-sm text-white/60">{t("Έτοιμα κείμενα με τον σύνδεσμό σας ήδη μέσα, και QR code για να το τυπώσετε.")}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="space-y-3">
            <ShareText channel="email" title={t("Email στους πελάτες σας")} subject={t("Ιστοσελίδα για την επιχείρησή σας, από {price} τον μήνα", { price })} text={t("Καλησπέρα,\n\nΓια όσους δεν έχετε ακόμα ιστοσελίδα, σας προτείνω τη Syrvane. Διαλέγετε έτοιμο σχέδιο για τον κλάδο σας, γράφετε τα στοιχεία σας και η σελίδα είναι έτοιμη σε λίγα λεπτά, χωρίς προγραμματιστή. Τα πακέτα ξεκινούν από {price} τον μήνα, με κρατήσεις και e-shop αν τα χρειάζεστε, και τη δοκιμάζετε δωρεάν για 7 μέρες.\n\nΞεκινήστε εδώ: {link}\n\nΜε εκτίμηση,\n{name}\n\nΥ.Γ. Είμαι συνεργάτης της Syrvane και παίρνω προμήθεια αν γραφτείτε από τον σύνδεσμο. Για εσάς η τιμή είναι η ίδια.", { price, link: home, name: shownName ?? "" })} />
            <ShareText channel="post" title={t("Post για Facebook, Instagram ή LinkedIn")} text={t("Η επιχείρησή σας δεν έχει ακόμα ιστοσελίδα; Με τη Syrvane φτιάχνετε μόνοι σας επαγγελματική σελίδα σε λίγα λεπτά, από {price} τον μήνα. Δοκιμάστε τη δωρεάν για 7 μέρες: {link} #συνεργασία (είμαι συνεργάτης της Syrvane)", { price, link: home })} />
            <ShareText channel="whatsapp" title={t("Μήνυμα για WhatsApp ή Viber")} text={t("Γεια! Αν θέλεις ιστοσελίδα για την επιχείρηση, δες αυτό: τη φτιάχνεις μόνος σου σε λίγα λεπτά, από {price} τον μήνα, και τη δοκιμάζεις δωρεάν 7 μέρες. {link} (Είμαι συνεργάτης τους, να ξέρεις.)", { price, link: home })} />
          </div>
          <div className="syr-paper rounded-xl bg-snow p-4 text-center text-neutral-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/api/partner/qr?format=svg" alt={t("QR code με τον σύνδεσμό σας")} width={208} height={208} className="mx-auto h-52 w-52" />
            <p className="mt-2 text-xs text-neutral-600">{t("Για κάρτες, πάγκο, βιτρίνα ή αποδείξεις.")}</p>
            <div className="mt-3 flex justify-center gap-2 text-sm font-semibold">
              <a href="/api/partner/qr?format=png&download=1" className="rounded-lg bg-neutral-900 px-3 py-1.5 text-white hover:bg-neutral-700">PNG</a>
              <a href="/api/partner/qr?format=svg&download=1" className="rounded-lg px-3 py-1.5 ring-1 ring-neutral-300 hover:bg-neutral-100">SVG</a>
            </div>
          </div>
        </div>
      </Card>

      <section aria-label={t("Σύνοψη")} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          [t("Εγγραφές"), String(s.signups)],
          [t("Πελάτες που πληρώνουν"), String(s.paying)],
          [t("Σε αναμονή"), money.format(s.waiting / 100)],
          [t("Προς πληρωμή"), money.format(s.payable / 100)],
          [t("Έχουν πληρωθεί"), money.format(s.paid / 100)],
        ].map(([label, value]) => (
          <Card key={label} className="p-5">
            <p className="text-sm text-white/60">{label}</p>
            <p className="mt-1 font-display text-2xl font-bold">{value}</p>
          </Card>
        ))}
      </section>
      <p className="-mt-2 text-xs text-white/55">
        {t("Κάθε ποσό μένει «σε αναμονή» {days} μέρες από την πληρωμή του πελάτη, για την περίπτωση επιστροφής χρημάτων. Μετά γίνεται «προς πληρωμή».", { days: HOLD_DAYS })}
      </p>

      <Card className="p-6">
        <h2 className="mb-4 font-display text-lg font-bold">{t("Τα κέρδη σας")}</h2>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-white/60">
                <tr>
                  <th className="py-2 font-medium">{t("Ημερομηνία πληρωμής")}</th>
                  <th className="py-2 font-medium">{t("Ποσό πελάτη (χωρίς ΦΠΑ)")}</th>
                  <th className="py-2 font-medium">{t("Το μερίδιό σας")}</th>
                  <th className="py-2 font-medium">{t("Κατάσταση")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5">{date.format(paidOn(r))}</td>
                    <td className="py-2.5">{money.format(r.base / 100)}</td>
                    <td className="py-2.5 font-semibold">{money.format(r.amount / 100)}</td>
                    <td className="py-2.5">
                      {r.status === "paid" ? (
                        <Badge color="green">{t("Πληρώθηκε")}</Badge>
                      ) : r.status === "void" ? (
                        <Badge color="gray">{t("Ακυρώθηκε")}</Badge>
                      ) : r.amount < 0 ? (
                        <Badge color="gray">{t("Επιστροφή χρημάτων: αφαιρείται από την επόμενη πληρωμή")}</Badge>
                      ) : r.availableAt <= now ? (
                        <Badge color="blue">{t("Προς πληρωμή")}</Badge>
                      ) : (
                        <Badge color="yellow">{t("Σε αναμονή έως {date}", { date: date.format(r.availableAt) })}</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-white/60">{t("Δεν υπάρχουν κέρδη ακόμα. Μόλις ένας πελάτης σας πληρώσει τη συνδρομή του, θα εμφανιστεί εδώ.")}</p>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold">{t("Πού θα σας πληρώνουμε")}</h2>
        {stripeOn ? (
          <div className="mb-6 mt-3 rounded-xl bg-white/[0.04] p-4 ring-1 ring-white/10">
            {stripeReady ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-emerald-200">{t("Συνδεδεμένο με Stripe: οι πληρωμές σας φτάνουν αυτόματα στον λογαριασμό σας.")}</p>
                <form action={openPartnerStripe}>
                  <Button type="submit" variant="secondary">{t("Άνοιγμα Stripe")}</Button>
                </form>
              </div>
            ) : partner.stripeAccountId ? (
              <form action={connectPartnerStripe} className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-amber-200">{t("Η εγγραφή σας στο Stripe δεν έχει ολοκληρωθεί. Συνεχίστε για να πληρώνεστε αυτόματα.")}</p>
                <Button type="submit">{t("Συνέχεια στο Stripe")}</Button>
              </form>
            ) : (
              <form action={connectPartnerStripe} className="space-y-3">
                <p className="text-sm text-white/80">{t("Ο πιο γρήγορος τρόπος: συνδέστε δωρεάν λογαριασμό Stripe και οι πληρωμές σας φτάνουν αυτόματα. Τα στοιχεία και το IBAN σας τα δίνετε στο Stripe, όχι σε εμάς.")}</p>
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <Label htmlFor="country">{t("Χώρα")}</Label>
                    <select id="country" name="country" defaultValue="CY" className="mt-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
                      {Object.entries(PARTNER_COUNTRIES).map(([code, label]) => (
                        <option key={code} value={code}>{t(label)}</option>
                      ))}
                    </select>
                  </div>
                  <Button type="submit">{t("Σύνδεση με Stripe")}</Button>
                </div>
              </form>
            )}
          </div>
        ) : null}
        <p className="mb-4 mt-1 text-sm text-white/60">
          {stripeReady
            ? t("Εναλλακτικά, με τραπεζική μεταφορά στο IBAN σας:")
            : t("Τραπεζική μεταφορά μία φορά τον μήνα, όταν το ποσό προς πληρωμή φτάσει τα {min}. Το IBAN το βλέπει μόνο η ομάδα της Syrvane.", { min: money.format(MIN_PAYOUT / 100) })}
        </p>
        <PayoutForm name={partner.payoutName ?? ""} iban={partner.payoutIban ?? ""} />
        <p className="mt-4 text-xs text-white/55">{t("Τα κέρδη από το πρόγραμμα είναι δικό σας εισόδημα και τα δηλώνετε εσείς στην εφορία.")}</p>
      </Card>
    </div>
  );
}
