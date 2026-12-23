/**
 * Stock photos of the templates come from Unsplash. So that visitors' browsers never contact Unsplash (a US company)
 * and pass it their IP address, the photos are served through the platform: /api/img/u/<photo>.
 */
const UNSPLASH = "https://images.unsplash.com/";

export const proxyImage = (src: string, base = process.env.NEXT_PUBLIC_APP_URL ?? "") =>
  src.startsWith(UNSPLASH) ? `${base.replace(/\/$/, "")}/api/img/u/${src.slice(UNSPLASH.length)}` : src;

/** Rewrites every Unsplash address in a finished HTML page (img tags, backgrounds, the shop's product data). */
export const proxyImagesInHtml = (html: string, base: string) => html.split(UNSPLASH).join(`${base.replace(/\/$/, "")}/api/img/u/`);
