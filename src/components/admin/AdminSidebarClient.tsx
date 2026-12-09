"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareText },
];

export function AdminSidebarClient({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const clearCart = useCartStore((s) => s.clearCart);
  const setSyncedUserId = useCartStore((s) => s.setSyncedUserId);

  const handleLogout = async () => {
    setMobileOpen(false);
    clearCart();
    setSyncedUserId(null);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <aside className="flex w-full flex-col justify-between border-b border-slate-200 bg-white text-slate-700 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image
              src="/images/logo.svg"
              alt="ShopEase"
              width={32}
              height={32}
              className="rounded-lg"
            />
            <div>
              <span className="block text-sm font-bold text-slate-900">
                ShopEase
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Admin Panel
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle admin menu"
            aria-expanded={mobileOpen}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <nav
          aria-label="Admin Navigation"
          className={`${
            mobileOpen ? "flex" : "hidden"
          } flex-col gap-1 p-3 lg:flex`}
        >
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="mt-2 border-t border-slate-100 pt-3 lg:hidden">
            <div className="mb-2 rounded-lg bg-slate-50 px-3 py-2">
              <p className="truncate text-xs font-semibold text-slate-900">
                {adminName}
              </p>
              <p className="truncate text-[11px] text-slate-500">{adminEmail}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Storefront
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </nav>
      </div>

      <div className="hidden border-t border-slate-100 p-4 lg:block">
        <div className="mb-3 rounded-lg bg-slate-50 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-slate-900">
            {adminName}
          </p>
          <p className="truncate text-[11px] text-slate-500">{adminEmail}</p>
        </div>
        <Link
          href="/"
          className="mb-1.5 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
