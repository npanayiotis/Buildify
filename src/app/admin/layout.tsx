import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/ui";
import { pendingCount } from "@/lib/admin";
import { requireAdmin } from "@/lib/platform";
import { AdminNav } from "./nav";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Syrvane admin panel. Only emails in ADMIN_EMAILS get in; everyone else sees a 404. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const pending = await pendingCount();
  return (
    <div className="mn-bg min-h-screen">
      <a href="#content" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-neutral-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Μετάβαση στο περιεχόμενο
      </a>
      <header className="border-b border-white/10 bg-white/[0.06]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-200 ring-1 ring-amber-400/30">Admin</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-white/60">
            <span className="hidden sm:inline">{admin.email}</span>
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-white/80 hover:bg-white/5">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Dashboard
            </Link>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6">
          <AdminNav pending={pending} />
        </div>
      </header>
      <main id="content" tabIndex={-1} className="mx-auto max-w-7xl px-6 py-10 outline-none">
        {children}
      </main>
    </div>
  );
}
