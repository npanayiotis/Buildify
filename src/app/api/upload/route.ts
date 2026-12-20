import { put } from "@vercel/blob";
import { getUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { randomSuffix } from "@/lib/utils";

const MAX = 4 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/avif"];

/** Image upload for the editor, stored on Vercel Blob. */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Συνδεθείτε ξανά." }, { status: 401 });
  if (!env.blobToken) {
    return Response.json({ error: "Το ανέβασμα εικόνων δεν είναι ρυθμισμένο (BLOB_READ_WRITE_TOKEN). Επικολλήστε έναν σύνδεσμο εικόνας." }, { status: 501 });
  }
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Δεν βρέθηκε αρχείο." }, { status: 400 });
  if (!TYPES.includes(file.type)) return Response.json({ error: "Επιτρέπονται μόνο εικόνες." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Η εικόνα πρέπει να είναι έως 4MB." }, { status: 400 });

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const blob = await put(`uploads/${user.id}/${Date.now()}-${randomSuffix(6)}.${ext}`, file, {
    access: "public",
    token: env.blobToken,
    contentType: file.type,
  });
  return Response.json({ url: blob.url });
}
