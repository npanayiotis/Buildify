import type { Data } from "@puckeditor/core";
import { makeBlocks } from "./types";

/** Starting content for a page the customer adds later. */
export function presetContent(preset: string, title: string): Data {
  const b = makeBlocks(`p${Date.now().toString(36)}`);
  const hero = b("Hero", { variant: "centered", eyebrow: "", title, subtitle: "", primaryLabel: "", secondaryLabel: "", height: "normal" });
  const content: Data["content"] = (() => {
    switch (preset) {
      case "about":
        return [hero, b("TextImage", {}), b("Team", {})];
      case "services":
        return [hero, b("Cards", {}), b("FAQ", {}), b("CTA", {})];
      case "gallery":
        return [hero, b("Gallery", {})];
      case "contact":
        return [b("Contact", {})];
      case "blog":
        return [b("BlogList", { count: 0 })];
      case "booking":
        return [b("BookingWidget", {})];
      case "shop":
        return [b("Products", {})];
      default:
        return [hero];
    }
  })();
  return { root: { props: { title, description: "" } }, content } as Data;
}
