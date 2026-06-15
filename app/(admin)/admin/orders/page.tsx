import { getRecentOrders } from "@/lib/queries";
import { StatusBadge } from "@/app/(admin)/admin/page";
import { formatPrice } from "@/lib/utils";

export default async function AdminOrdersPage() {
  const orders = await getRecentOrders(200);

  return (
    <div>
      <h1 className="mb-1 font-display text-3xl font-bold text-chalk">Orders</h1>
      <p className="mb-6 text-sm text-chalk-dim">
        {orders.length} order{orders.length === 1 ? "" : "s"} total.
      </p>

      {orders.length === 0 ? (
        <div className="crate rounded-[12px] px-6 py-16 text-center">
          <p className="text-chalk-dim">No orders yet.</p>
        </div>
      ) : (
        <div className="crate overflow-x-auto rounded-[12px]">
          <table className="w-full min-w-[440px] text-left text-sm">
            <thead className="text-chalk-dim">
              <tr className="border-b border-black/40">
                <th className="px-4 py-3 font-semibold">Buyer</th>
                <th className="hidden px-4 py-3 font-semibold sm:table-cell">Email</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-black/20 last:border-0">
                  <td className="px-4 py-3 font-semibold text-chalk">{o.buyerName}</td>
                  <td className="hidden px-4 py-3 text-chalk-dim sm:table-cell">
                    {o.buyerEmail}
                  </td>
                  <td className="px-4 py-3 text-chalk-dim">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-chalk">
                    {formatPrice(o.totalCents)}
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
