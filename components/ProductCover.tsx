import { Monogram } from "./Monogram";
import type { Product } from "@/lib/db/schema";

export function ProductCover({
  product,
  className,
}: {
  product: Pick<Product, "id" | "title" | "slug" | "coverImagePath">;
  className?: string;
}) {
  if (product.coverImagePath) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={`/api/cover/${product.id}`}
        alt={product.title}
        className={className}
        loading="lazy"
      />
    );
  }
  return <Monogram title={product.title} seed={product.slug} className={className} />;
}
