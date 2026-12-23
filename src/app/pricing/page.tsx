import { redirect } from "next/navigation";

/** People often type /pricing: send them to the prices on the home page. */
export default function PricingRedirect() {
  redirect("/#pricing");
}
