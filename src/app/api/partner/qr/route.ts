import QRCode from "qrcode";
import { getUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { partnerOf } from "@/lib/partners";

/** The signed-in partner's QR code (their link), as SVG to show or PNG to print. `?download=1` saves it as a file. */
export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const partner = await partnerOf(user.id);
  if (!partner) return new Response("Not a partner", { status: 404 });
  const url = new URL(req.url);
  const link = `${env.appUrl}/?ref=${partner.code}`;
  const download = url.searchParams.get("download") === "1";
  const name = `syrvane-qr-${partner.code}`;
  const opts = { errorCorrectionLevel: "M" as const, margin: 2, color: { dark: "#120d28", light: "#ffffff" } };
  if (url.searchParams.get("format") === "png") {
    const png = await QRCode.toBuffer(link, { ...opts, type: "png", width: 1200 });
    return new Response(new Uint8Array(png), {
      headers: { "content-type": "image/png", "cache-control": "private, max-age=3600", ...(download ? { "content-disposition": `attachment; filename="${name}.png"` } : {}) },
    });
  }
  const svg = await QRCode.toString(link, { ...opts, type: "svg" });
  return new Response(svg, {
    headers: { "content-type": "image/svg+xml", "cache-control": "private, max-age=3600", ...(download ? { "content-disposition": `attachment; filename="${name}.svg"` } : {}) },
  });
}
