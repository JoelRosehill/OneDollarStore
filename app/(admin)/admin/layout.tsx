import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ChartBar,
  Package,
  Receipt,
  Storefront,
  SignOut,
} from "@phosphor-icons/react/dist/ssr";
import { getCurrentUser } from "@/lib/auth/session";
import { logoutAction } from "@/app/actions/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  // Customers must not even learn the admin area exists.
  if (user.role !== "admin") notFound();

  return (
    <div className="min-h-[100dvh] bg-walnut-900">
      <header className="border-b border-black/50 bg-walnut-800">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex items-center gap-2 sm:gap-6">
            <Link href="/admin" className="flex shrink-0 items-center gap-2">
              <span className="font-display text-lg font-extrabold text-chalk">
                Stockroom
              </span>
              <span className="pill hidden sm:inline-flex">admin</span>
            </Link>
            <nav className="flex items-center gap-0.5 sm:gap-1">
              <AdminLink href="/admin" icon={<ChartBar size={18} />} label="Dashboard" />
              <AdminLink href="/admin/products" icon={<Package size={18} />} label="Products" />
              <AdminLink href="/admin/orders" icon={<Receipt size={18} />} label="Orders" />
            </nav>
          </div>
          <div className="flex items-center gap-0.5 sm:gap-2">
            <Link
              href="/"
              aria-label="View store"
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-chalk-dim hover:text-chalk sm:px-3"
            >
              <Storefront size={18} />{" "}
              <span className="hidden sm:inline">View store</span>
            </Link>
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
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 py-8">{children}</main>
    </div>
  );
}

function AdminLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-chalk-dim hover:bg-walnut-700 hover:text-chalk sm:px-3"
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
