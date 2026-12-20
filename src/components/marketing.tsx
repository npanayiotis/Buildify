import Link from "next/link";
import { getUser } from "@/lib/auth";
import { ButtonLink, Logo } from "./ui";

export async function MarketingHeader() {
  const user = await getUser();
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-100 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/templates" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 sm:block">
            Templates
          </Link>
          <Link href="/#pricing" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 sm:block">
            Τιμή
          </Link>
          {user ? (
            <ButtonLink href="/dashboard">Οι σελίδες μου</ButtonLink>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900">
                Σύνδεση
              </Link>
              <ButtonLink href="/signup">Ξεκινήστε δωρεάν</ButtonLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-10 text-sm text-zinc-500">
        <Logo className="text-zinc-900" />
        <span>© {new Date().getFullYear()} Buildify</span>
      </div>
    </footer>
  );
}
