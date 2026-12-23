import { put } from "@vercel/blob";
import { getUser } from "@/lib/auth";
import { db, media } from "@/lib/db";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { rateLimitedShared } from "@/lib/public-api";
import { randomSuffix } from "@/lib/utils";

const MAX = 4 * 1024 * 1024;
const PER_HOUR = 60;
const PER_DAY = 300;

/** The real type of the file, read from its first bytes. The browser's label (file.type) is not trusted. */
function sniff(b: Buffer): string | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length >= 6 && /^GIF8[79]a$/.test(b.subarray(0, 6).toString("latin1"))) return "image/gif";
  if (b.length >= 12 && b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  if (b.length >= 12 && b.subarray(4, 8).toString("latin1") === "ftyp" && /^avi[fs]$/.test(b.subarray(8, 12).toString("latin1"))) return "image/avif";
  const head = b.subarray(0, 1024).toString("utf8").replace(/^\uFEFF/, "").trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return "image/svg+xml";
  return null;
}

/** An SVG may only be a drawing: no scripts, event handlers, embedded pages or links to other files. */
function safeSvg(b: Buffer) {
  const text = b.toString("utf8");
  return !/<script|<foreignObject|<iframe|<embed|<object|\son[a-z]+\s*=|javascript:|data:text\/html|<!ENTITY|(?:xlink:)?href\s*=\s*["']\s*(?!#)/i.test(text);
}

/**
 * Image upload for the editor. Stored on Vercel Blob when configured,
 * otherwise in the database and served from /media/<id>, so uploads always work.
 */
export async function POST(req: Request) {
  const t = await getT();
  const user = await getUser();
  if (!user) return Response.json({ error: t("Συνδεθείτε ξανά.") }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: t("Δεν βρέθηκε αρχείο.") }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: t("Η εικόνα πρέπει να είναι έως 4MB.") }, { status: 400 });
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return Response.json({ error: t("Επιτρέπονται μόνο εικόνες (JPG, PNG, WebP, GIF, SVG, AVIF).") }, { status: 400 });
  if (type === "image/svg+xml" && !safeSvg(bytes)) return Response.json({ error: t("Αυτό το SVG περιέχει κώδικα και δεν μπορεί να ανέβει. Δοκιμάστε PNG ή JPG.") }, { status: 400 });
  // Fair use, so nobody can fill the storage: per account, per hour and per day.
  if ((await rateLimitedShared(`upload-h:${user.id}`, PER_HOUR, 3600_000)) || (await rateLimitedShared(`upload-d:${user.id}`, PER_DAY, 86_400_000)))
    return Response.json({ error: t("Ανεβάσατε πολλές εικόνες σε λίγο χρόνο. Δοκιμάστε ξανά αργότερα.") }, { status: 429 });
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp", "image/avif": "avif", "image/svg+xml": "svg" }[type];

  if (env.blobToken) {
    const blob = await put(`uploads/${user.id}/${Date.now()}-${randomSuffix(6)}.${ext}`, bytes, {
      access: "public",
      token: env.blobToken,
      contentType: type,
    });
    return Response.json({ url: blob.url });
  }

  const [row] = await db.insert(media).values({ userId: user.id, contentType: type, size: bytes.length, data: bytes }).returning({ id: media.id });
  return Response.json({ url: `${env.appUrl}/media/${row.id}` });
}
