import QRCode from "qrcode";
import { getUser } from "@/lib/auth";
import { builtinUrl } from "@/lib/publish";
import { getSiteRole } from "@/lib/sites";

/**
 * QR code of a customer's site, for the shop window, the tables, business cards and flyers: SVG to show and to send
 * to a printer, PNG (2000 px) for anything else. `?download=1` saves it as a file. Only for people on the site's team.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const res = await getSiteRole(user.id, (await params).id);
  if (!res) return new Response("Not found", { status: 404 });
  const { site } = res;
  const link = site.liveUrl ?? builtinUrl(site);
  const url = new URL(req.url);
  const download = url.searchParams.get("download") === "1";
  const name = `qr-${site.slug}`;
  const opts = { errorCorrectionLevel: "M" as const, margin: 2, color: { dark: "#111111", light: "#ffffff" } };
  const disposition = (ext: string): Record<string, string> => (download ? { "content-disposition": `attachment; filename="${name}.${ext}"` } : {});
  if (url.searchParams.get("format") === "png") {
    const png = await QRCode.toBuffer(link, { ...opts, type: "png", width: 2000 });
    return new Response(new Uint8Array(png), { headers: { "content-type": "image/png", "cache-control": "private, max-age=600", ...disposition("png") } });
  }
  const svg = await QRCode.toString(link, { ...opts, type: "svg" });
  return new Response(svg, { headers: { "content-type": "image/svg+xml", "cache-control": "private, max-age=600", ...disposition("svg") } });
}
