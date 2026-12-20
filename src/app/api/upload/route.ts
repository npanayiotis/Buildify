import { put } from "@vercel/blob";
import { getUser } from "@/lib/auth";
import { db, media } from "@/lib/db";
import { env } from "@/lib/env";
import { getT } from "@/lib/i18n/server";
import { randomSuffix } from "@/lib/utils";

const MAX = 4 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/avif"];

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
  if (!TYPES.includes(file.type)) return Response.json({ error: t("Επιτρέπονται μόνο εικόνες (JPG, PNG, WebP, GIF, SVG, AVIF).") }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: t("Η εικόνα πρέπει να είναι έως 4MB.") }, { status: 400 });

  if (env.blobToken) {
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const blob = await put(`uploads/${user.id}/${Date.now()}-${randomSuffix(6)}.${ext}`, file, {
      access: "public",
      token: env.blobToken,
      contentType: file.type,
    });
    return Response.json({ url: blob.url });
  }

  const data = Buffer.from(await file.arrayBuffer());
  const [row] = await db.insert(media).values({ userId: user.id, contentType: file.type, size: file.size, data }).returning({ id: media.id });
  return Response.json({ url: `${env.appUrl}/media/${row.id}` });
}
