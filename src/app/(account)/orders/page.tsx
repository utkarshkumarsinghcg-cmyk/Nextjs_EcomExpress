import Link from "next/link";
import { Package } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { formatPrice } from "@/lib/constants";
import { listOrdersForUser } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";

const ORDER_FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireUser("/orders");
  const sp = await searchParams;
  const activeFilter = sp.status ?? "all";

  const orders = await listOrdersForUser(
    user.id,
    activeFilter === "all" ? undefined : activeFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">My Orders</h2>
          <p className="text-sm text-slate-500">
            Track deliveries, cancel pending orders, or request a return.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ORDER_FILTERS.map((f) => {
            const active = activeFilter === f.key;
            return (
              <Link
                key={f.key}
                href={f.key === "all" ? "/orders" : `/orders?status=${f.key}`}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Package className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">
            No orders found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {activeFilter === "all"
              ? "You haven't placed any orders yet."
              : "No orders match this status filter."}
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce(
              (sum, i) => sum + i.quantity,
              0
            );
            return (
              <article
                key={order._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/orders/${order._id}`}
                      className="font-mono text-sm font-bold text-slate-900 hover:text-blue-600"
                    >
                      {order.orderNumber}
                    </Link>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}{" "}
                    &middot; {itemCount} item{itemCount > 1 ? "s" : ""} &middot;{" "}
                    {order.paymentMethod}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-base font-bold text-slate-900">
                    {formatPrice(order.total)}
                  </span>
                  <Link
                    href={`/orders/${order._id}`}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    View Order
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
