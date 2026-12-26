import { intlLocale } from "@/lib/i18n";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { CheckCircle2, Circle, CreditCard, Download, Search, ExternalLink, Eye, Globe, Inbox, Layers, Mail, MessageCircle, Pencil, Phone, Plug, Settings, Star, Users } from "lucide-react";
import { SiteStatusBadge } from "@/components/site-status";
import { Badge, Button, ButtonLink, Card, Input } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db, siteMembers, users } from "@/lib/db";
import { billingEnabled, vercelEnabled } from "@/lib/env";
import { getLocale, getT } from "@/lib/i18n/server";
import { formatEuro, monthlyEquivalent, PLAN_FEATURES, PLAN_IDS, PLANS, planFor } from "@/lib/plans";
import { canPublish, hasActiveSubscription, trialNeedsVerifiedEmail } from "@/lib/publish";
import { normalizeTheme } from "@/lib/theme";
import { can, getOwnedSite, getSiteRole, listPages } from "@/lib/sites";
import { domainStatus, type DomainStatus } from "@/lib/vercel";
import { markVerified, PENDING_DAYS } from "@/lib/domain-claim";
import { deleteSite, disconnectDomain, openBillingPortal } from "../../../actions";
import { CopyValue, DomainForm, DomainHelp, IntegrationsForm, PlanChooser, RecheckDomain, RenameForm, ReviewsForm, TrialButton } from "../client";
import { TeamManager } from "../team";
import { WithdrawSubscription } from "../withdraw";
import { subscriptionWithdrawalUntil } from "@/lib/subscription-withdrawal";

export async function generateMetadata() {
  return { title: (await getT())("Ρυθμίσεις") };
}

/** The records to add at the domain provider: the main domain plus its www / non-www pair. */
function dnsRows(domain: string) {
  const apex = domain.replace(/^www\./, "");
  const twoPart = apex.split(".").length === 2 || /\.(com|co|org|net|gov|ac|ltd)\.[a-z]{2}$/.test(apex);
  if (!twoPart) return [{ type: "CNAME", name: domain.split(".")[0], value: "cname.vercel-dns.com" }];
  return [
    { type: "A", name: "@", value: "76.76.21.21" },
    { type: "CNAME", name: "www", value: "cname.vercel-dns.com" },
  ];
}

function Section({ icon: Icon, title, children, id }: { icon: typeof Globe; title: string; children: React.ReactNode; id?: string }) {
  return (
    <Card className="p-6">
      <h2 id={id} className="mb-4 flex items-center gap-2 font-display text-lg font-bold">
        <Icon className="h-5 w-5 text-white/45" /> {title}
      </h2>
      {children}
    </Card>
  );
}

export default async function SiteSettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ plan?: string; withdrawn?: string }>;
}) {
  const { id } = await params;
  const { plan: changedTo, withdrawn } = await searchParams;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const dateFmt = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short" });
  const user = await requireUser(`/dashboard/sites/${id}/settings`);
  const site = await getOwnedSite(user.id, id, "manage");
  const role = (await getSiteRole(user.id, id))!.role;
  const isOwner = role === "owner";
  const canManage = can(role, "manage");
  const withdrawUntil = isOwner ? await subscriptionWithdrawalUntil(site) : null;
  const members = isOwner ? await db.select().from(siteMembers).where(eq(siteMembers.siteId, site.id)).orderBy(siteMembers.createdAt) : [];
  const pageList = await listPages(site.id);

  let dns: DomainStatus | null = null;
  if (site.customDomain && site.vercelProjectId && vercelEnabled()) {
    dns = await domainStatus(site.vercelProjectId, site.customDomain).catch(() => null);
    if (dns?.verified && !dns.misconfigured && !site.domainVerifiedAt) await markVerified(site.id);
  }
  // A domain whose DNS never points here is released after a few days, so nobody can hold a domain that isn't theirs.
  const releaseOn =
    site.customDomain && !site.domainVerifiedAt && site.domainAddedAt && !(dns?.verified && !dns.misconfigured)
      ? new Date(site.domainAddedAt.getTime() + (PENDING_DAYS + 1) * 86400_000)
      : null;

  const billing = billingEnabled();
  const subscribed = hasActiveSubscription(site);
  const plan = planFor(site.plan);
  // Google checklist: the things owners can do themselves to be found.
  const theme = normalizeTheme(site.theme);
  const pageDesc = (p: (typeof pageList)[number]) => String((p.draft.root?.props as { description?: string } | undefined)?.description ?? "").trim();
  const missingDesc = pageList.filter((p) => pageDesc(p).length < 25);
  const seoChecks = [
    { ok: missingDesc.length === 0, label: missingDesc.length ? t("Γράψτε «Περιγραφή σελίδας (Google)» σε: {pages}", { pages: missingDesc.map((p) => p.title).join(", ") }) : t("Όλες οι σελίδες έχουν περιγραφή για το Google") },
    { ok: Boolean(theme.footer.phone && theme.footer.address), label: theme.footer.phone && theme.footer.address ? t("Τηλέφωνο και διεύθυνση συμπληρωμένα") : t("Συμπληρώστε τηλέφωνο και διεύθυνση (τα δείχνει το Google)") },
    { ok: Boolean(site.settings?.googleVerification), label: site.settings?.googleVerification ? t("Συνδεδεμένο με Google Search Console") : t("Συνδέστε το Google Search Console (στις Ενσωματώσεις)") },
    { ok: Boolean(site.customDomain), label: site.customDomain ? t("Δικό σας domain") : t("Ένα δικό σας domain βοηθά τους πελάτες να σας θυμούνται") },
    { ok: site.status === "live", label: site.status === "live" ? t("Η σελίδα είναι online") : t("Δημοσιεύστε τη σελίδα για να τη βρει το Google") },
  ];
  // During the free week there is no subscription yet, so choosing a plan still goes through checkout.
  const needsCheckout = billing ? !subscribed : !canPublish(site);
  const account = isOwner ? await db.query.users.findFirst({ where: eq(users.id, user.id), columns: { trialUsedAt: true } }) : null;
  const trialAvailable = isOwner && !subscribed && !account?.trialUsedAt && !site.trialEndsAt;

  return (
    <div className="space-y-6">
      <h2 className="sr-only">{t("Ρυθμίσεις")}</h2>
      {site.settings?.complimentary ? (
        <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-100 ring-1 ring-emerald-400/30">
          {t("Αυτή η σελίδα είναι δωρεάν από τον διαχειριστή: δημοσιεύεται και αλλάζει πακέτο χωρίς πληρωμή.")}
        </div>
      ) : null}
      {changedTo && changedTo === site.plan ? (
        <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
          {t("Το πακέτο άλλαξε σε {plan}.", { plan: plan.name })}
        </div>
      ) : null}

      {isOwner ? (
      <>
      {/* Plans */}
      <Section icon={Layers} title={t("Πακέτο")} id="plan">
        {trialAvailable ? (
          <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-white/[0.05] p-5 ring-1 ring-white/15 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{t("Δεν είστε σίγουροι ακόμα; Βγείτε online δωρεάν για 7 μέρες.")}</p>
              <p className="mt-1 text-sm text-white/65">{t("Χωρίς κάρτα. Αν δεν διαλέξετε πακέτο, η σελίδα βγαίνει offline μετά από 7 μέρες και διαγράφεται 30 μέρες αργότερα. Μία φορά ανά λογαριασμό, με επιβεβαιωμένο email.")}</p>
            </div>
            <TrialButton siteId={site.id} variant="secondary" needsEmail={trialNeedsVerifiedEmail() && !user.emailVerifiedAt} />
          </div>
        ) : null}
        <PlanChooser
          siteId={site.id}
          needsCheckout={needsCheckout}
          current={subscribed || !billing ? planFor(site.plan).id : null}
          currentInterval={site.billingInterval === "year" ? "year" : "month"}
          suggested={planFor(site.plan).id}
          plans={PLAN_IDS.map((pid) => {
            const p = PLANS[pid];
            return {
              id: pid,
              name: t(p.name),
              tagline: t(p.tagline),
              monthly: formatEuro(p.monthly),
              yearlyPerMonth: formatEuro(monthlyEquivalent(p)),
              yearly: formatEuro(p.yearly),
              features: PLAN_FEATURES[pid].map((f) => t(f)),
            };
          })}
        />
        {billing && site.stripeSubscriptionId ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-sm">
            <div className="text-white/70">
              {subscribed ? (
                <>
                  <Badge color={site.subscriptionStatus === "past_due" ? "yellow" : "green"}>
                    {site.subscriptionStatus === "past_due" ? t("Εκκρεμεί πληρωμή") : t("Ενεργή συνδρομή")}
                  </Badge>
                  {site.currentPeriodEnd ? (
                    <span className="ml-3">
                      {site.cancelAtPeriodEnd
                        ? t("Λήγει στις {date}", { date: dateFmt.format(site.currentPeriodEnd) })
                        : t("Επόμενη χρέωση: {date}", { date: dateFmt.format(site.currentPeriodEnd) })}
                    </span>
                  ) : null}
                </>
              ) : (
                <Badge>{site.subscriptionStatus === "canceled" ? t("Ακυρωμένη") : t("Χωρίς συνδρομή")}</Badge>
              )}
            </div>
            <form action={openBillingPortal.bind(null, site.id)}>
              <Button variant="secondary">{t("Διαχείριση συνδρομής & τιμολόγια")}</Button>
            </form>
          </div>
        ) : null}
        {withdrawn ? (
          <p role="status" className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 ring-1 ring-emerald-400/25">
            {withdrawn === "refunded"
              ? t("Η υπαναχώρηση καταχωρίστηκε. Η συνδρομή σταμάτησε και τα χρήματα επιστράφηκαν στην κάρτα σας. Σας στείλαμε επιβεβαίωση με email.")
              : t("Η υπαναχώρηση καταχωρίστηκε. Η συνδρομή σταμάτησε και θα σας επιστρέψουμε τα χρήματα μέσα σε 14 ημέρες. Σας στείλαμε επιβεβαίωση με email.")}
          </p>
        ) : null}
        {isOwner && withdrawUntil ? (
          <WithdrawSubscription
            siteId={site.id}
            until={dateFmt.format(withdrawUntil)}
            contract={t("Συνδρομή {plan} για τη σελίδα «{site}»", { plan: t(plan.name), site: site.name })}
          />
        ) : null}
      </Section>

      {/* Domain */}
      <Section icon={Globe} title={t("Δικό σας domain")}>
        {!plan.customDomain ? (
          <p className="text-sm text-white/70">
            {t("Το δικό σας domain (π.χ. www.epixeirisi.com) είναι διαθέσιμο σε όλα τα πακέτα.")}{" "}
            <a href="#plan" className="font-semibold text-violet-brand hover:underline">
              {t("Δείτε τα πακέτα")}
            </a>
          </p>
        ) : !subscribed && !site.customDomain ? (
          <div className="space-y-4">
            <p className="text-sm text-white/70">
              {t("Το δικό σας domain συνδέεται μόλις ενεργοποιήσετε τη συνδρομή. Στη δωρεάν εβδομάδα η σελίδα μένει στη διεύθυνση της Syrvane.")}{" "}
              <a href="#plan" className="font-semibold text-violet-brand hover:underline">
                {t("Δείτε τα πακέτα")}
              </a>
            </p>
            <p className="text-sm text-white/70">
              {t("Δεν έχετε ακόμα domain; Μπορείτε να το βρείτε από τώρα.")}{" "}
              <Link href="/help/domain-buy" className="font-medium text-violet-brand underline-offset-2 hover:underline">
                {t("Οδηγός: πώς βρίσκω και αγοράζω domain")}
              </Link>
            </p>
          </div>
        ) : site.status === "draft" ? (
          <div className="space-y-4">
            <p className="text-sm text-white/60">{t("Δημοσιεύστε πρώτα τη σελίδα και μετά συνδέστε το domain σας.")}</p>
            <DomainHelp siteId={site.id} domain={null} />
          </div>
        ) : (
          <div className="space-y-5">
            {!site.customDomain ? (
              <ol className="list-decimal space-y-1.5 pl-5 text-sm text-white/70">
                <li>
                  {t("Αγοράστε ένα domain από έναν καταχωρητή domain της επιλογής σας. Ένα .com ή .eu κοστίζει συνήθως €10–20 τον χρόνο, τα .cy και .com.cy συνήθως περισσότερο. Το πληρώνετε απευθείας σε εκείνον.")}{" "}
                  <Link href="/help/domain-buy" className="font-medium text-violet-brand underline-offset-2 hover:underline">
                    {t("Οδηγός: πώς βρίσκω και αγοράζω domain")}
                  </Link>
                </li>
                <li>{t("Γράψτε το εδώ και πατήστε «Σύνδεση domain». Δεν χρειαζόμαστε κωδικούς ή πρόσβαση στον λογαριασμό σας στον πάροχο.")}</li>
                <li>{t("Στον πάροχο, στις ρυθμίσεις DNS, προσθέστε τις εγγραφές που θα σας δείξουμε.")}</li>
                <li>{t("Μέσα σε λίγα λεπτά έως 24 ώρες εμφανίζεται «Συνδεδεμένο». Το https (λουκέτο) ενεργοποιείται δωρεάν και αυτόματα.")}</li>
              </ol>
            ) : null}
            <DomainForm siteId={site.id} current={site.customDomain} />
            {site.customDomain ? (
              <div className="rounded-xl bg-white/5 p-4 text-sm ring-1 ring-white/15">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="font-semibold">{site.customDomain}</span>
                  {dns ? (
                    dns.verified && !dns.misconfigured ? (
                      <Badge color="green">{t("Συνδεδεμένο")}</Badge>
                    ) : (
                      <Badge color="yellow">{t("Αναμένει ρύθμιση DNS")}</Badge>
                    )
                  ) : null}
                </div>
                {!dns || dns.misconfigured || !dns.verified ? (
                  <>
                    <p className="mb-3 text-white/70">{t("Εκεί που αγοράσατε το domain, στις ρυθμίσεις DNS, προσθέστε τις παρακάτω εγγραφές:")}</p>
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="text-white/60">
                        <tr>
                          <th className="py-1">{t("Τύπος")}</th>
                          <th className="py-1">{t("Όνομα")}</th>
                          <th className="py-1">{t("Τιμή")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dnsRows(site.customDomain).map((r) => (
                          <tr key={r.name}>
                            <td className="py-1">{r.type}</td>
                            <td className="py-1">{r.name}</td>
                            <td className="py-1">
                              {r.value} <CopyValue value={r.value} />
                            </td>
                          </tr>
                        ))}
                        {dns?.verification?.map((v) => (
                          <tr key={v.value}>
                            <td className="py-1">{v.type}</td>
                            <td className="py-1">{v.domain}</td>
                            <td className="break-all py-1">
                              {v.value} <CopyValue value={v.value} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="mt-3 text-xs text-white/60">{t("Οι αλλαγές DNS μπορεί να χρειαστούν έως και 24 ώρες. Το SSL ενεργοποιείται αυτόματα.")}</p>
                    {releaseOn ? (
                      <p className="mt-1 text-xs text-amber-200">
                        {t("Αν τα DNS δεν δείχνουν εδώ ως τις {day}, το domain αποσυνδέεται αυτόματα, ώστε να μη μένει δεσμευμένο ένα domain που ίσως δεν σας ανήκει. Μπορείτε να το συνδέσετε ξανά όποτε θέλετε.", {
                          day: releaseOn.toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long" }),
                        })}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-white/60">{t("Αν ο πάροχος έχει ήδη εγγραφή A για το @ ή CNAME για το www, αλλάξτε την τιμή της αντί να προσθέσετε δεύτερη.")}</p>
                    <div className="mt-3">
                      <RecheckDomain />
                    </div>
                  </>
                ) : null}
                <form action={disconnectDomain.bind(null, site.id)} className="mt-3">
                  <button className="text-xs font-medium text-red-300 hover:underline">{t("Αποσύνδεση domain")}</button>
                </form>
              </div>
            ) : null}
            <DomainHelp siteId={site.id} domain={site.customDomain} />
          </div>
        )}
      </Section>

      </>
      ) : null}

      {canManage ? (
      <>
      {/* Integrations */}
      <Section icon={Plug} title={t("Ενσωματώσεις")}>
        <IntegrationsForm
          siteId={site.id}
          gaId={site.settings?.gaId ?? ""}
          metaPixelId={site.settings?.metaPixelId ?? ""}
          notifyEmail={site.settings?.notifyEmail ?? ""}
          googleVerification={site.settings?.googleVerification ?? ""}
          accountEmail={user.email}
          analytics={plan.analytics}
          emailNotifications={plan.emailNotifications}
        />
      </Section>

      {/* Google reviews */}
      <Section icon={Star} title={t("Κριτικές Google")} id="reviews">
        <ReviewsForm
          siteId={site.id}
          reviewUrl={site.settings?.reviewUrl ?? ""}
          reviewAsk={Boolean(site.settings?.reviewAsk)}
          booking={plan.booking}
          shop={plan.shop}
        />
      </Section>

      </>
      ) : null}

      {/* Google */}
      {canManage ? (
        <Section icon={Search} title={t("Google και αναζήτηση")}>
          <p className="mb-4 text-sm text-white/60">
            {t("Η σελίδα σας έχει ήδη sitemap, γρήγορη φόρτωση και δομημένα στοιχεία για Google και AI. Αυτά μπορείτε να τα κάνετε εσείς:")}
          </p>
          <ul className="space-y-2 text-sm">
            {seoChecks.map((c) => (
              <li key={c.label} className="flex items-start gap-2.5">
                {c.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />}
                <span className={c.ok ? "text-white/70" : "text-white"}>{c.label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            {site.status === "live" && site.liveUrl ? (
              <a href={`${site.liveUrl.replace(/\/$/, "")}/sitemap.xml`} target="_blank" rel="noreferrer" className="font-semibold text-violet-brand hover:underline">
                sitemap.xml
              </a>
            ) : null}
            <Link href="/help/google" className="font-semibold text-violet-brand hover:underline">
              {t("Οδηγός: να σας βρίσκουν στο Google")}
            </Link>
          </div>
        </Section>
      ) : null}

      {/* Exports */}
      <Section icon={Download} title={t("Τα δεδομένα σας")}>
        <p className="mb-4 text-sm text-white/60">{t("Κατεβάστε ό,τι έχει μαζέψει η σελίδα σας σε αρχεία που ανοίγουν στο Excel. Τα δεδομένα ανήκουν σε εσάς.")}</p>
        <div className="flex flex-wrap gap-2">
          {[
            ["customers", t("Πελάτες")],
            ...(plan.shop ? [["orders", t("Παραγγελίες")]] : []),
            ...(plan.booking ? [["bookings", t("Κρατήσεις")]] : []),
            ["messages", t("Μηνύματα")],
          ].map(([kind, label]) => (
            <a
              key={kind}
              href={`/api/sites/${site.id}/export/${kind}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15"
            >
              <Download className="h-4 w-4" /> {label} (CSV)
            </a>
          ))}
          {canManage ? (
            <a
              href={`/api/sites/${site.id}/export/all`}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/15"
            >
              <Download className="h-4 w-4" /> {t("Όλα τα δεδομένα της σελίδας")} (JSON)
            </a>
          ) : null}
        </div>
        <p className="mt-3 text-xs text-white/50">
          {t("Το αρχείο JSON έχει όλες τις σελίδες, τα κείμενα, τα προϊόντα, τα άρθρα, τις παραγγελίες, τις κρατήσεις, τα μηνύματα και τις διευθύνσεις των φωτογραφιών. Χρησιμεύει για αντίγραφο ή για μεταφορά σε άλλον πάροχο, χωρίς χρέωση.")}
        </p>
      </Section>

      {canManage ? (
      <>
      {/* Settings */}
      <Section icon={Settings} title={t("Ρυθμίσεις")}>
        <div className="space-y-6">
          <div>
            <div className="mb-1.5 text-sm font-medium text-white/80">{t("Όνομα σελίδας")}</div>
            <RenameForm siteId={site.id} name={site.name} />
          </div>
          {isOwner ? (
          <div className="rounded-xl border border-red-400/30 p-4">
            <div className="font-semibold text-red-300">{t("Διαγραφή σελίδας")}</div>
            <p className="mt-1 text-sm text-white/70">
              {t("Η σελίδα θα κατέβει από το internet, η συνδρομή θα ακυρωθεί και όλο το περιεχόμενο θα χαθεί οριστικά. Γράψτε το όνομα της σελίδας για επιβεβαίωση:")}{" "}
              <b>{site.name}</b>
            </p>
            <form action={deleteSite.bind(null, site.id)} className="mt-3 flex flex-col gap-3 sm:flex-row">
              <Input name="confirm" placeholder={site.name} required autoComplete="off" />
              <Button variant="danger" className="shrink-0">
                {t("Οριστική διαγραφή")}
              </Button>
            </form>
          </div>
          ) : null}
        </div>
      </Section>
      </>
      ) : null}

      {isOwner ? (
        <Section id="team" icon={Users} title={t("Ομάδα")}>
          <p className="mb-4 text-sm text-white/65">
            {t("Προσκαλέστε μέλη της ομάδας σας. Ο Διαχειριστής αλλάζει τα πάντα εκτός από συνδρομή, domain και διαγραφή. Το Προσωπικό βλέπει μόνο παραγγελίες, κρατήσεις και μηνύματα.")}
          </p>
          <TeamManager
            siteId={site.id}
            members={members.map((m) => ({ id: m.id, email: m.email, role: m.role, accepted: Boolean(m.acceptedAt) }))}
          />
        </Section>
      ) : null}
    </div>
  );
}
