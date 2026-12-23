import { accounting } from "./accounting";
import { architect } from "./architect";
import { business } from "./business";
import { consultant } from "./consultant";
import { insurance } from "./insurance";
import { itservices } from "./itservices";
import { cafe } from "./cafe";
import { construction } from "./construction";
import { hotel } from "./hotel";
import { realestate } from "./realestate";
import { salon } from "./salon";
import { shop } from "./shop";
import { tutoring } from "./tutoring";
import { technician } from "./technician";
import { gym } from "./gym";
import { law } from "./law";
import { medical } from "./medical";
import { portfolio } from "./portfolio";
import { restaurant } from "./restaurant";
import { withLegalPages } from "./legal-pages";
import type { Template } from "./types";

const ALL: Template[] = [
  restaurant,
  cafe,
  shop,
  salon,
  hotel,
  business,
  realestate,
  construction,
  technician,
  portfolio,
  gym,
  medical,
  law,
  accounting,
  insurance,
  architect,
  consultant,
  itservices,
  tutoring,
];

/** All templates, each with its privacy page (and terms of sale for shops). */
export const TEMPLATES: Template[] = ALL.map(withLegalPages);

export function getTemplate(id: string) {
  return TEMPLATES.find((t) => t.id === id);
}

export { PAGE_PRESETS } from "./page-presets";

export type { Template };
