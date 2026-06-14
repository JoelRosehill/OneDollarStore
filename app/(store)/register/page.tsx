import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChalkboardPanel } from "@/components/ChalkboardPanel";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Join the store" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const { next } = await searchParams;
  if (user) redirect(next ?? "/library");

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <ChalkboardPanel className="p-8">
        <p className="font-chalk text-2xl text-sage-500">Pull up a crate</p>
        <h1 className="font-display text-3xl font-bold text-chalk">
          Join the store
        </h1>
        <p className="mt-1 mb-6 text-sm text-chalk-dim">
          Create an account to buy tools and keep them in your library.
        </p>
        <AuthForm mode="register" next={next} />
      </ChalkboardPanel>
    </div>
  );
}
