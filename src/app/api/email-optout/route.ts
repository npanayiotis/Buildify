import { eq } from "drizzle-orm";
import { db, users } from "@/lib/db";
import { validOptOut } from "@/lib/growth-emails";

const page = (title: string, text: string) =>
  new Response(
    `<!doctype html><html lang="el"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font-family:system-ui;max-width:480px;margin:15vh auto;padding:0 24px;color:#18181b"><h1 style="font-size:22px">${title}</h1><p>${text}</p></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" } },
  );

/** One-click stop for tips and monthly reports. Receipts and account emails keep coming. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("u") ?? "";
  const token = url.searchParams.get("t") ?? "";
  if (!userId || !validOptOut(userId, token)) return page("Ο σύνδεσμος δεν ισχύει", "Ανοίξτε τον σύνδεσμο από το τελευταίο email που λάβατε.");
  await db.update(users).set({ emailOptOut: true }).where(eq(users.id, userId));
  return page("Δεν θα λαμβάνετε άλλα τέτοια email", "Σταματήσαμε τις συμβουλές και τις μηνιαίες αναφορές. Τα email για πληρωμές, κρατήσεις και μηνύματα συνεχίζουν κανονικά.");
}
