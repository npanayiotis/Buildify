import { Fragment } from "react";
import type { ComponentData, Data, PuckContext } from "@puckeditor/core";
import type { SiteMetadata } from "@/lib/types";
import { puckConfig } from "./config";

/**
 * Renders Puck data without React hooks, so it works inside route handlers
 * (react-dom/server on the server layer). Our blocks are plain components
 * without slots, so a direct walk over `content` is all that's needed.
 */
export function StaticPage({ data, metadata }: { data: Data; metadata: SiteMetadata }) {
  const puck: PuckContext = { renderDropZone: () => null, metadata, isEditing: false, dragRef: null };
  const components = puckConfig.components as Record<string, { render: (props: never) => React.ReactNode }>;
  const Root = puckConfig.root!.render! as (props: never) => React.ReactNode;

  const blocks = (data.content ?? []).map((item: ComponentData, i: number) => {
    const block = components[item.type];
    if (!block) return null;
    return <Fragment key={(item.props?.id as string) ?? i}>{block.render({ ...item.props, puck, editMode: false } as never)}</Fragment>;
  });

  return <>{Root({ ...(data.root?.props ?? {}), puck, editMode: false, children: blocks } as never)}</>;
}
