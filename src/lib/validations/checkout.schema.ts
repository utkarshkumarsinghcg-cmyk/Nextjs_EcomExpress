import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name cannot exceed 100 characters."),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Enter a valid phone number (7–20 digits)."),
  addressLine: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters.")
    .max(200, "Street address is too long."),
  city: z
    .string()
    .trim()
    .min(2, "City is required.")
    .max(80, "City name is too long."),
  state: z
    .string()
    .trim()
    .min(2, "State / Province is required.")
    .max(80, "State name is too long."),
  pincode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\s-]{4,12}$/, "Enter a valid postal / pincode."),
});

export type CheckoutFormInput = z.infer<typeof checkoutSchema>;
