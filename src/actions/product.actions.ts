"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError, requireAdminApi } from "@/lib/auth-helpers";
import { ServiceError } from "@/lib/services/errors";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import {
  parseCsvOrLines,
  productApiSchema,
} from "@/lib/validations/product.schema";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import type { ActionResult, ProductDTO } from "@/types";

function revalidateProductPages(productId?: string) {
  revalidateTag("products", "max");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");

  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
}

// Converts form text inputs (imagesText / variantsText) into clean arrays before Zod validation.
function buildProductInputFromPayload(payload: Record<string, unknown>) {
  let images: unknown[] = [];
  if (typeof payload.imagesText === "string") {
    images = parseCsvOrLines(payload.imagesText);
  } else if (Array.isArray(payload.images)) {
    images = payload.images;
  }

  let variants: unknown[] = ["Standard"];
  if (typeof payload.variantsText === "string") {
    variants = parseCsvOrLines(payload.variantsText, ["Standard"]);
  } else if (Array.isArray(payload.variants)) {
    variants = payload.variants;
  }

  return {
    ...payload,
    images,
    variants,
  };
}

function getActionErrorMessage(error: unknown, fallbackMessage: string): ActionResult<never> {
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
    message: fallbackMessage,
  };
}

export async function createProductAction(
  payload: Record<string, unknown>
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdminApi();

    const formattedInput = buildProductInputFromPayload(payload);
    const validationResult = productApiSchema.safeParse(formattedInput);

    if (!validationResult.success) {
      return {
        success: false,
        message: "Please fix the product validation errors.",
        fieldErrors: formatZodFieldErrors(validationResult.error),
      };
    }

    const createdProduct = await createProduct(validationResult.data);
    revalidateProductPages(createdProduct._id);

    return {
      success: true,
      message: "Product created successfully.",
      data: createdProduct,
    };
  } catch (error) {
    return getActionErrorMessage(
      error,
      "Failed to create product. Please check your inputs."
    );
  }
}

export async function updateProductAction(
  productId: string,
  payload: Record<string, unknown>
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdminApi();

    const formattedInput = buildProductInputFromPayload(payload);
    const validationResult = productApiSchema.safeParse(formattedInput);

    if (!validationResult.success) {
      return {
        success: false,
        message: "Please fix the product validation errors.",
        fieldErrors: formatZodFieldErrors(validationResult.error),
      };
    }

    const updatedProduct = await updateProduct(productId, validationResult.data);
    revalidateProductPages(productId);

    return {
      success: true,
      message: "Product updated successfully.",
      data: updatedProduct,
    };
  } catch (error) {
    return getActionErrorMessage(error, "Failed to update product.");
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult<{ deletedType: "soft" | "hard" }>> {
  try {
    await requireAdminApi();

    const deleteResult = await deleteProduct(productId);
    revalidateProductPages(productId);

    let successMessage = "Product deleted permanently.";
    if (deleteResult.deletedType === "soft") {
      successMessage =
        "Product has existing orders and was deactivated from the storefront.";
    }

    return {
      success: true,
      message: successMessage,
      data: { deletedType: deleteResult.deletedType },
    };
  } catch (error) {
    return getActionErrorMessage(error, "Failed to delete product.");
  }
}

export async function createProductAndRedirectAction(
  payload: Record<string, unknown>
): Promise<ActionResult<ProductDTO>> {
  const result = await createProductAction(payload);
  if (result.success) {
    redirect("/admin/products");
  }
  return result;
}
