import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n/server";
import { ResetForm } from "../reset-forms";

export async function generateMetadata() {
  return { title: (await getT())("Νέος κωδικός") };
}

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) redirect("/forgot-password");
  return <ResetForm token={token} />;
}
