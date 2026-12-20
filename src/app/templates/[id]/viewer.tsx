"use client";

import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

export function TemplateViewer({ id, pages }: { id: string; pages: { path: string; title: string }[] }) {
  const [path, setPath] = useState("/");
  const [mobile, setMobile] = useState(false);
  const src = `/templates/${id}/view${path === "/" ? "" : path}`;
  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-3 overflow-x-auto border-b border-zinc-200 bg-white px-4 py-2">
        <div className="flex gap-1">
          {pages.map((p) => (
            <button
              key={p.path}
              onClick={() => setPath(p.path)}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium",
                path === p.path ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100",
              )}
            >
              {p.title}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-lg bg-zinc-100 p-1">
          <button onClick={() => setMobile(false)} className={cn("rounded-md p-1.5", !mobile && "bg-white shadow-sm")} aria-label="Υπολογιστής">
            <Monitor className="h-4 w-4" />
          </button>
          <button onClick={() => setMobile(true)} className={cn("rounded-md p-1.5", mobile && "bg-white shadow-sm")} aria-label="Κινητό">
            <Smartphone className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex flex-1 justify-center overflow-hidden p-4">
        <iframe
          key={src}
          src={src}
          title="Προεπισκόπηση template"
          className={cn("h-full rounded-xl border border-zinc-200 bg-white shadow-xl transition-all", mobile ? "w-[390px]" : "w-full")}
        />
      </div>
    </>
  );
}
