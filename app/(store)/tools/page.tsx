import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { getOwnedProductIds, getPublishedProducts } from "@/lib/queries";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  type Category,
} from "@/lib/db/schema";
import { ProductGrid, EmptyShelf } from "@/components/ProductGrid";
import { SectionHeading } from "@/components/ChalkboardPanel";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata: Metadata = { title: "Browse tools" };

function isCategory(value: string | undefined): value is Category {
  return !!value && (CATEGORIES as readonly string[]).includes(value);
}

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: raw } = await searchParams;
  const category = isCategory(raw) ? raw : undefined;

  const [user, products] = await Promise.all([
    getCurrentUser(),
    getPublishedProducts({ category }),
  ]);
  const ownedIds = await getOwnedProductIds(user?.id);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <SectionHeading
        chalkLabel="Step right in"
        title={category ? CATEGORY_LABELS[category] : "Every tool on the shelf"}
        className="mb-6"
      />

      <div className="mb-8 flex flex-wrap gap-2">
        <FilterLink active={!category} href="/tools" label="All aisles" />
        {CATEGORIES.map((cat) => (
          <FilterLink
            key={cat}
            active={category === cat}
            href={`/tools?category=${cat}`}
            label={CATEGORY_LABELS[cat]}
          />
        ))}
      </div>

      {products.length > 0 ? (
        <ScrollReveal>
          <ProductGrid products={products} ownedIds={ownedIds} />
        </ScrollReveal>
      ) : (
        <EmptyShelf message="No tools in this aisle yet. Try another aisle." />
      )}
    </div>
  );
}

function FilterLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        active
          ? "rounded-full bg-vermilion-500 px-4 py-1.5 text-sm font-semibold text-[#fff7f2]"
          : "rounded-full border border-walnut-500 px-4 py-1.5 text-sm font-semibold text-chalk-dim hover:text-chalk"
      }
    >
      {label}
    </Link>
  );
}
