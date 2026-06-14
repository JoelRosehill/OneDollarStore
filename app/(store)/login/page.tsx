import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChalkboardPanel } from "@/components/ChalkboardPanel";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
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
        <p className="font-chalk text-2xl text-sage-500">Welcome back</p>
        <h1 className="font-display text-3xl font-bold text-chalk">Sign in</h1>
        <p className="mt-1 mb-6 text-sm text-chalk-dim">
          Sign in to reach your library and downloads.
        </p>
        <AuthForm mode="login" next={next} />
      </ChalkboardPanel>
    </div>
  );
}
