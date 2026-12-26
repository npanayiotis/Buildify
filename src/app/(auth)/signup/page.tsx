import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { AuthForm } from "../auth-form";
import { getT } from "@/lib/i18n/server";
import { googleEnabled } from "@/lib/env";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Δημιουργία λογαριασμού"),
    description: t("Φτιάξτε δωρεάν λογαριασμό στη Syrvane, διαλέξτε template και έχετε την ιστοσελίδα της επιχείρησής σας online σε λίγα λεπτά."),
    alternates: { canonical: "/signup" },
  };
}

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  if (await getUser()) redirect(next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
  return <AuthForm mode="signup" next={next} google={googleEnabled()} error={error} />;
}
