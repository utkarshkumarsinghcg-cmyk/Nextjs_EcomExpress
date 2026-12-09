import { z } from "zod";

export const cartSyncItemSchema = z.object({
  productId: z.string().trim().min(1),
  variant: z.string().trim().min(1).default("Standard"),
  quantity: z.coerce.number().int().min(1).max(999),
});

export const cartPutSchema = z.object({
  items: z.array(cartSyncItemSchema),
  mode: z.enum(["replace", "merge"]).default("replace"),
});

export type CartPutInput = z.infer<typeof cartPutSchema>;
