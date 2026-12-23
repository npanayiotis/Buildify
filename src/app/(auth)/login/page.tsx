import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { AuthForm } from "../auth-form";
import { getT } from "@/lib/i18n/server";
import { googleEnabled } from "@/lib/env";

export async function generateMetadata() {
  return { title: (await getT())("Σύνδεση") };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  if (await getUser()) redirect(next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
  return <AuthForm mode="login" next={next} google={googleEnabled()} error={error} />;
}
