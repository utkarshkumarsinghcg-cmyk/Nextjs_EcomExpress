"use server";

import { AuthError, requireUserApi } from "@/lib/auth-helpers";
import { getUserCart, saveUserCart } from "@/lib/services/cart.service";
import { cartPutSchema } from "@/lib/validations/cart.schema";
import type { ActionResult, CartItemDTO } from "@/types";

export async function getCartAction(): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await requireUserApi();
    const cartItems = await getUserCart(user.id);
    return { success: true, message: "Cart loaded.", data: cartItems };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to load cart." };
  }
}

export async function syncCartAction(
  payload: unknown
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await requireUserApi();
    const validationResult = cartPutSchema.safeParse(payload);

    if (!validationResult.success) {
      return { success: false, message: "Invalid cart items payload." };
    }

    const updatedItems = await saveUserCart(
      user.id,
      validationResult.data.items,
      validationResult.data.mode
    );

    return {
      success: true,
      message: "Cart synchronized.",
      data: updatedItems,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to synchronize cart." };
  }
}
