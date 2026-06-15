import Link from "next/link";
import { Plus, PencilSimple, Trash, Eye, EyeSlash } from "@phosphor-icons/react/dist/ssr";
import { getAllProducts } from "@/lib/queries";
import { deleteProduct, togglePublish } from "@/app/actions/products";
import { CATEGORY_LABELS, productAisles } from "@/lib/db/schema";
import { formatPrice } from "@/lib/utils";

export default async function AdminProductsPage() {
  const products = await getAllProducts();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-chalk">Products</h1>
          <p className="text-sm text-chalk-dim">
            {products.length} tool{products.length === 1 ? "" : "s"} in the stockroom.
          </p>
        </div>
        <Link href="/admin/products/new" className="sign-btn">
          <Plus weight="bold" /> New tool
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="crate rounded-[12px] px-6 py-16 text-center">
          <p className="text-chalk-dim">No tools yet. Add your first one.</p>
        </div>
      ) : (
        <div className="crate overflow-x-auto rounded-[12px]">
          <table className="w-full min-w-[440px] text-left text-sm">
            <thead className="text-chalk-dim">
              <tr className="border-b border-black/40">
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="hidden px-4 py-3 font-semibold sm:table-cell">Aisle</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-black/20 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`/tools/${p.slug}`}
                      className="font-semibold text-chalk hover:underline"
                    >
                      {p.title}
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 text-chalk-dim sm:table-cell">
                    {productAisles(p)
                      .map((c) => CATEGORY_LABELS[c])
                      .join(", ")}
                  </td>
                  <td className="px-4 py-3 text-chalk">{formatPrice(p.priceCents)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        p.published
                          ? "rounded-full bg-sage-600/80 px-2 py-0.5 text-xs font-semibold text-walnut-900"
                          : "rounded-full bg-walnut-600 px-2 py-0.5 text-xs font-semibold text-chalk-dim"
                      }
                    >
                      {p.published ? "published" : "draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <form action={togglePublish}>
                        <input type="hidden" name="id" value={p.id} />
                        <button
                          type="submit"
                          title={p.published ? "Unpublish" : "Publish"}
                          className="rounded-md p-2 text-chalk-dim hover:bg-walnut-600 hover:text-chalk"
                        >
                          {p.published ? <EyeSlash size={18} /> : <Eye size={18} />}
                        </button>
                      </form>
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        title="Edit"
                        className="rounded-md p-2 text-chalk-dim hover:bg-walnut-600 hover:text-chalk"
                      >
                        <PencilSimple size={18} />
                      </Link>
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <button
                          type="submit"
                          title="Delete"
                          className="rounded-md p-2 text-chalk-dim hover:bg-vermilion-600 hover:text-[#fff7f2]"
                        >
                          <Trash size={18} />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
