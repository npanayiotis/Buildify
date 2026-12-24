import Link from "next/link";
import { BookOpen, Clock, Mail, MessageCircle, Phone, Sparkles } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { PLAN_IDS, PLANS } from "@/lib/plans";
import { sellableTemplates } from "@/lib/platform";
import { ContactForm } from "./form";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Επικοινωνία και υποστήριξη"),
    description: t("Είμαστε εδώ για να σας βοηθήσουμε: ζητήστε να σας φτιάξει τη σελίδα ένας εκπρόσωπός μας ή κάντε μας μια ερώτηση."),
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const [t, { topic }, templates] = await Promise.all([getT(), searchParams, sellableTemplates().catch(() => [])]);
  const phone = process.env.NEXT_PUBLIC_SUPPORT_PHONE;
  const hours = process.env.NEXT_PUBLIC_SUPPORT_HOURS ?? t("Δευτέρα έως Παρασκευή, 9:00–18:00");
  const channels = [
    { icon: MessageCircle, title: t("Βοηθός Syrvane"), text: t("Άμεσες απαντήσεις, όλο το 24ωρο. Πατήστε το κουμπί κάτω δεξιά."), href: undefined },
    ...(env.supportEmail ? [{ icon: Mail, title: "Email", text: env.supportEmail, href: `mailto:${env.supportEmail}` }] : []),
    ...(phone
      ? [{ icon: Phone, title: t("Τηλέφωνο και WhatsApp"), text: phone, href: `https://wa.me/${phone.replace(/\D/g, "")}` }]
      : []),
    { icon: BookOpen, title: t("Οδηγοί βήμα-βήμα"), text: t("Για ό,τι θέλετε να κάνετε μόνοι σας."), href: "/help" },
  ];
  return (
    <div className="mn-bg relative min-h-screen overflow-x-clip">
      <MarketingHeader />
      <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-14 outline-none md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-violet-deep">
              <Sparkles className="h-4 w-4" aria-hidden /> {t("Είμαστε εδώ για εσάς")}
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.04em] md:text-5xl">{t("Άνθρωποι που απαντούν, στη γλώσσα σας.")}</h1>
            <p className="mt-4 text-lg leading-relaxed text-white/75">
              {t("Είτε θέλετε να σας φτιάξουμε εμείς τη σελίδα, είτε κολλήσατε κάπου, είτε έχετε απλώς μια ερώτηση: γράψτε μας. Απαντάμε μέσα σε μία εργάσιμη μέρα.")}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-white/65">
              <Clock className="h-4 w-4" aria-hidden /> {hours}
            </p>
            <ul className="mt-8 space-y-3">
              {channels.map((c) => {
                const inner = (
                  <span className="flex items-start gap-4 rounded-2xl border border-white/12 bg-white/[0.05] p-4 transition group-hover:border-white/30">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500">
                      <c.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block font-semibold">{c.title}</span>
                      <span className="block text-sm text-white/70">{c.text}</span>
                    </span>
                  </span>
                );
                return (
                  <li key={c.title}>
                    {c.href ? (
                      <Link href={c.href} className="group block rounded-2xl">
                        {inner}
                      </Link>
                    ) : (
                      inner
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-sm text-white/60">
              {t("Έχετε ήδη λογαριασμό;")}{" "}
              <Link href="/dashboard/support" className="font-semibold text-violet-deep hover:underline">
                {t("Ανοίξτε αίτημα υποστήριξης από τον πίνακά σας")}
              </Link>
            </p>
          </div>
          <div>
            <ContactForm
              topic={topic ?? "setup"}
              templates={templates.map((x) => ({ id: x.id, name: t(x.name) }))}
              plans={PLAN_IDS.map((id) => ({ id, name: `${t(PLANS[id].name)} (${PLANS[id].price}${t("/μήνα")})` }))}
            />
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
