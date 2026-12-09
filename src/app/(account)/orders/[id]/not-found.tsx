import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function OrderNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <FileQuestion className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-slate-900">
        Order Not Found
      </h2>
      <p className="mt-1.5 text-sm text-slate-500">
        This order does not exist or you do not have permission to view it.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        View My Orders
      </Link>
    </div>
  );
}
