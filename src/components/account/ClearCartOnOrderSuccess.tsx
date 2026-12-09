"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

export function ClearCartOnOrderSuccess() {
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return null;
}
