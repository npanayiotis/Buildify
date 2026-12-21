"use client";

import { useEffect } from "react";
import { ATTRIBUTION_COOKIE } from "@/lib/attribution";

/**
 * Remembers where a visitor first came from (UTM tags, ?ref= partner code, referring site) for 90 days,
 * so a later sign-up can be credited to the right channel. A new campaign link replaces the old one.
 */
export function AttributionCapture() {
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const q = url.searchParams;
      const tagged = q.has("utm_source") || q.has("ref");
      const existing = document.cookie.split("; ").some((c) => c.startsWith(`${ATTRIBUTION_COOKIE}=`));
      if (existing && !tagged) return;
      let referrer = "";
      if (document.referrer) {
        const r = new URL(document.referrer);
        if (r.host !== url.host) referrer = r.host;
      }
      const value = {
        utmSource: q.get("utm_source") ?? undefined,
        utmMedium: q.get("utm_medium") ?? undefined,
        utmCampaign: q.get("utm_campaign") ?? undefined,
        ref: q.get("ref") ?? undefined,
        referrer: referrer || undefined,
        landing: url.pathname.slice(0, 200),
      };
      document.cookie = `${ATTRIBUTION_COOKIE}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${90 * 86400}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    } catch {
      /* never block the page */
    }
  }, []);
  return null;
}
