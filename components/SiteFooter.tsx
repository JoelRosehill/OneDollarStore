import Link from "next/link";
import { Storefront } from "@phosphor-icons/react/dist/ssr";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-black/50 bg-walnut-900/70">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Storefront size={22} weight="fill" className="text-vermilion-500" />
          <span className="font-display font-bold text-chalk">
            The One Dollar Store
          </span>
        </div>
        <p className="max-w-sm text-sm text-chalk-dim">
          A new useful tool, built and shipped every day. Everything 99 cents.
        </p>
        <div className="flex gap-5 text-sm font-semibold text-chalk-dim">
          <Link href="/tools" className="hover:text-chalk">
            Tools
          </Link>
          <Link href="/library" className="hover:text-chalk">
            Library
          </Link>
          <Link href="/login" className="hover:text-chalk">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
