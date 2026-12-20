import { desc, eq } from "drizzle-orm";
import { ownedSiteOrError } from "@/lib/api";
import { db, formSubmissions } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { planFor } from "@/lib/plans";

const cell = (v: unknown) => {
  const s = String(v ?? "");
  // Guard against spreadsheet formula injection and quote every cell.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** CSV export of form messages (Business plan). Opens directly in Excel (UTF-8 with BOM). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const res = await ownedSiteOrError((await params).id);
  if ("error" in res) return res.error;
  const t = await getT();
  if (!planFor(res.site.plan).exportMessages) {
    return new Response(t("Η εξαγωγή μηνυμάτων είναι διαθέσιμη στο πακέτο Business."), { status: 403 });
  }
  const rows = await db.select().from(formSubmissions).where(eq(formSubmissions.siteId, res.site.id)).orderBy(desc(formSubmissions.createdAt));
  const extraKeys = Array.from(new Set(rows.flatMap((r) => Object.keys(r.data ?? {}))));
  const header = [t("Ημερομηνία"), t("Όνομα"), "Email", t("Τηλέφωνο"), t("Μήνυμα"), ...extraKeys];
  const lines = rows.map((r) =>
    [r.createdAt.toISOString().replace("T", " ").slice(0, 16), r.name, r.email, r.phone, r.message, ...extraKeys.map((k) => r.data?.[k])]
      .map(cell)
      .join(","),
  );
  const csv = "\uFEFF" + [header.map(cell).join(","), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="messages-${res.site.slug}.csv"`,
    },
  });
}
