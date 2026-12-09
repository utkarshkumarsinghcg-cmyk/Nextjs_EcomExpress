"use client";

import { useSession } from "next-auth/react";
import {
  pushCartItemsToServer,
  useCartStore,
  type AddCartItemPayload,
} from "@/lib/stores/cart.store";

export function useCartActions() {
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user?.id);

  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const addItemStore = useCartStore((s) => s.addItem);
  const removeItemStore = useCartStore((s) => s.removeItem);
  const increaseStore = useCartStore((s) => s.increaseQuantity);
  const decreaseStore = useCartStore((s) => s.decreaseQuantity);
  const clearStore = useCartStore((s) => s.clearCart);

  const addItem = async (payload: AddCartItemPayload) => {
    const next = addItemStore(payload);
    if (isLoggedIn) {
      await pushCartItemsToServer(next, "replace");
    }
  };

  const removeItem = async (productId: string, variant: string) => {
    const next = removeItemStore(productId, variant);
    if (isLoggedIn) {
      await pushCartItemsToServer(next, "replace");
    }
  };

  const increaseQuantity = async (productId: string, variant: string) => {
    const next = increaseStore(productId, variant);
    if (isLoggedIn) {
      await pushCartItemsToServer(next, "replace");
    }
  };

  const decreaseQuantity = async (productId: string, variant: string) => {
    const next = decreaseStore(productId, variant);
    if (isLoggedIn) {
      await pushCartItemsToServer(next, "replace");
    }
  };

  const clearCart = async () => {
    clearStore();
    if (isLoggedIn) {
      await pushCartItemsToServer([], "replace");
    }
  };

  return {
    items,
    hasHydrated,
    isLoggedIn,
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}
