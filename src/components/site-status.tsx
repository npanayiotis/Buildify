import type { Site } from "@/lib/db";
import { Badge } from "./ui";

export function SiteStatusBadge({ status }: { status: Site["status"] }) {
  switch (status) {
    case "live":
      return <Badge color="green">● Online</Badge>;
    case "deploying":
      return <Badge color="blue">Δημοσιεύεται...</Badge>;
    case "failed":
      return <Badge color="red">Σφάλμα δημοσίευσης</Badge>;
    case "suspended":
      return <Badge color="yellow">Σε αναστολή</Badge>;
    default:
      return <Badge>Πρόχειρο</Badge>;
  }
}
