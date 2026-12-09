import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required."),
  rating: z.coerce
    .number({ message: "Please select a rating from 1 to 5." })
    .int("Rating must be a whole number.")
    .min(1, "Rating must be at least 1 star.")
    .max(5, "Rating cannot exceed 5 stars."),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters.")
    .max(1000, "Review comment cannot exceed 1000 characters."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
