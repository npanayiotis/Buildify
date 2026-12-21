import { env } from "@/lib/env";
import { PLATFORM_FEE_PERCENT } from "@/lib/plans";
import { LEGAL_VERSION } from "./docs";

/**
 * The legal entity behind the platform, set in Vercel's environment variables.
 * Until they are set, the legal pages show a placeholder in brackets so it is obvious what is missing.
 */
export function companyInfo(lang: "el" | "en") {
  const el = lang === "el";
  const v = (key: string, fallbackEl: string, fallbackEn: string) => process.env[key]?.trim() || (el ? fallbackEl : fallbackEn);
  return {
    brand: process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "Monderna",
    company: v("LEGAL_COMPANY_NAME", "[Επωνυμία εταιρείας]", "[Company name]"),
    address: v("LEGAL_COMPANY_ADDRESS", "[Διεύθυνση έδρας]", "[Registered address]"),
    reg: v("LEGAL_COMPANY_REG", "[Αρ. εγγραφής ΗΕ]", "[Registration no.]"),
    vat: v("LEGAL_COMPANY_VAT", "[ΑΦΜ/ΦΠΑ]", "[VAT no.]"),
    email: process.env.LEGAL_EMAIL?.trim() || env.supportEmail || (el ? "[email επικοινωνίας]" : "[contact email]"),
    app: env.appUrl.replace(/^https?:\/\//, ""),
    fee: String(PLATFORM_FEE_PERCENT).replace(".", el ? "," : "."),
    date: new Intl.DateTimeFormat(el ? "el-GR" : "en-GB", { dateStyle: "long" }).format(new Date(LEGAL_VERSION)),
  };
}

export const fillTokens = (s: string, info: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k) => info[k] ?? m);
