"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  AuthError,
  requireAdminApi,
  requireUserApi,
} from "@/lib/auth-helpers";
import { ServiceError } from "@/lib/services/errors";
import {
  placeOrderFromUserCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { checkoutSchema } from "@/lib/validations/checkout.schema";
import { updateOrderStatusSchema } from "@/lib/validations/order.schema";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import type { ActionResult, OrderDTO } from "@/types";

function revalidateOrderPages(orderId?: string) {
  revalidateTag("products", "max");
  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/products");

  if (orderId) {
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders/${orderId}`);
  }
}

export async function placeOrderAction(
  payload: unknown
): Promise<ActionResult<OrderDTO>> {
  let createdOrder: OrderDTO | null = null;

  try {
    const user = await requireUserApi();
    const validationResult = checkoutSchema.safeParse(payload);

    if (!validationResult.success) {
      return {
        success: false,
        message: "Please fix the shipping address errors.",
        fieldErrors: formatZodFieldErrors(validationResult.error),
      };
    }

    createdOrder = await placeOrderFromUserCart(user.id, validationResult.data);
    revalidateOrderPages();
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    if (error instanceof AuthError) {
      return {
        success: false,
        message: error.message,
      };
    }
    return {
      success: false,
      message: "Unable to place order right now. Please try again.",
    };
  }

  redirect(`/orders/${createdOrder._id}/success`);
}

export async function userUpdateOrderStatusAction(
  payload: unknown
): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await requireUserApi();
    const validationResult = updateOrderStatusSchema.safeParse(payload);

    if (!validationResult.success) {
      return {
        success: false,
        message: "Invalid order status update request.",
        fieldErrors: formatZodFieldErrors(validationResult.error),
      };
    }

    const updatedOrder = await transitionOrderStatus({
      orderId: validationResult.data.orderId,
      nextStatus: validationResult.data.nextStatus,
      actorId: user.id,
      actorRole: "USER",
      reason: validationResult.data.reason,
    });

    revalidateOrderPages(updatedOrder._id);

    return {
      success: true,
      message: `Order updated to ${updatedOrder.status}.`,
      data: updatedOrder,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to update order status." };
  }
}

export async function adminUpdateOrderStatusAction(
  payload: unknown
): Promise<ActionResult<OrderDTO>> {
  try {
    const admin = await requireAdminApi();
    const validationResult = updateOrderStatusSchema.safeParse(payload);

    if (!validationResult.success) {
      return {
        success: false,
        message: "Invalid order status update request.",
        fieldErrors: formatZodFieldErrors(validationResult.error),
      };
    }

    const updatedOrder = await transitionOrderStatus({
      orderId: validationResult.data.orderId,
      nextStatus: validationResult.data.nextStatus,
      actorId: admin.id,
      actorRole: "ADMIN",
      reason: validationResult.data.reason,
    });

    revalidateOrderPages(updatedOrder._id);

    return {
      success: true,
      message: `Order updated to ${updatedOrder.status}.`,
      data: updatedOrder,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to update order status." };
  }
}
