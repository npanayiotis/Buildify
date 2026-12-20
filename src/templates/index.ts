import { business } from "./business";
import { cafe } from "./cafe";
import { construction } from "./construction";
import { hotel } from "./hotel";
import { realestate } from "./realestate";
import { salon } from "./salon";
import { shop } from "./shop";
import { tutoring } from "./tutoring";
import { gym } from "./gym";
import { law } from "./law";
import { medical } from "./medical";
import { portfolio } from "./portfolio";
import { restaurant } from "./restaurant";
import type { Template } from "./types";

export const TEMPLATES: Template[] = [
  restaurant,
  cafe,
  shop,
  salon,
  hotel,
  business,
  realestate,
  construction,
  portfolio,
  gym,
  medical,
  law,
  tutoring,
];

export function getTemplate(id: string) {
  return TEMPLATES.find((t) => t.id === id);
}

export { PAGE_PRESETS } from "./page-presets";

export type { Template };
