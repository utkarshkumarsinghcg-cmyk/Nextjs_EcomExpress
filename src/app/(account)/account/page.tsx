import Link from "next/link";
import { ShieldCheck, Package } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");
  await connectToDatabase();
  const orderCount = await Order.countDocuments({ user: user.id });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{user.email}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              user.role === "ADMIN"
                ? "bg-indigo-100 text-indigo-700"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {user.role}
          </span>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-6">
          <Link
            href="/orders"
            className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Orders</p>
              <p className="text-lg font-bold text-slate-900">{orderCount}</p>
            </div>
          </Link>
        </div>

        {user.role === "ADMIN" && (
          <div className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
            <p className="text-sm font-semibold text-indigo-900">
              Administrator Access Enabled
            </p>
            <p className="mt-1 text-xs text-indigo-700">
              Manage store inventory, revenue metrics, and customer orders in the Admin Panel.
            </p>
            <Link
              href="/admin"
              className="mt-3 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Open Admin Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
