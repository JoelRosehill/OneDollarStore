import Link from "next/link";
import {
  Storefront,
  Bag,
  User,
  Wrench,
  MagnifyingGlass,
  SignOut,
} from "@phosphor-icons/react/dist/ssr";
import { getCurrentUser } from "@/lib/auth/session";
import { logoutAction } from "@/app/actions/auth";

export async function SiteNav() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-50 border-b border-black/50 bg-walnut-900/85 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-3 sm:h-[68px] sm:px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Storefront size={26} weight="fill" className="text-vermilion-500" />
          <span className="hidden font-display text-lg font-extrabold tracking-tight text-chalk sm:inline">
            The One Dollar Store
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-chalk sm:hidden">
            $1 Store
          </span>
        </Link>

        <div className="flex items-center gap-0.5 sm:gap-2">
          <Link
            href="/tools"
            aria-label="Browse tools"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk sm:px-3"
          >
            <MagnifyingGlass size={18} className="sm:hidden" />
            <span className="hidden sm:inline">Browse tools</span>
          </Link>

          {user ? (
            <>
              <Link
                href="/library"
                aria-label="Library"
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk sm:px-3"
              >
                <Bag size={18} /> <span className="hidden sm:inline">Library</span>
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  aria-label="Admin"
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-sage-500 hover:text-sage-600 sm:px-3"
                >
                  <Wrench size={18} /> <span className="hidden sm:inline">Admin</span>
                </Link>
              )}
              <form action={logoutAction}>
                <button
                  type="submit"
                  aria-label="Sign out"
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk sm:px-3"
                >
                  <SignOut size={18} className="sm:hidden" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                aria-label="Sign in"
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk sm:px-3"
              >
                <User size={18} /> <span className="hidden sm:inline">Sign in</span>
              </Link>
              <Link href="/register" className="sign-btn shrink-0 px-3 text-sm">
                Join<span className="hidden sm:inline">&nbsp;the store</span>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
