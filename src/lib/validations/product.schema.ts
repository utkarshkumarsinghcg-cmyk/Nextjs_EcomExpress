import { z } from "zod";

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Product name must be at least 3 characters.")
    .max(140, "Product name cannot exceed 140 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(3000, "Description cannot exceed 3000 characters."),
  price: z
    .number({ message: "Price must be a valid number." })
    .positive("Price must be greater than 0."),
  stock: z
    .number({ message: "Stock must be a valid number." })
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative."),
  category: z
    .string()
    .trim()
    .min(2, "Category is required."),
  subCategory: z
    .string()
    .trim()
    .min(2, "Subcategory is required."),
  brand: z.string().trim().min(2, "Brand is required.").max(80),
  imagesText: z
    .string()
    .trim()
    .min(1, "Provide at least one image URL or path (comma or newline separated)."),
  variantsText: z.string().trim(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

export const productApiSchema = z.object({
  name: z.string().trim().min(3).max(140),
  description: z.string().trim().min(10).max(3000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  category: z
    .string()
    .trim()
    .min(2)
    .transform((v) => v.toLowerCase()),
  subCategory: z
    .string()
    .trim()
    .min(2)
    .transform((v) => v.toLowerCase()),
  brand: z.string().trim().min(2).max(80),
  images: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .refine(
          (val) => val.startsWith("/") || /^https?:\/\//i.test(val),
          "Each image must be a valid http(s) URL or local /images/... path."
        )
    )
    .min(1, "At least one valid image URL is required."),
  variants: z.array(z.string().trim().min(1)).optional().default(["Standard"]),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type ProductApiInput = z.infer<typeof productApiSchema>;

export function parseCsvOrLines(
  rawText: string,
  fallback: string[] = []
): string[] {
  const splitParts = rawText.split(/[\n,]+/);
  const cleanedItems: string[] = [];

  for (const part of splitParts) {
    const trimmed = part.trim();
    if (trimmed !== "") {
      cleanedItems.push(trimmed);
    }
  }

  if (cleanedItems.length === 0) {
    return fallback;
  }

  return cleanedItems;
}
