import { z } from "zod";

export const orderStatusValues = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const updateOrderStatusSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  nextStatus: z.enum(orderStatusValues, {
    message: "Invalid target order status.",
  }),
  reason: z.string().trim().max(400, "Reason cannot exceed 400 characters.").optional(),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
