import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import { getProductById } from "@/lib/services/product.service";
import {
  getProductReviews,
  hasDeliveredPurchase,
} from "@/lib/services/review.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const [reviews, currentUser] = await Promise.all([
      getProductReviews(id),
      getCurrentUser(),
    ]);
    const canReview = currentUser
      ? await hasDeliveredPurchase(currentUser.id, id)
      : false;

    return NextResponse.json(
      {
        rating: product.rating,
        numReviews: product.numReviews,
        reviews,
        canReview,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
