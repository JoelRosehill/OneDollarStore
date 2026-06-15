import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  DownloadSimple,
  FileZip,
  CheckCircle,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";
import { getProductBySlug } from "@/lib/queries";
import { getCurrentUser, userOwnsProduct } from "@/lib/auth/session";
import { CATEGORY_LABELS, productAisles } from "@/lib/db/schema";
import { ProductCover } from "@/components/ProductCover";
import { PriceTag } from "@/components/PriceTag";
import { ScrollSwing } from "@/components/ScrollSwing";
import { Markdown } from "@/components/Markdown";
import { startCheckout } from "@/app/actions/checkout";
import { formatPrice, parseTags } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Tool not found" };
  return { title: product.title, description: product.summary };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.published) notFound();

  const user = await getCurrentUser();
  const owned = await userOwnsProduct(user, product.id);
  const tags = parseTags(product.tags);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10">
      <Link
        href="/tools"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-chalk-dim hover:text-chalk"
      >
        <ArrowLeft weight="bold" /> Back to the shelves
      </Link>

      <div className="grid gap-8 md:grid-cols-[1.1fr_1fr]">
        {/* Cover */}
        <div className="crate overflow-hidden rounded-[14px] p-3">
          <div className="overflow-hidden rounded-[10px] border border-black/40">
            <ProductCover
              product={product}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        {/* Buy panel */}
        <div>
          <span className="flex flex-wrap gap-1.5">
            {productAisles(product).map((c) => (
              <span key={c} className="pill">
                {CATEGORY_LABELS[c]}
              </span>
            ))}
          </span>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight tracking-tight text-chalk">
            {product.title}
          </h1>
          <p className="mt-3 text-lg text-chalk-dim">{product.summary}</p>

          <div className="mt-6">
            <ScrollSwing origin="14% 6%">
              <PriceTag cents={product.priceCents} className="scale-125 origin-left" />
            </ScrollSwing>
          </div>

          <div className="mt-8">
            {owned ? (
              <div className="flex flex-col gap-3">
                <span className="inline-flex items-center gap-2 font-semibold text-sage-500">
                  <CheckCircle weight="fill" /> In your library
                </span>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/api/download/${product.id}`}
                    className="sign-btn"
                    prefetch={false}
                  >
                    <DownloadSimple weight="bold" /> Download .zip
                  </Link>
                  <Link href="/library" className="wood-btn">
                    Open library
                  </Link>
                </div>
              </div>
            ) : (
              <form action={startCheckout}>
                <input type="hidden" name="productId" value={product.id} />
                <button type="submit" className="sign-btn text-base">
                  Buy for {formatPrice(product.priceCents)}
                </button>
              </form>
            )}
          </div>

          <ul className="mt-8 flex flex-col gap-2 text-sm text-chalk-dim">
            <li className="flex items-center gap-2">
              <FileZip className="text-vermilion-400" /> Instant download, a single
              .zip you keep forever.
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="text-vermilion-400" /> Downloads stay in your
              library, tied to your account.
            </li>
          </ul>
        </div>
      </div>

      {/* Description */}
      <section className="mt-12 max-w-[65ch]">
        <h2 className="font-display text-2xl font-bold text-chalk">
          What this tool does
        </h2>
        <Markdown className="mt-3">
          {product.description || product.summary}
        </Markdown>

        {tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="pill">
                #{t}
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
