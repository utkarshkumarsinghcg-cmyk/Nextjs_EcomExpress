import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth-helpers";
import { StoreShell } from "@/components/layout/StoreShell";
import { AccountSidebarNav } from "@/components/account/AccountSidebarNav";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUser("/orders");

  return (
    <StoreShell>
      <div className="mx-auto w-full max-w-[1480px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              My Account
            </h1>
            <p className="mt-1 text-base text-slate-500">
              Signed in as{" "}
              <span className="font-semibold text-slate-700">
                {user.email}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[270px_1fr]">
          <aside>
            <AccountSidebarNav />
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </StoreShell>
  );
}
