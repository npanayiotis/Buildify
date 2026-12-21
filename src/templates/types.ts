import type { Data } from "@puckeditor/core";
import { puckConfig, type BlockProps } from "@/lib/puck/config";
import type { BookingSettings } from "@/lib/db/schema";
import type { PlanId } from "@/lib/plans";
import type { SiteTheme } from "@/lib/types";

export type TemplatePage = { path: string; title: string; description?: string; data: Data; showInNav?: boolean };

/** Sample content created with the site, so blog, shop and booking templates work right away. */
export type TemplateSeed = {
  posts?: { title: string; slug: string; excerpt: string; category: string; coverImage?: string; content: string }[];
  products?: { name: string; description: string; price: number; comparePrice?: number; category: string; images: string[]; stock?: number | null }[];
  booking?: Partial<BookingSettings>;
};

export type Template = {
  id: string;
  name: string;
  category: string;
  description: string;
  /** Lowest plan that includes every feature the template uses. */
  plan?: PlanId;
  theme: SiteTheme;
  pages: TemplatePage[];
  seed?: TemplateSeed;
};

/** Builds a block with a stable, unique id. */
export function makeBlocks(prefix: string) {
  let n = 0;
  return function block<K extends keyof BlockProps>(type: K, props: Partial<BlockProps[K]>) {
    n += 1;
    const defaults = puckConfig.components[type].defaultProps ?? {};
    return { type, props: { ...defaults, ...props, id: `${prefix}-${type}-${n}` } };
  };
}

export function page(path: string, title: string, description: string, content: Data["content"]): TemplatePage {
  return { path, title, description, data: { root: { props: { title, description } }, content } as Data };
}

export const img = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
