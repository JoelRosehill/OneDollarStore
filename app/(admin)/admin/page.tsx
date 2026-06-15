import Link from "next/link";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { getAdminStats, getRecentOrders } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";

export default async function AdminDashboard() {
  const [stats, orders] = await Promise.all([
    getAdminStats(),
    getRecentOrders(8),
  ]);

  const cards = [
    { label: "Products", value: String(stats.productCount) },
    { label: "Published", value: String(stats.publishedCount) },
    { label: "Paid orders", value: String(stats.orderCount) },
    { label: "Gross sales", value: formatPrice(stats.grossCents) },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-chalk">Dashboard</h1>
          <p className="text-sm text-chalk-dim">A quick look at the shop floor.</p>
        </div>
        <Link href="/admin/products/new" className="sign-btn">
          <Plus weight="bold" /> New tool
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="crate rounded-[12px] p-5">
            <p className="text-sm text-chalk-dim">{c.label}</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-chalk">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="crate mt-8 overflow-x-auto rounded-[12px]">
        <div className="border-b border-black/40 px-5 py-3">
          <h2 className="font-display font-bold text-chalk">Recent orders</h2>
        </div>
        {orders.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-chalk-dim">
            No orders yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-chalk-dim">
              <tr className="border-b border-black/40">
                <th className="px-5 py-2 font-semibold">Buyer</th>
                <th className="px-5 py-2 font-semibold">Status</th>
                <th className="px-5 py-2 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-black/20 last:border-0">
                  <td className="px-5 py-2.5 text-chalk">{o.buyerName}</td>
                  <td className="px-5 py-2.5">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-2.5 text-right font-semibold text-chalk">
                    {formatPrice(o.totalCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const paid = status === "paid";
  return (
    <span
      className={
        paid
          ? "rounded-full bg-sage-600/80 px-2 py-0.5 text-xs font-semibold text-walnut-900"
          : "rounded-full bg-walnut-600 px-2 py-0.5 text-xs font-semibold text-chalk-dim"
      }
    >
      {status}
    </span>
  );
}
