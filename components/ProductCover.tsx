import { Monogram } from "./Monogram";
import { PixelIcon } from "./PixelIcon";
import { parseIcon } from "@/lib/icon";
import type { Product } from "@/lib/db/schema";

export function ProductCover({
  product,
  className,
}: {
  product: Pick<
    Product,
    "id" | "title" | "slug" | "coverImagePath" | "iconData"
  >;
  className?: string;
}) {
  // Priority: pixel-art icon, then uploaded cover image, then monogram.
  const icon = parseIcon(product.iconData);
  if (icon) {
    return <PixelIcon icon={icon} className={className} />;
  }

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

  return (
    <Monogram title={product.title} seed={product.slug} className={className} />
  );
}
