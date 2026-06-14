import { PriceTagCard } from "./PriceTagCard";
import type { Product } from "@/lib/db/schema";

export function ProductGrid({
  products,
  ownedIds,
}: {
  products: Product[];
  ownedIds?: Set<string>;
}) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <PriceTagCard
          key={p.id}
          product={p}
          owned={ownedIds?.has(p.id) ?? false}
        />
      ))}
    </div>
  );
}

export function EmptyShelf({ message }: { message: string }) {
  return (
    <div className="crate rounded-[12px] px-6 py-16 text-center">
      <p className="font-chalk text-3xl text-sage-500">The shelf is bare</p>
      <p className="mt-2 text-chalk-dim">{message}</p>
    </div>
  );
}
