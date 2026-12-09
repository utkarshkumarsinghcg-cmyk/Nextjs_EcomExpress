"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import {
  AuthError,
  requireAdminApi,
  requireUserApi,
} from "@/lib/auth-helpers";
import { ServiceError } from "@/lib/services/errors";
import {
  deleteReviewByActor,
  saveUserReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review.schema";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import type { ActionResult, ReviewDTO } from "@/types";

function revalidateReviewPages(productId: string) {
  revalidateTag("products", "max");
  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");
  revalidatePath("/admin/reviews");
}

export async function saveReviewAction(
  _previousState: ActionResult<ReviewDTO> | null,
  formData: FormData
): Promise<ActionResult<ReviewDTO>> {
  try {
    const user = await requireUserApi();

    const reviewInput = {
      productId: String(formData.get("productId") ?? ""),
      rating: formData.get("rating"),
      comment: String(formData.get("comment") ?? ""),
    };

    const validationResult = reviewSchema.safeParse(reviewInput);
    if (!validationResult.success) {
      return {
        success: false,
        message: "Please fix the review errors.",
        fieldErrors: formatZodFieldErrors(validationResult.error),
      };
    }

    const savedReview = await saveUserReview({
      userId: user.id,
      productId: validationResult.data.productId,
      rating: validationResult.data.rating,
      comment: validationResult.data.comment,
    });

    revalidateReviewPages(validationResult.data.productId);

    return {
      success: true,
      message: "Your review has been saved.",
      data: savedReview,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to save review." };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  try {
    const user = await requireUserApi();
    const deleteResult = await deleteReviewByActor({
      reviewId,
      actorId: user.id,
      actorRole: user.role,
    });

    revalidateReviewPages(deleteResult.productId);

    return {
      success: true,
      message: "Review deleted.",
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to delete review." };
  }
}

export async function adminDeleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  try {
    const admin = await requireAdminApi();
    const deleteResult = await deleteReviewByActor({
      reviewId,
      actorId: admin.id,
      actorRole: "ADMIN",
    });

    revalidateReviewPages(deleteResult.productId);

    return {
      success: true,
      message: "Review removed by administrator.",
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to delete review." };
  }
}
