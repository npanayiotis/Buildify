import { business } from "./business";
import { gym } from "./gym";
import { law } from "./law";
import { medical } from "./medical";
import { portfolio } from "./portfolio";
import { restaurant } from "./restaurant";
import type { Template } from "./types";

export const TEMPLATES: Template[] = [restaurant, business, portfolio, gym, medical, law];

export function getTemplate(id: string) {
  return TEMPLATES.find((t) => t.id === id);
}

export { PAGE_PRESETS } from "./page-presets";

export type { Template };
