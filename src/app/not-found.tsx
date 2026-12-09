import Link from "next/link";
import { StoreShell } from "@/components/layout/StoreShell";

export default function GlobalNotFound() {
  return (
    <StoreShell>
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            404
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Page Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            The page you are looking for does not exist or may have moved.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </StoreShell>
  );
}
