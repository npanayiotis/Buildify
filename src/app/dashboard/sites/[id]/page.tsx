import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { CheckCircle2, Circle, CreditCard, Download, Search, ExternalLink, Eye, Globe, Inbox, Layers, Mail, MessageCircle, Pencil, Phone, Plug, Settings, Users } from "lucide-react";
import { SiteStatusBadge } from "@/components/site-status";
import { Badge, Button, ButtonLink, Card, Input } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db, formSubmissions, siteMembers } from "@/lib/db";
import { billingEnabled, vercelEnabled } from "@/lib/env";
import { getLocale, getT } from "@/lib/i18n/server";
import { PLAN_FEATURES, PLAN_IDS, PLANS, planFor } from "@/lib/plans";
import { canPublish, hasActiveSubscription } from "@/lib/publish";
import { normalizeTheme } from "@/lib/theme";
import { can, getOwnedSite, getSiteRole, listPages } from "@/lib/sites";
import { domainStatus, type DomainStatus } from "@/lib/vercel";
import { deleteSite, disconnectDomain, markSubmissionRead, openBillingPortal, startCheckout } from "../../actions";
import { ChangePlanButton, DomainForm, IntegrationsForm, PublishButton, RenameForm } from "./client";
import { TeamManager } from "./team";

export async function generateMetadata() {
  return { title: (await getT())("Διαχείριση σελίδας") };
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

export default async function SitePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ checkout?: string; plan?: string }>;
}) {
  const { id } = await params;
  const { checkout, plan: changedTo } = await searchParams;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const dateFmt = new Intl.DateTimeFormat(locale === "el" ? "el-GR" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const user = await requireUser(`/dashboard/sites/${id}`);
  const site = await getOwnedSite(user.id, id, "operate");
  const role = (await getSiteRole(user.id, id))!.role;
  const isOwner = role === "owner";
  const canManage = can(role, "manage");
  const members = isOwner ? await db.select().from(siteMembers).where(eq(siteMembers.siteId, site.id)).orderBy(siteMembers.createdAt) : [];
  const [pageList, submissions] = await Promise.all([
    listPages(site.id),
    db.select().from(formSubmissions).where(eq(formSubmissions.siteId, site.id)).orderBy(desc(formSubmissions.createdAt)).limit(100),
  ]);

  let dns: DomainStatus | null = null;
  if (site.customDomain && site.vercelProjectId && vercelEnabled()) {
    dns = await domainStatus(site.vercelProjectId, site.customDomain).catch(() => null);
  }

  const billing = billingEnabled();
  const subscribed = hasActiveSubscription(site);
  const plan = planFor(site.plan);
  const unpublishedChanges =
    JSON.stringify(site.theme) !== JSON.stringify(site.publishedTheme) ||
    pageList.some((p) => JSON.stringify(p.draft) !== JSON.stringify(p.published));
  const unread = submissions.filter((s) => !s.read).length;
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
  const needsCheckout = !canPublish(site);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-extrabold tracking-tight">{site.name}</h1>
            <SiteStatusBadge status={site.status} />
            <Badge color="blue">{plan.name}</Badge>
          </div>
          {site.liveUrl && site.status === "live" ? (
            <a href={site.liveUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-purple-300 hover:underline">
              {site.liveUrl.replace(/^https?:\/\//, "")} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
        <div className="flex gap-2">
          {canManage ? (
          <>
          <ButtonLink href={`/preview/${site.id}`} target="_blank" variant="secondary">
            <Eye className="h-4 w-4" /> {t("Προεπισκόπηση")}
          </ButtonLink>
          <ButtonLink href={`/editor/${site.id}`}>
            <Pencil className="h-4 w-4" /> {t("Επεξεργασία")}
          </ButtonLink>
          </>
          ) : (
            <Badge color="gray">{role === "staff" ? t("Προσωπικό") : t("Διαχειριστής")}</Badge>
          )}
        </div>
      </div>

      {checkout === "success" ? (
        <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
          {t("Η πληρωμή ολοκληρώθηκε! Η σελίδα σας δημοσιεύεται αυτόματα. Ανανεώστε τη σελίδα σε λίγα δευτερόλεπτα.")}
        </div>
      ) : null}

      {changedTo && changedTo === site.plan ? (
        <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-200 ring-1 ring-emerald-400/30">
          {t("Το πακέτο άλλαξε σε {plan}.", { plan: plan.name })}
        </div>
      ) : null}

      {canManage ? (
      <>
      {/* Publish */}
      <Section icon={Globe} title={t("Δημοσίευση")}>
        {needsCheckout ? (
          <p className="text-white/80">{t("Διαλέξτε πακέτο παρακάτω για να βγει η σελίδα online. Μετά την πληρωμή δημοσιεύεται αυτόματα.")}</p>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-white/70">
              {site.lastPublishedAt ? (
                <p>{t("Τελευταία δημοσίευση: {date}", { date: dateFmt.format(site.lastPublishedAt) })}</p>
              ) : (
                <p>{t("Η σελίδα δεν έχει δημοσιευτεί ακόμα.")}</p>
              )}
              {unpublishedChanges && site.lastPublishedAt ? (
                <p className="mt-1 font-medium text-amber-300">{t("Υπάρχουν αλλαγές που δεν έχουν δημοσιευτεί.")}</p>
              ) : null}
              {site.status === "failed" && site.lastDeployError ? (
                <p className="mt-1 text-red-300">
                  {t("Σφάλμα:")} {site.lastDeployError}
                </p>
              ) : null}
              {!billing ? <p className="mt-1 text-xs text-white/45">{t("Οι πληρωμές δεν είναι ρυθμισμένες (Stripe), οπότε η δημοσίευση είναι ελεύθερη.")}</p> : null}
            </div>
            <PublishButton siteId={site.id} label={site.lastPublishedAt ? t("Δημοσίευση αλλαγών") : t("Δημοσίευση")} />
          </div>
        )}
      </Section>

      </>
      ) : null}

      {isOwner ? (
      <>
      {/* Plans */}
      <Section icon={Layers} title={t("Πακέτο")} id="plan">
        <div className="grid gap-4 lg:grid-cols-3">
          {PLAN_IDS.map((pid) => {
            const p = PLANS[pid];
            const current = pid === site.plan && (subscribed || !billing);
            return (
              <div
                key={pid}
                className={
                  current
                    ? "rounded-2xl bg-gradient-to-br from-blue-600/30 via-purple-600/30 to-pink-600/20 p-5 ring-2 ring-purple-400/70"
                    : "rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10"
                }
              >
                <div className="flex items-center justify-between">
                  <div className="font-display text-lg font-bold">{p.name}</div>
                  {current ? <Badge color="green">{t("Τρέχον")}</Badge> : null}
                </div>
                <div className="mt-1">
                  <span className="font-display text-3xl font-extrabold">{p.price}</span>
                  <span className="text-sm text-white/55"> {t("/ μήνα")}</span>
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-white/75">
                  {PLAN_FEATURES[pid].map((f) => (
                    <li key={f}>✓ {t(f)}</li>
                  ))}
                </ul>
                <div className="mt-5">
                  {current ? null : needsCheckout ? (
                    <form action={startCheckout.bind(null, site.id, pid)}>
                      <Button className="w-full">
                        <CreditCard className="h-4 w-4" /> {t("Επιλογή & πληρωμή")}
                      </Button>
                    </form>
                  ) : (
                    <ChangePlanButton siteId={site.id} plan={pid} label={t("Αλλαγή σε {plan}", { plan: p.name })} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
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
      </Section>

      {/* Domain */}
      <Section icon={Globe} title={t("Δικό σας domain")}>
        {!plan.customDomain ? (
          <p className="text-sm text-white/70">
            {t("Το δικό σας domain (π.χ. www.epixeirisi.com) είναι διαθέσιμο στα πακέτα Pro και Business.")}{" "}
            <a href="#plan" className="font-semibold text-purple-300 hover:underline">
              {t("Δείτε τα πακέτα")}
            </a>
          </p>
        ) : site.status === "draft" ? (
          <p className="text-sm text-white/60">{t("Δημοσιεύστε πρώτα τη σελίδα και μετά συνδέστε το domain σας.")}</p>
        ) : (
          <div className="space-y-5">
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
                    <p className="mb-3 text-white/70">{t("Στον πάροχο του domain σας (π.χ. Papaki, GoDaddy) προσθέστε την παρακάτω εγγραφή DNS:")}</p>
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
                            <td className="py-1">{r.value}</td>
                          </tr>
                        ))}
                        {dns?.verification?.map((v) => (
                          <tr key={v.value}>
                            <td className="py-1">{v.type}</td>
                            <td className="py-1">{v.domain}</td>
                            <td className="break-all py-1">{v.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="mt-3 text-xs text-white/60">{t("Οι αλλαγές DNS μπορεί να χρειαστούν έως και 24 ώρες. Το SSL ενεργοποιείται αυτόματα.")}</p>
                  </>
                ) : null}
                <form action={disconnectDomain.bind(null, site.id)} className="mt-3">
                  <button className="text-xs font-medium text-red-300 hover:underline">{t("Αποσύνδεση domain")}</button>
                </form>
              </div>
            ) : null}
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
              <a href={`${site.liveUrl.replace(/\/$/, "")}/sitemap.xml`} target="_blank" rel="noreferrer" className="font-semibold text-purple-300 hover:underline">
                sitemap.xml
              </a>
            ) : null}
            <a href="/help/google" className="font-semibold text-purple-300 hover:underline">
              {t("Οδηγός: να σας βρίσκουν στο Google")}
            </a>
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
        </div>
      </Section>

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
                  <div className="flex items-center gap-2 font-semibold">
                    {!s.read ? <span className="h-2 w-2 rounded-full bg-purple-400" aria-label={t("Νέο")} /> : null}
                    {s.name || t("Χωρίς όνομα")}
                    {s.kind === "booking" ? (
                      <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-bold text-blue-200 ring-1 ring-blue-400/30">{t("Αίτημα κράτησης")}</span>
                    ) : null}
                    <span className="text-sm font-normal text-white/60">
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
                        <button className="font-medium text-purple-300 hover:underline">{t("Σήμανση ως αναγνωσμένο")}</button>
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
            {t("Προσκαλέστε συνεργάτες. Ο Διαχειριστής αλλάζει τα πάντα εκτός από συνδρομή, domain και διαγραφή. Το Προσωπικό βλέπει μόνο παραγγελίες, κρατήσεις και μηνύματα.")}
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
