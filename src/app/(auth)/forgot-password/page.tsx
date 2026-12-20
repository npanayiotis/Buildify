import { getT } from "@/lib/i18n/server";
import { ForgotForm } from "../reset-forms";

export async function generateMetadata() {
  return { title: (await getT())("Ξεχάσατε τον κωδικό;") };
}

export default function ForgotPasswordPage() {
  return <ForgotForm />;
}
