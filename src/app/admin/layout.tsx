import type { ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { AdminSidebarClient } from "@/components/admin/AdminSidebarClient";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await requireAdmin("/admin");

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 lg:flex-row">
      <AdminSidebarClient adminName={admin.name} adminEmail={admin.email} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              Admin
            </span>
            <h1 className="text-sm font-semibold text-slate-700">
              ShopEase Management
            </h1>
          </div>

          <Link
            href="/"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View Storefront &rarr;
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
