import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft, CreditCard, ExternalLink, Eye, Globe, Inbox, Pencil, Settings } from "lucide-react";
import { SiteStatusBadge } from "@/components/site-status";
import { Badge, Button, ButtonLink, Card, Input } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db, formSubmissions } from "@/lib/db";
import { billingEnabled, env, vercelEnabled } from "@/lib/env";
import { canPublish, hasActiveSubscription } from "@/lib/publish";
import { getOwnedSite, listPages } from "@/lib/sites";
import { domainStatus, type DomainStatus } from "@/lib/vercel";
import { deleteSite, disconnectDomain, markSubmissionRead, openBillingPortal, startCheckout } from "../../actions";
import { DomainForm, PublishButton, RenameForm } from "./client";

export const metadata = { title: "Διαχείριση σελίδας" };

const dateFmt = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium", timeStyle: "short" });

function Section({ icon: Icon, title, children }: { icon: typeof Globe; title: string; children: React.ReactNode }) {
  return (
    <Card className="p-6">
      <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold">
        <Icon className="h-5 w-5 text-white/45" /> {title}
      </h2>
      {children}
    </Card>
  );
}

export default async function SitePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { id } = await params;
  const { checkout } = await searchParams;
  const user = await requireUser(`/dashboard/sites/${id}`);
  const site = await getOwnedSite(user.id, id);
  const [pageList, submissions] = await Promise.all([
    listPages(site.id),
    db.select().from(formSubmissions).where(eq(formSubmissions.siteId, site.id)).orderBy(desc(formSubmissions.createdAt)).limit(50),
  ]);

  let dns: DomainStatus | null = null;
  if (site.customDomain && site.vercelProjectId && vercelEnabled()) {
    dns = await domainStatus(site.vercelProjectId, site.customDomain).catch(() => null);
  }

  const billing = billingEnabled();
  const subscribed = hasActiveSubscription(site);
  const unpublishedChanges =
    JSON.stringify(site.theme) !== JSON.stringify(site.publishedTheme) ||
    pageList.some((p) => JSON.stringify(p.draft) !== JSON.stringify(p.published));
  const isApex = site.customDomain ? site.customDomain.split(".").length === 2 : false;
  const unread = submissions.filter((s) => !s.read).length;

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Οι σελίδες μου
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl font-extrabold tracking-tight">{site.name}</h1>
            <SiteStatusBadge status={site.status} />
          </div>
          {site.liveUrl && site.status === "live" ? (
            <a href={site.liveUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-purple-300 hover:underline">
              {site.liveUrl.replace(/^https?:\/\//, "")} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
        <div className="flex gap-2">
          <ButtonLink href={`/preview/${site.id}`} target="_blank" variant="secondary">
            <Eye className="h-4 w-4" /> Προεπισκόπηση
          </ButtonLink>
          <ButtonLink href={`/editor/${site.id}`}>
            <Pencil className="h-4 w-4" /> Επεξεργασία
          </ButtonLink>
        </div>
      </div>

      {checkout === "success" ? (
        <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
          Η πληρωμή ολοκληρώθηκε! Η σελίδα σας δημοσιεύεται αυτόματα. Ανανεώστε τη σελίδα σε λίγα δευτερόλεπτα.
        </div>
      ) : null}

      <Section icon={Globe} title="Δημοσίευση">
        {!canPublish(site) ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">Ενεργοποιήστε τη συνδρομή για να βγει η σελίδα online.</p>
              <p className="text-sm text-white/60">
                {env.priceLabel} · ακύρωση όποτε θέλετε. Μετά την πληρωμή η σελίδα δημοσιεύεται αυτόματα.
              </p>
            </div>
            <form action={startCheckout.bind(null, site.id)}>
              <Button className="py-3">
                <CreditCard className="h-4 w-4" /> Ενεργοποίηση & δημοσίευση
              </Button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-white/70">
              {site.lastPublishedAt ? (
                <p>Τελευταία δημοσίευση: {dateFmt.format(site.lastPublishedAt)}</p>
              ) : (
                <p>Η σελίδα δεν έχει δημοσιευτεί ακόμα.</p>
              )}
              {unpublishedChanges && site.lastPublishedAt ? (
                <p className="mt-1 font-medium text-amber-300">Υπάρχουν αλλαγές που δεν έχουν δημοσιευτεί.</p>
              ) : null}
              {site.status === "failed" && site.lastDeployError ? (
                <p className="mt-1 text-red-300">Σφάλμα: {site.lastDeployError}</p>
              ) : null}
              {!billing ? <p className="mt-1 text-xs text-white/45">Οι πληρωμές δεν είναι ρυθμισμένες (Stripe), οπότε η δημοσίευση είναι ελεύθερη.</p> : null}
            </div>
            <PublishButton siteId={site.id} label={site.lastPublishedAt ? "Δημοσίευση αλλαγών" : "Δημοσίευση"} />
          </div>
        )}
      </Section>

      {billing ? (
        <Section icon={CreditCard} title="Συνδρομή">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              {subscribed ? (
                <>
                  <Badge color={site.subscriptionStatus === "past_due" ? "yellow" : "green"}>
                    {site.subscriptionStatus === "past_due" ? "Εκκρεμεί πληρωμή" : "Ενεργή"}
                  </Badge>
                  {site.currentPeriodEnd ? <p className="mt-2 text-white/70">Επόμενη χρέωση: {dateFmt.format(site.currentPeriodEnd)}</p> : null}
                </>
              ) : (
                <Badge>{site.subscriptionStatus === "canceled" ? "Ακυρωμένη" : "Χωρίς συνδρομή"}</Badge>
              )}
            </div>
            {site.stripeSubscriptionId ? (
              <form action={openBillingPortal.bind(null, site.id)}>
                <Button variant="secondary">Διαχείριση συνδρομής & τιμολόγια</Button>
              </form>
            ) : null}
          </div>
        </Section>
      ) : null}

      <Section icon={Globe} title="Δικό σας domain">
        {site.status === "draft" ? (
          <p className="text-sm text-white/60">Δημοσιεύστε πρώτα τη σελίδα και μετά συνδέστε το domain σας.</p>
        ) : (
          <div className="space-y-5">
            <DomainForm siteId={site.id} current={site.customDomain} />
            {site.customDomain ? (
              <div className="rounded-xl bg-white/5 p-4 text-sm ring-1 ring-white/15">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="font-semibold">{site.customDomain}</span>
                  {dns ? (
                    dns.verified && !dns.misconfigured ? (
                      <Badge color="green">Συνδεδεμένο</Badge>
                    ) : (
                      <Badge color="yellow">Αναμένει ρύθμιση DNS</Badge>
                    )
                  ) : null}
                </div>
                {!dns || dns.misconfigured || !dns.verified ? (
                  <>
                    <p className="mb-3 text-white/70">Στον πάροχο του domain σας (π.χ. Papaki, GoDaddy) προσθέστε την παρακάτω εγγραφή DNS:</p>
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="text-white/60">
                        <tr>
                          <th className="py-1">Τύπος</th>
                          <th className="py-1">Όνομα</th>
                          <th className="py-1">Τιμή</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="py-1">{isApex ? "A" : "CNAME"}</td>
                          <td className="py-1">{isApex ? "@" : site.customDomain.split(".")[0]}</td>
                          <td className="py-1">{isApex ? "76.76.21.21" : "cname.vercel-dns.com"}</td>
                        </tr>
                        {dns?.verification?.map((v) => (
                          <tr key={v.value}>
                            <td className="py-1">{v.type}</td>
                            <td className="py-1">{v.domain}</td>
                            <td className="break-all py-1">{v.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="mt-3 text-xs text-white/60">Οι αλλαγές DNS μπορεί να χρειαστούν έως και 24 ώρες. Το SSL ενεργοποιείται αυτόματα.</p>
                  </>
                ) : null}
                <form action={disconnectDomain.bind(null, site.id)} className="mt-3">
                  <button className="text-xs font-medium text-red-300 hover:underline">Αποσύνδεση domain</button>
                </form>
              </div>
            ) : null}
          </div>
        )}
      </Section>

      <Section icon={Inbox} title={`Μηνύματα από τη φόρμα${unread ? ` (${unread} νέα)` : ""}`}>
        {submissions.length === 0 ? (
          <p className="text-sm text-white/60">Δεν υπάρχουν μηνύματα ακόμα. Όταν κάποιος συμπληρώσει τη φόρμα επικοινωνίας, θα εμφανιστεί εδώ.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {submissions.map((s) => (
              <li key={s.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold">
                    {!s.read ? <span className="h-2 w-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600" /> : null}
                    {s.name || "Χωρίς όνομα"}
                    <span className="text-sm font-normal text-white/60">
                      {s.email ? <a href={`mailto:${s.email}`} className="hover:underline">{s.email}</a> : null}
                      {s.phone ? ` · ${s.phone}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/45">
                    {dateFmt.format(s.createdAt)}
                    {!s.read ? (
                      <form action={markSubmissionRead.bind(null, site.id, s.id)}>
                        <button className="font-medium text-purple-300 hover:underline">Σήμανση ως αναγνωσμένο</button>
                      </form>
                    ) : null}
                  </div>
                </div>
                <p className="mt-1 whitespace-pre-line text-sm text-white/80">{s.message}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section icon={Settings} title="Ρυθμίσεις">
        <div className="space-y-6">
          <div>
            <div className="mb-1.5 text-sm font-medium text-white/80">Όνομα σελίδας</div>
            <RenameForm siteId={site.id} name={site.name} />
          </div>
          <div className="rounded-xl border border-red-400/30 p-4">
            <div className="font-semibold text-red-300">Διαγραφή σελίδας</div>
            <p className="mt-1 text-sm text-white/70">
              Η σελίδα θα κατέβει από το internet, η συνδρομή θα ακυρωθεί και όλο το περιεχόμενο θα χαθεί οριστικά. Γράψτε{" "}
              <b>{site.name}</b> για επιβεβαίωση.
            </p>
            <form action={deleteSite.bind(null, site.id)} className="mt-3 flex flex-col gap-3 sm:flex-row">
              <Input name="confirm" placeholder={site.name} required autoComplete="off" />
              <Button variant="danger" className="shrink-0">
                Οριστική διαγραφή
              </Button>
            </form>
          </div>
        </div>
      </Section>
    </div>
  );
}
