import { Suspense } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  XCircle,
} from "lucide-react";
import { formatPrice } from "@/lib/constants";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";

export const dynamic = "force-dynamic";

async function DashboardDataSection() {
  const stats = await getAdminDashboardStats();
  const maxDaily = Math.max(
    1,
    ...stats.dailyRevenue.map((d) => Math.abs(d.amount))
  );

  const orderCards = [
    {
      label: "Total Orders",
      value: stats.orderCounts.total,
      icon: ShoppingBag,
      tone: "text-slate-700 bg-slate-100",
    },
    {
      label: "Pending",
      value: stats.orderCounts.pending,
      icon: Clock,
      tone: "text-amber-700 bg-amber-100",
    },
    {
      label: "In Progress",
      value: stats.orderCounts.inProgress,
      icon: Truck,
      tone: "text-blue-700 bg-blue-100",
    },
    {
      label: "Delivered",
      value: stats.orderCounts.delivered,
      icon: CheckCircle2,
      tone: "text-emerald-700 bg-emerald-100",
    },
    {
      label: "Cancelled / Rejected",
      value: stats.orderCounts.cancelledOrRejected,
      icon: XCircle,
      tone: "text-rose-700 bg-rose-100",
    },
    {
      label: "Return Requests",
      value: stats.orderCounts.returnRequested,
      icon: RotateCcw,
      tone: "text-orange-700 bg-orange-100",
    },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week (Mon–Now)", value: stats.revenue.thisWeek },
    { label: "Last Week (Mon–Sun)", value: stats.revenue.lastWeek },
    { label: "This Month", value: stats.revenue.thisMonth },
    { label: "All-Time Net Revenue", value: stats.revenue.total },
  ];

  return (
    <div className="space-y-8">
      <section aria-labelledby="revenue-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="revenue-heading"
              className="text-lg font-bold text-slate-900"
            >
              Revenue Ledger (Cash on Delivery)
            </h2>
            <p className="text-xs text-slate-500">
              Recognized on Delivered (+total) and offset on Approved Return (-total).
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <TrendingUp className="h-3.5 w-3.5" />
            Ledger Accurate
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {card.label}
                </span>
                <IndianRupee className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatPrice(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="order-stats-heading" className="space-y-4">
        <h2
          id="order-stats-heading"
          className="text-lg font-bold text-slate-900"
        >
          Order Pipeline &amp; Store Totals
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {orderCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${card.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {card.value}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  {card.label}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/admin/products"
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Products
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.totals.products}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Boxes className="h-5 w-5" />
            </div>
          </Link>

          <Link
            href="/admin/users"
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Registered Customers
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.totals.customers}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="h-5 w-5" />
            </div>
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-base font-bold text-slate-900">
          Last 7 Days Net Revenue
        </h3>
        <div className="mt-6 overflow-x-auto pb-2">
          <div className="grid min-w-[460px] grid-cols-7 items-end gap-3 h-40">
            {stats.dailyRevenue.map((day) => {
              const pct = Math.max(
                6,
                Math.round((Math.abs(day.amount) / maxDaily) * 100)
              );
              const isNegative = day.amount < 0;
              return (
                <div
                  key={day.dateLabel}
                  className="flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-semibold text-slate-700">
                    {formatPrice(day.amount)}
                  </span>
                  <div className="flex w-full flex-1 items-end justify-center">
                    <div
                      style={{ height: `${day.amount === 0 ? 4 : pct}%` }}
                      className={`w-full max-w-[38px] rounded-t-lg transition-all ${
                        day.amount === 0
                          ? "bg-slate-100"
                          : isNegative
                          ? "bg-rose-500"
                          : "bg-indigo-600"
                      }`}
                    />
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {day.dateLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Recent Orders
            </h3>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage Orders &rarr;
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No orders yet.</p>
          ) : (
            <>
              <div className="mt-4 space-y-3 md:hidden">
                {stats.recentOrders.map((order) => (
                  <Link
                    key={order._id}
                    href={`/admin/orders/${order._id}`}
                    className="block rounded-xl border border-slate-200 p-3.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600">
                        {order.orderNumber}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="truncate font-medium text-slate-900">
                        {order.user.name}
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-4 hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Order</th>
                      <th className="py-2.5 pr-4">Customer</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.recentOrders.map((order) => (
                      <tr key={order._id} className="hover:bg-slate-50">
                        <td className="py-3 pr-4">
                          <Link
                            href={`/admin/orders/${order._id}`}
                            className="font-mono text-xs font-bold text-indigo-600 hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-slate-900">
                            {order.user.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {order.user.email}
                          </p>
                        </td>
                        <td className="py-3 pr-4">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="py-3 text-right font-semibold text-slate-900">
                          {formatPrice(order.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Low Stock (&le; 5)
            </h3>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Inventory &rarr;
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              All active products have healthy stock levels.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {stats.lowStockProducts.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${p._id}/edit`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-slate-500">{p.brand}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      p.stock === 0
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Admin Dashboard
          </h2>
          <p className="text-sm text-slate-500">
            Real-time order pipeline, ledger revenue, and inventory alerts.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/admin/orders"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Pending Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Package className="h-3.5 w-3.5" />
            Add Product
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        }
      >
        <DashboardDataSection />
      </Suspense>
    </div>
  );
}
