"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle } from "@phosphor-icons/react";
import { ProductCover } from "./ProductCover";
import { PriceTag } from "./PriceTag";
import { CATEGORY_LABELS, type Product } from "@/lib/db/schema";

export function PriceTagCard({
  product,
  owned = false,
  featured = false,
}: {
  product: Product;
  owned?: boolean;
  featured?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      whileHover={reduce ? undefined : { rotate: -1.2, y: -4 }}
      transition={{ type: "spring", stiffness: 220, damping: 16 }}
      className="crate group h-full rounded-[10px] p-3"
    >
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
          <span className="pill self-start">{CATEGORY_LABELS[product.category as keyof typeof CATEGORY_LABELS] ?? product.category}</span>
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
    </motion.div>
  );
}
