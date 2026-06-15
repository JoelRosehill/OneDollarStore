import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getLatestPublished,
  getOwnedProductIds,
  getPublishedProducts,
} from "@/lib/queries";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/db/schema";
import { ProductGrid, EmptyShelf } from "@/components/ProductGrid";
import { PriceTagCard } from "@/components/PriceTagCard";
import { SectionHeading } from "@/components/ChalkboardPanel";
import { HangingPostcards } from "@/components/HangingPostcards";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Parallax } from "@/components/Parallax";

export default async function HomePage() {
  const [user, featured, all] = await Promise.all([
    getCurrentUser(),
    getLatestPublished(),
    getPublishedProducts(),
  ]);
  const ownedIds = await getOwnedProductIds(user?.id);
  const rest = all.filter((p) => p.id !== featured?.id).slice(0, 8);

  return (
    <>
      {/* Postcards strapped to a string across the top of the page */}
      <HangingPostcards />

      <div className="mx-auto max-w-[1200px] px-4 pb-10">
      {/* Hero */}
      <section className="chalkboard rounded-[16px] p-6 sm:p-8 md:p-12">
        <div className="grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="font-chalk text-2xl text-sage-500 sm:text-3xl">
              Open daily, everything 99&cent;
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-chalk sm:text-4xl md:text-6xl">
              A new useful tool, built and sold every day.
            </h1>
            <p className="mt-4 max-w-md text-chalk-dim">
              Small, sharp tools for programmers, designers, and everyday
              computer users. Built on camera, zipped up, and stocked on the
              shelf for less than a dollar.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/tools" className="sign-btn justify-center">
                Browse the shelves <ArrowRight weight="bold" />
              </Link>
              {!user && (
                <Link href="/register" className="wood-btn justify-center">
                  Join the store
                </Link>
              )}
            </div>
          </div>

          {featured && (
            <Parallax distance={34}>
              <p className="mb-2 font-chalk text-xl text-sage-500">
                Today&rsquo;s drop
              </p>
              <PriceTagCard product={featured} owned={ownedIds.has(featured.id)} featured />
            </Parallax>
          )}
        </div>
      </section>

      {/* Aisle shortcuts */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/tools?category=${cat}`}
            className="crate group flex items-center justify-between rounded-[12px] px-5 py-4"
          >
            <span className="font-display text-lg font-bold text-chalk">
              {CATEGORY_LABELS[cat]}
            </span>
            <ArrowRight
              className="text-vermilion-400 transition-transform group-hover:translate-x-1"
              weight="bold"
            />
          </Link>
        ))}
      </section>

      {/* Latest */}
      <section className="mt-12">
        <SectionHeading
          chalkLabel="Fresh on the shelf"
          title="Latest tools"
          className="mb-6"
        />
        {rest.length > 0 ? (
          <ScrollReveal>
            <ProductGrid products={rest} ownedIds={ownedIds} />
          </ScrollReveal>
        ) : (
          <EmptyShelf message="The first tools are on their way. Check back soon." />
        )}
      </section>
      </div>
    </>
  );
}
