import type { Data } from "@puckeditor/core";
import { puckConfig, type BlockProps } from "@/lib/puck/config";
import type { SiteTheme } from "@/lib/types";

export type TemplatePage = { path: string; title: string; description?: string; data: Data };

export type Template = {
  id: string;
  name: string;
  category: string;
  description: string;
  theme: SiteTheme;
  pages: TemplatePage[];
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
