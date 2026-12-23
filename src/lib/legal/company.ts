import { env } from "@/lib/env";
import { PLATFORM_FEE_PERCENT } from "@/lib/plans";
import { LEGAL_VERSION } from "./docs";

/**
 * The legal entity behind the platform, set in Vercel's environment variables.
 * Until they are set, the legal pages show a placeholder in brackets so it is obvious what is missing.
 */
export function companyInfo(lang: "el" | "en" | "ru") {
  const el = lang === "el";
  const ru = lang === "ru";
  const v = (key: string, fallbackEl: string, fallbackEn: string) => process.env[key]?.trim() || (el ? fallbackEl : fallbackEn);
  const reg = process.env.LEGAL_COMPANY_REG?.trim();
  const vat = process.env.LEGAL_COMPANY_VAT?.trim();
  // A company shows its registration and VAT numbers; a person trading in their own name may have neither.
  // Until the provider's name is set at all, the placeholders show what is missing.
  const named = Boolean(process.env.LEGAL_COMPANY_NAME?.trim());
  const ids = [
    reg ? `${el ? "αρ. εγγραφής" : ru ? "рег. №" : "registration no."} ${reg}` : named ? "" : el ? "αρ. εγγραφής [Αρ. εγγραφής ΗΕ]" : "registration no. [Registration no.]",
    vat ? `${el ? "ΑΦΜ/ΦΠΑ" : ru ? "номер НДС" : "VAT no."} ${vat}` : named ? "" : el ? "ΑΦΜ/ΦΠΑ [ΑΦΜ/ΦΠΑ]" : "VAT no. [VAT no.]",
  ].filter(Boolean);
  return {
    ids: ids.length ? `, ${ids.join(", ")}` : "",
    brand: process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "Syrvane",
    company: v("LEGAL_COMPANY_NAME", "[Επωνυμία εταιρείας]", "[Company name]"),
    address: v("LEGAL_COMPANY_ADDRESS", "[Διεύθυνση έδρας]", "[Registered address]"),
    reg: v("LEGAL_COMPANY_REG", "[Αρ. εγγραφής ΗΕ]", "[Registration no.]"),
    vat: v("LEGAL_COMPANY_VAT", "[ΑΦΜ/ΦΠΑ]", "[VAT no.]"),
    email: process.env.LEGAL_EMAIL?.trim() || env.supportEmail || (el ? "[email επικοινωνίας]" : "[contact email]"),
    app: env.appUrl.replace(/^https?:\/\//, ""),
    fee: String(PLATFORM_FEE_PERCENT).replace(".", el ? "," : "."),
    date: new Intl.DateTimeFormat(el ? "el-GR" : ru ? "ru-RU" : "en-GB", { dateStyle: "long" }).format(new Date(LEGAL_VERSION)),
  };
}

export const fillTokens = (s: string, info: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k) => info[k] ?? m);
