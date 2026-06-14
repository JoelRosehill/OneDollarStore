import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { getProductById } from "@/lib/queries";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <div>
      <Link
        href="/admin/products"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-chalk-dim hover:text-chalk"
      >
        <ArrowLeft weight="bold" /> Back to products
      </Link>
      <h1 className="mb-6 font-display text-3xl font-bold text-chalk">
        Edit: {product.title}
      </h1>
      <ProductForm product={product} />
    </div>
  );
}
