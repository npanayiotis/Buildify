import "server-only";
import { del } from "@vercel/blob";
import { inArray, sql } from "drizzle-orm";
import { db, media } from "@/lib/db";
import { env } from "@/lib/env";

/**
 * Photos uploaded for a site are removed when the site is deleted (cost, and the owner's data under GDPR).
 *
 * Uploads are stored per person (uploads/<userId>/...), not per site, and the same file can be used on two sites
 * of the same owner. So a file is removed only if no other site of the people who uploaded it still uses it.
 */
const BLOB_URL = /https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/uploads\/([0-9a-f-]{36})\/[^"'\s)\\<>?#]+/gi;
const MEDIA_URL = /\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi;
/** Tables with a site_id that never hold image addresses (visits, payments, messages...). */
const NO_IMAGES = new Set(["site_visits", "payments", "partner_commissions", "notifications", "site_members", "form_submissions", "bookings", "support_tickets"]);

let tableCache: string[] | null = null;
async function siteTables() {
  if (!tableCache) {
    const res = await db.execute(sql`select table_name from information_schema.columns where table_schema = 'public' and column_name = 'site_id'`);
    tableCache = res.rows.map((r) => String(r.table_name)).filter((n) => /^[a-z_][a-z0-9_]*$/.test(n) && !NO_IMAGES.has(n));
  }
  return tableCache;
}

/** Everything stored for these sites (their rows and the rows that belong to them), as one text. */
async function siteText(siteIds: string[]) {
  if (!siteIds.length) return "";
  const ids = sql.join(
    siteIds.map((id) => sql`${id}`),
    sql`, `,
  );
  const parts: string[] = [];
  const own = await db.execute(sql`select coalesce(string_agg(row_to_json(t)::text, ' '), '') as x from sites t where t.id in (${ids})`);
  parts.push(String(own.rows[0]?.x ?? ""));
  for (const table of await siteTables()) {
    const res = await db.execute(sql`select coalesce(string_agg(row_to_json(t)::text, ' '), '') as x from ${sql.identifier(table)} t where t.site_id in (${ids})`);
    parts.push(String(res.rows[0]?.x ?? ""));
  }
  return parts.join(" ");
}

export type SiteUploads = { blobs: string[]; media: string[] };

/** The uploaded files this site uses and no other site of their uploaders does. Call it before deleting the site. */
export async function uploadsOnlyIn(siteId: string): Promise<SiteUploads> {
  const text = await siteText([siteId]);
  const blobs = new Set<string>();
  const mediaIds = new Set<string>();
  const uploaders = new Set<string>();
  for (const m of text.matchAll(BLOB_URL)) {
    blobs.add(m[0]);
    uploaders.add(m[1].toLowerCase());
  }
  for (const m of text.matchAll(MEDIA_URL)) mediaIds.add(m[1].toLowerCase());
  if (!blobs.size && !mediaIds.size) return { blobs: [], media: [] };
  if (mediaIds.size) {
    const rows = await db.select({ userId: media.userId }).from(media).where(inArray(media.id, [...mediaIds]));
    for (const r of rows) uploaders.add(r.userId);
  }
  const people = sql.join(
    [...uploaders].map((u) => sql`${u}`),
    sql`, `,
  );
  const others = uploaders.size
    ? await db.execute(
        sql`select id from sites where id <> ${siteId} and (user_id in (${people}) or id in (select site_id from site_members where user_id in (${people})))`,
      )
    : { rows: [] };
  const otherText = await siteText(others.rows.map((r) => String(r.id)));
  return {
    blobs: [...blobs].filter((url) => !otherText.includes(url)),
    media: [...mediaIds].filter((id) => !otherText.toLowerCase().includes(`/media/${id}`)),
  };
}

/** Removes the files found by uploadsOnlyIn. Never throws: a file left behind is only storage. */
export async function deleteUploads(found: SiteUploads | null) {
  if (!found) return;
  if (found.blobs.length && env.blobToken) {
    for (let i = 0; i < found.blobs.length; i += 500) {
      await del(found.blobs.slice(i, i + 500), { token: env.blobToken }).catch((e) => console.error("delete uploads failed", e));
    }
  }
  if (found.media.length) {
    await db
      .delete(media)
      .where(inArray(media.id, found.media))
      .catch((e) => console.error("delete media failed", e));
  }
}

/** uploadsOnlyIn that never throws (a failed lookup only means the files stay). */
export const safeUploadsOnlyIn = (siteId: string) =>
  uploadsOnlyIn(siteId).catch((e) => {
    console.error("find uploads failed", siteId, e);
    return null;
  });
