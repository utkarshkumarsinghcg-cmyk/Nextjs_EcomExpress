import type { ReactNode } from "react";
import { StoreNavbar } from "@/components/layout/StoreNavbar";
import { StoreFooter } from "@/components/layout/StoreFooter";

export function StoreShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <StoreNavbar />
      <main className="flex-1 flex flex-col">{children}</main>
      <StoreFooter />
    </div>
  );
}
