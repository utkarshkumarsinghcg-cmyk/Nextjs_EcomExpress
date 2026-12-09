"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import {
  pushCartItemsToServer,
  useCartStore,
} from "@/lib/stores/cart.store";

function CartSyncEffect() {
  const { data: session, status } = useSession();
  const isCartHydrated = useCartStore((state) => state.hasHydrated);
  const syncedUserId = useCartStore((state) => state.syncedUserId);
  const setSyncedUserId = useCartStore((state) => state.setSyncedUserId);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    const loggedInUserId = session?.user?.id ?? null;

    if (status === "unauthenticated" && syncedUserId !== null) {
      setSyncedUserId(null);
      return;
    }

    const shouldSyncAfterLogin =
      status === "authenticated" &&
      loggedInUserId !== null &&
      isCartHydrated &&
      syncedUserId !== loggedInUserId &&
      !isSyncingRef.current;

    if (!shouldSyncAfterLogin) return;

    async function syncGuestCart(userId: string) {
      isSyncingRef.current = true;
      try {
        const localCartItems = useCartStore.getState().items;
        await pushCartItemsToServer(localCartItems, "merge");
        setSyncedUserId(userId);
      } finally {
        isSyncingRef.current = false;
      }
    }

    syncGuestCart(loggedInUserId);
  }, [session?.user?.id, status, isCartHydrated, syncedUserId, setSyncedUserId]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncEffect />
      {children}
    </SessionProvider>
  );
}
