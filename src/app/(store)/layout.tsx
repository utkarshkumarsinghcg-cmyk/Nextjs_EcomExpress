import type { ReactNode } from "react";
import { StoreShell } from "@/components/layout/StoreShell";

export default function StoreGroupLayout({ children }: { children: ReactNode }) {
  return <StoreShell>{children}</StoreShell>;
}
