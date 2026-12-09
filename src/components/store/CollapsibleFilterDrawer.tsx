"use client";

import { useState, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";

export function CollapsibleFilterDrawer({
  title = "Filters",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          {open ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
          {open ? `Close ${title}` : `Show ${title}`}
        </button>
      </div>

      <div className={`${open ? "block" : "hidden"} lg:block`}>{children}</div>
    </div>
  );
}
