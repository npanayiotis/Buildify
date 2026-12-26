import "server-only";
import type { Site } from "@/lib/db";
import { emailCallout, emailSmall, escapeHtml } from "@/lib/email";
import { env } from "@/lib/env";
import type { T } from "@/lib/i18n";
import { formatEuro, PLAN_FEATURES, PLAN_IDS, PLANS, SETUP_FROM, type PlanId } from "@/lib/plans";

/**
 * Building blocks for Syrvane's own emails to owners: the plans, the "we set it up for you" offer, the yearly offer,
 * the partner programme. Only for platform emails, never inside emails a business sends to its customers.
 * Everything here is true and checkable: real prices, real guarantees, real deadlines. No invented urgency.
 */
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** Templates whose businesses live on appointments or table bookings: the plan with bookings fits them. */
const BOOKING_TEMPLATES = new Set(["salon", "restaurant", "cafe", "hotel", "gym", "medical", "tutoring", "technician"]);

/** The plan that fits this site best: a shop sells, bookings businesses need the calendar, the rest need a presence. */
export function recommendPlan(site: Pick<Site, "templateId" | "shop">): PlanId {
  if (site.templateId === "shop" || site.shop) return "business";
  if (BOOKING_TEMPLATES.has(site.templateId)) return "pro";
  return "basic";
}

/** The three plans as stacked cards (safe on phones), the recommended one marked. Each card opens the plan chooser. */
export function plansBlock(t: T, href: string, recommend: PlanId) {
  const cards = PLAN_IDS.map((id) => {
    const plan = PLANS[id];
    const best = id === recommend;
    const features = PLAN_FEATURES[id]
      .slice(1, 3)
      .map((f) => `<span style="display:block;color:#52525b">&#10003;&nbsp; ${escapeHtml(t(f))}</span>`)
      .join("");
    // One column, so the card never gets wider than a phone screen.
    return `<tr><td style="padding:0 0 12px">
      <a href="${escapeHtml(href)}" style="text-decoration:none;color:inherit;display:block">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:${best ? "2px solid #7c3aed" : "1px solid #e4e4e7"};border-radius:14px;background:${best ? "#faf8ff" : "#ffffff"}"><tr>
        <td style="padding:16px 18px;font-family:${FONT}">
          ${best ? `<span style="display:inline-block;margin:0 0 8px;padding:3px 10px;border-radius:999px;background:#7c3aed;color:#ffffff;font-size:12px;font-weight:700">${escapeHtml(t("Προτείνεται για εσάς"))}</span><br>` : ""}
          <span style="font-size:17px;font-weight:800;color:#18181b">${escapeHtml(t(plan.name))}</span>
          <span style="display:block;margin:2px 0 10px;font-size:14px;color:#71717a">${escapeHtml(t(plan.tagline))}</span>
          <span style="display:block;margin:0 0 10px"><span style="font-size:26px;font-weight:800;letter-spacing:-0.5px;color:#18181b">${escapeHtml(formatEuro(plan.monthly))}</span><span style="font-size:14px;color:#71717a"> ${escapeHtml(t("/ μήνα"))} · ${escapeHtml(t("τελική τιμή"))}</span></span>
          <span style="font-size:14px;line-height:1.6">${features}</span>
        </td>
      </tr></table></a>
    </td></tr>`;
  }).join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 0">${cards}</table>
    <p style="margin:4px 0 0;font-family:${FONT};font-size:14px;color:#3f3f46">${t("Με ετήσια πληρωμή: {strong}.", { strong: `<strong>${escapeHtml(t("2 μήνες δώρο"))}</strong>` })}</p>`;
}

/** "No time? We set it up for you": the representative package, from €149 once, next to a plan. */
export function setupOffer(t: T) {
  return emailCallout(
    t("Δεν έχετε χρόνο να την τελειώσετε;"),
    t("Με το πακέτο «Με εκπρόσωπο» τη στήνουμε εμείς με τα δικά σας κείμενα και φωτογραφίες, συνδέουμε το domain σας και σας δείχνουμε πώς να την αλλάζετε. Από {price} εφάπαξ, μαζί με ένα από τα πακέτα.", {
      price: `<strong>${escapeHtml(SETUP_FROM)}</strong>`,
    }),
    { href: `${env.appUrl}/contact?topic=setup`, label: t("Ζητήστε να σας καλέσουμε") },
  );
}

/** What makes saying yes easy, all of it true. */
export const trustLine = (t: T) => emailSmall(escapeHtml(t("Χωρίς δέσμευση · Ακύρωση όποτε θέλετε · 14 μέρες για να πάρετε πίσω όλα τα χρήματα")));

/** The classic P.S.: people read it even when they skim the rest. */
export const helpPs = (t: T) => emailSmall(escapeHtml(t("Υ.Γ. Έχετε κάποια ερώτηση; Απαντήστε σε αυτό το email: απαντάμε μέσα σε μία εργάσιμη.")));

/** For owners who pay monthly: yearly is ten months' price for twelve. */
export function yearlyOffer(t: T, href: string) {
  return emailCallout(t("Δύο μήνες δώρο με την ετήσια χρέωση"), escapeHtml(t("Περάστε σε ετήσια χρέωση: πληρώνετε 10 μήνες και έχετε τη σελίδα σας 12.")), {
    href,
    label: t("Αλλαγή σε ετήσια"),
  });
}

/** The partner programme: 20% of every payment of each customer they bring. */
export function partnerOffer(t: T) {
  return emailCallout(t("Ξέρετε κάποιον που χρειάζεται ιστοσελίδα;"), escapeHtml(t("Γίνετε συνεργάτης της Syrvane και κερδίζετε 20% από κάθε πληρωμή του, κάθε μήνα.")), {
    href: `${env.appUrl}/partners`,
    label: t("Δείτε το πρόγραμμα συνεργατών"),
  });
}
