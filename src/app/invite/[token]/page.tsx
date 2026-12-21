import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { ButtonLink, Logo } from "@/components/ui";
import { getUser } from "@/lib/auth";
import { db, siteMembers, sites } from "@/lib/db";
import { getT } from "@/lib/i18n/server";

export const metadata = { robots: { index: false } };

/** Accepting a team invitation: links the signed-in account to the site. */
export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const invite = await db.query.siteMembers.findFirst({ where: eq(siteMembers.inviteToken, token) });
  const site = invite ? await db.query.sites.findFirst({ where: eq(sites.id, invite.siteId), columns: { id: true, name: true } }) : null;
  const user = await getUser();

  if (invite && site && user) {
    if (user.email.toLowerCase() !== invite.email) {
      return (
        <Shell title={t("Η πρόσκληση είναι για άλλο email")}>
          <p className="text-white/75">{t("Η πρόσκληση στάλθηκε στο {email}. Συνδεθείτε με αυτό το email για να την αποδεχτείτε.", { email: invite.email })}</p>
        </Shell>
      );
    }
    await db
      .update(siteMembers)
      .set({ userId: user.id, acceptedAt: new Date(), inviteToken: null })
      .where(and(eq(siteMembers.id, invite.id), eq(siteMembers.siteId, site.id)));
    redirect(`/dashboard/sites/${site.id}`);
  }

  return (
    <Shell title={invite && site ? t("Πρόσκληση για τη σελίδα «{name}»", { name: site.name }) : t("Η πρόσκληση δεν ισχύει")}>
      {invite && site ? (
        <>
          <p className="text-white/75">{t("Συνδεθείτε ή φτιάξτε λογαριασμό με το {email} για να συνεχίσετε.", { email: invite.email })}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={`/login?next=/invite/${token}`}>{t("Σύνδεση")}</ButtonLink>
            <ButtonLink href={`/signup?next=/invite/${token}`} variant="secondary">{t("Δημιουργία λογαριασμού")}</ButtonLink>
          </div>
        </>
      ) : (
        <p className="text-white/75">{t("Ο σύνδεσμος έχει ήδη χρησιμοποιηθεί ή έχει ακυρωθεί. Ζητήστε νέα πρόσκληση από τον ιδιοκτήτη της σελίδας.")}</p>
      )}
    </Shell>
  );
}

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mn-bg grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white/[0.06] p-8">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-bold">{title}</h1>
        <div className="mt-3">{children}</div>
      </div>
    </main>
  );
}
