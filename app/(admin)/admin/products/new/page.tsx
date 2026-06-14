import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <Link
        href="/admin/products"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-chalk-dim hover:text-chalk"
      >
        <ArrowLeft weight="bold" /> Back to products
      </Link>
      <h1 className="mb-6 font-display text-3xl font-bold text-chalk">
        New tool
      </h1>
      <ProductForm />
    </div>
  );
}
