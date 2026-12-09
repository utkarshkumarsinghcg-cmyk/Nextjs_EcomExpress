import Link from "next/link";
import Image from "next/image";

export function StoreFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-bold text-slate-900"
          >
            <Image
              src="/images/logo.svg"
              alt="ShopEase"
              width={28}
              height={28}
              className="rounded-md"
            />
            <span>ShopEase</span>
          </Link>
          <p className="text-xs text-slate-500">
            Simple e-commerce with Cash on Delivery &middot; Prices in INR (₹)
          </p>
        </div>

        <div className="flex flex-wrap gap-5 text-sm text-slate-600">
          <Link href="/products" className="hover:text-blue-600">
            Products
          </Link>
          <Link href="/categories" className="hover:text-blue-600">
            Categories
          </Link>
          <Link href="/orders" className="hover:text-blue-600">
            Orders
          </Link>
          <Link href="/cart" className="hover:text-blue-600">
            Cart
          </Link>
          <Link href="/about" className="hover:text-blue-600">
            About
          </Link>
          <Link href="/contact" className="hover:text-blue-600">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
