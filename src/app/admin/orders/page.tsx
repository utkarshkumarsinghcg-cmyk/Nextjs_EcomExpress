import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { formatPrice } from "@/lib/constants";
import { listAllOrdersForAdmin } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";

const ADMIN_ORDER_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "ALL", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  await requireAdmin("/admin/orders");
  const sp = await searchParams;
  const activeStatus = sp.status ?? "PENDING";
  const search = sp.search ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await listAllOrdersForAdmin({
    status: activeStatus,
    search,
    page,
    limit: 12,
  });

  const buildHref = (opts: { status?: string; search?: string; page?: number }) => {
    const params = new URLSearchParams();
    const st = opts.status ?? activeStatus;
    const sq = opts.search ?? search;
    const pg = opts.page ?? 1;
    if (st) params.set("status", st);
    if (sq) params.set("search", sq);
    if (pg > 1) params.set("page", String(pg));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Order Management
          </h2>
          <p className="text-sm text-slate-500">
            Review orders, confirm dispatches, and process returns.
          </p>
        </div>

        <form action="/admin/orders" method="GET" className="flex w-full gap-2 sm:w-auto">
          <input type="hidden" name="status" value={activeStatus} />
          <div className="relative flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              name="search"
              defaultValue={search}
              placeholder="Order # or customer email..."
              aria-label="Search orders by order number or customer email"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none sm:w-64"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {ADMIN_ORDER_TABS.map((tab) => {
          const active = activeStatus === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildHref({ status: tab.key, page: 1 })}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {result.orders.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No orders found for status <span className="font-semibold">{activeStatus}</span>.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 md:hidden">
              {result.orders.map((order) => {
                const count = order.items.reduce((sum, i) => sum + i.quantity, 0);
                return (
                  <div key={order._id} className="space-y-2.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {order.orderNumber}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <div className="text-xs text-slate-600">
                      <p className="font-semibold text-slate-900">{order.user.name}</p>
                      <p className="truncate">{order.user.email}</p>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-slate-500">
                        {count} item{count > 1 ? "s" : ""} &middot;{" "}
                        <strong className="text-sm text-slate-900">
                          {formatPrice(order.total)}
                        </strong>
                      </span>
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700"
                      >
                        Manage
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Order #</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Items</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.orders.map((order) => {
                    const count = order.items.reduce(
                      (sum, i) => sum + i.quantity,
                      0
                    );
                    return (
                      <tr key={order._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">
                          {order.orderNumber}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-slate-900">
                            {order.user.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {order.user.email}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">{count}</td>
                        <td className="px-5 py-3.5 font-semibold text-slate-900">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-5 py-3.5">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            href={`/admin/orders/${order._id}`}
                            className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            Manage
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Link
            href={buildHref({ page: Math.max(1, result.page - 1) })}
            aria-disabled={result.page <= 1}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              result.page <= 1
                ? "pointer-events-none border-slate-200 text-slate-400"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Previous
          </Link>
          <span className="text-xs font-medium text-slate-600">
            Page {result.page} of {result.totalPages}
          </span>
          <Link
            href={buildHref({ page: Math.min(result.totalPages, result.page + 1) })}
            aria-disabled={result.page >= result.totalPages}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              result.page >= result.totalPages
                ? "pointer-events-none border-slate-200 text-slate-400"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Next
          </Link>
        </div>
      )}
    </div>
  );
}
