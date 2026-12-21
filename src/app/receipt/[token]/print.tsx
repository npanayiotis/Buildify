"use client";

export function PrintButton({ label }: { label: string }) {
  return (
    <button onClick={() => window.print()} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white print:hidden">
      {label}
    </button>
  );
}
