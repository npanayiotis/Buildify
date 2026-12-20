"use client";

import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n";

export function TemplateViewer({ id, pages }: { id: string; pages: { path: string; title: string }[] }) {
  const t = useT();
  const [path, setPath] = useState("/");
  const [mobile, setMobile] = useState(false);
  const src = `/templates/${id}/view${path === "/" ? "" : path}`;
  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-3 overflow-x-auto border-b border-white/10 bg-white/[0.06] px-4 py-2">
        <div className="flex gap-1">
          {pages.map((p) => (
            <button
              key={p.path}
              onClick={() => setPath(p.path)}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium",
                path === p.path ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white" : "text-white/70 hover:bg-white/5",
              )}
            >
              {p.title}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-lg bg-white/5 p-1">
          <button onClick={() => setMobile(false)} className={cn("rounded-md p-1.5", !mobile && "bg-white/20 shadow-sm")} aria-label={t("Υπολογιστής")}>
            <Monitor className="h-4 w-4" />
          </button>
          <button onClick={() => setMobile(true)} className={cn("rounded-md p-1.5", mobile && "bg-white/20 shadow-sm")} aria-label={t("Κινητό")}>
            <Smartphone className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex flex-1 justify-center overflow-hidden p-4">
        <iframe
          key={src}
          src={src}
          title={t("Προεπισκόπηση")}
          className={cn("h-full rounded-xl border border-white/10 bg-white/[0.06] shadow-xl transition-all", mobile ? "w-[390px]" : "w-full")}
        />
      </div>
    </>
  );
}
