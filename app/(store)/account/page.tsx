import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { logoutAction } from "@/app/actions/auth";
import { ChalkboardPanel } from "@/components/ChalkboardPanel";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <ChalkboardPanel className="p-8">
        <p className="font-chalk text-2xl text-sage-500">Your counter</p>
        <h1 className="font-display text-3xl font-bold text-chalk">Account</h1>

        <dl className="mt-6 flex flex-col gap-3 text-sm">
          <div className="flex justify-between border-b border-walnut-600 pb-2">
            <dt className="text-chalk-dim">Name</dt>
            <dd className="font-semibold text-chalk">{user.displayName}</dd>
          </div>
          <div className="flex justify-between border-b border-walnut-600 pb-2">
            <dt className="text-chalk-dim">Email</dt>
            <dd className="font-semibold text-chalk">{user.email}</dd>
          </div>
          <div className="flex justify-between border-b border-walnut-600 pb-2">
            <dt className="text-chalk-dim">Role</dt>
            <dd className="font-semibold text-chalk capitalize">{user.role}</dd>
          </div>
        </dl>

        <form action={logoutAction} className="mt-7">
          <button type="submit" className="wood-btn w-full">
            Sign out
          </button>
        </form>
      </ChalkboardPanel>
    </div>
  );
}
