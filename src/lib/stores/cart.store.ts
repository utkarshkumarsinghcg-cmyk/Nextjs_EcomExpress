"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

export interface AddCartItemPayload {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  stock: number;
  quantity?: number;
}

interface CartStoreState {
  items: CartItemDTO[];
  hasHydrated: boolean;
  syncedUserId: string | null;
  setHasHydrated: (value: boolean) => void;
  setSyncedUserId: (userId: string | null) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (payload: AddCartItemPayload) => CartItemDTO[];
  removeItem: (productId: string, variant: string) => CartItemDTO[];
  increaseQuantity: (productId: string, variant: string) => CartItemDTO[];
  decreaseQuantity: (productId: string, variant: string) => CartItemDTO[];
  clearCart: () => void;
}

function clampNumber(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      syncedUserId: null,

      setHasHydrated: (value) => set({ hasHydrated: value }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),
      setItems: (items) => set({ items }),

      addItem: (payload) => {
        const currentItems = get().items;
        if (payload.stock <= 0) {
          return currentItems;
        }

        const quantityToAdd = Math.max(1, payload.quantity ?? 1);
        const variant = payload.variant || "Standard";

        const nextItems: CartItemDTO[] = [];
        let foundExisting = false;

        for (const existingItem of currentItems) {
          const isSameItem =
            existingItem.productId === payload.productId &&
            existingItem.variant === variant;

          if (isSameItem) {
            foundExisting = true;
            const newQuantity = clampNumber(
              existingItem.quantity + quantityToAdd,
              1,
              payload.stock
            );
            nextItems.push({
              ...existingItem,
              name: payload.name,
              price: payload.price,
              image: payload.image,
              stock: payload.stock,
              quantity: newQuantity,
            });
          } else {
            nextItems.push(existingItem);
          }
        }

        if (!foundExisting) {
          nextItems.push({
            productId: payload.productId,
            name: payload.name,
            price: payload.price,
            image: payload.image,
            variant,
            stock: payload.stock,
            quantity: clampNumber(quantityToAdd, 1, payload.stock),
          });
        }

        set({ items: nextItems });
        return nextItems;
      },

      removeItem: (productId, variant) => {
        const nextItems: CartItemDTO[] = [];
        for (const item of get().items) {
          const isMatch =
            item.productId === productId && item.variant === variant;
          if (!isMatch) {
            nextItems.push(item);
          }
        }
        set({ items: nextItems });
        return nextItems;
      },

      increaseQuantity: (productId, variant) => {
        const nextItems: CartItemDTO[] = [];
        for (const item of get().items) {
          if (item.productId === productId && item.variant === variant) {
            const maxStock = Math.max(1, item.stock);
            const nextQuantity = clampNumber(item.quantity + 1, 1, maxStock);
            nextItems.push({ ...item, quantity: nextQuantity });
          } else {
            nextItems.push(item);
          }
        }
        set({ items: nextItems });
        return nextItems;
      },

      decreaseQuantity: (productId, variant) => {
        const nextItems: CartItemDTO[] = [];
        for (const item of get().items) {
          if (item.productId === productId && item.variant === variant) {
            const nextQuantity = Math.max(1, item.quantity - 1);
            nextItems.push({ ...item, quantity: nextQuantity });
          } else {
            nextItems.push(item);
          }
        }
        set({ items: nextItems });
        return nextItems;
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "shopease-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        }
      },
    }
  )
);

export async function pushCartItemsToServer(
  items: CartItemDTO[],
  mode: "replace" | "merge" = "replace"
): Promise<CartItemDTO[] | null> {
  try {
    const itemsPayload = [];
    for (const item of items) {
      itemsPayload.push({
        productId: item.productId,
        variant: item.variant,
        quantity: item.quantity,
      });
    }

    const response = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode,
        items: itemsPayload,
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as { items?: CartItemDTO[] };
    if (Array.isArray(data.items)) {
      useCartStore.getState().setItems(data.items);
      return data.items;
    }

    return null;
  } catch {
    return null;
  }
}
