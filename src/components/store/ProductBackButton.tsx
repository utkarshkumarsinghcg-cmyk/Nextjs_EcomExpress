"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function ProductBackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push("/products");
        }
      }}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
    >
      <ArrowLeft className="h-4 w-4" />
      Back
    </button>
  );
}
