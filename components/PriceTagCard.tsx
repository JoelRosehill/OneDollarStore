import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { ProductCover } from "./ProductCover";
import { PriceTag } from "./PriceTag";
import { CATEGORY_LABELS, productAisles, type Product } from "@/lib/db/schema";

/**
 * Server component. Hover lift + slight tilt are pure CSS (see `.tag-card` in
 * globals.css) so GSAP, not Motion, owns all JS-driven motion in the app.
 * The `reveal-card` class is the target for the scroll reveal (ScrollReveal).
 */
export function PriceTagCard({
  product,
  owned = false,
  featured = false,
}: {
  product: Product;
  owned?: boolean;
  featured?: boolean;
}) {
  return (
    <div className="tag-card reveal-card crate group h-full rounded-[10px] p-3">
      <Link href={`/tools/${product.slug}`} className="flex h-full flex-col">
        <div className="relative overflow-hidden rounded-[8px] border border-black/40">
          <ProductCover
            product={product}
            className={`w-full object-cover ${featured ? "aspect-[16/9]" : "aspect-[4/3]"}`}
          />
          <span className="absolute left-2 top-2">
            <PriceTag cents={product.priceCents} />
          </span>
          {owned && (
            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-sage-600/90 px-2 py-1 text-xs font-semibold text-walnut-900">
              <CheckCircle weight="fill" size={14} /> Owned
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-1 flex-col">
          <span className="flex flex-wrap gap-1">
            {productAisles(product).map((c) => (
              <span key={c} className="pill">
                {CATEGORY_LABELS[c]}
              </span>
            ))}
          </span>
          <h3 className="mt-2 font-display text-lg font-bold leading-tight text-chalk">
            {product.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-chalk-dim">
            {product.summary}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-vermilion-400 transition-transform group-hover:translate-x-0.5">
            {owned ? "Open in library" : "See the tool"} →
          </span>
        </div>
      </Link>
    </div>
  );
}
