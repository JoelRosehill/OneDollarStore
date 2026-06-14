import Link from "next/link";
import { Storefront, Bag, User, Wrench } from "@phosphor-icons/react/dist/ssr";
import { getCurrentUser } from "@/lib/auth/session";
import { logoutAction } from "@/app/actions/auth";

export async function SiteNav() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-50 border-b border-black/50 bg-walnut-900/85 backdrop-blur">
      <nav className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2">
          <Storefront size={26} weight="fill" className="text-vermilion-500" />
          <span className="font-display text-lg font-extrabold tracking-tight text-chalk">
            The One Dollar Store
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/tools"
            className="rounded-md px-3 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk"
          >
            Browse tools
          </Link>

          {user ? (
            <>
              <Link
                href="/library"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk"
              >
                <Bag size={18} /> Library
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold text-sage-500 hover:text-sage-600"
                >
                  <Wrench size={18} /> Admin
                </Link>
              )}
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-md px-3 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk"
              >
                <User size={18} /> Sign in
              </Link>
              <Link href="/register" className="sign-btn text-sm">
                Join the store
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
