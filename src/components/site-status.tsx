"use client";

import type { Site } from "@/lib/db";
import { useT } from "./i18n";
import { Badge } from "./ui";

export function SiteStatusBadge({ status }: { status: Site["status"] }) {
  const t = useT();
  switch (status) {
    case "live":
      return <Badge color="green">● Online</Badge>;
    case "deploying":
      return <Badge color="blue">{t("Δημοσιεύεται...")}</Badge>;
    case "failed":
      return <Badge color="red">{t("Σφάλμα δημοσίευσης")}</Badge>;
    case "suspended":
      return <Badge color="yellow">{t("Σε αναστολή")}</Badge>;
    default:
      return <Badge>{t("Πρόχειρο")}</Badge>;
  }
}
