import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { getCurrentUser } from "@/lib/auth/session";
import { getOwnedProducts } from "@/lib/queries";
import { SectionHeading } from "@/components/ChalkboardPanel";
import { ProductCover } from "@/components/ProductCover";
import { CATEGORY_LABELS, type Category } from "@/lib/db/schema";

export const metadata: Metadata = { title: "My library" };

export default async function LibraryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/library");

  const products = await getOwnedProducts(user.id);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10">
      <SectionHeading
        chalkLabel={`Welcome, ${user.displayName}`}
        title="Your library"
        className="mb-6"
      />

      {products.length === 0 ? (
        <div className="crate rounded-[12px] px-6 py-16 text-center">
          <p className="font-chalk text-3xl text-sage-500">The shelf is bare</p>
          <p className="mt-2 text-chalk-dim">
            You have not bought any tools yet. Everything is 99 cents.
          </p>
          <Link href="/tools" className="sign-btn mt-6">
            Browse the shelves
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="crate flex flex-col gap-4 rounded-[12px] p-3 sm:flex-row sm:items-center"
            >
              <div className="h-24 w-32 shrink-0 overflow-hidden rounded-[8px] border border-black/40">
                <ProductCover
                  product={product}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="pill">
                  {CATEGORY_LABELS[product.category as Category] ?? product.category}
                </span>
                <h3 className="mt-1.5 font-display text-lg font-bold text-chalk">
                  <Link href={`/tools/${product.slug}`} className="hover:underline">
                    {product.title}
                  </Link>
                </h3>
                <p className="line-clamp-1 text-sm text-chalk-dim">
                  {product.summary}
                </p>
              </div>
              <Link
                href={`/api/download/${product.id}`}
                className="sign-btn shrink-0"
                prefetch={false}
              >
                <DownloadSimple weight="bold" /> Download
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
