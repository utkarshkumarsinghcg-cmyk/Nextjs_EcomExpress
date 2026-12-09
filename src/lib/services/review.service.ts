import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Review, type IReview } from "@/models/Review";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { ServiceError } from "@/lib/services/errors";
import type { ReviewDTO, UserRole } from "@/types";

function toIsoDate(value: unknown): string {
  if (value) {
    return new Date(String(value)).toISOString();
  }
  return new Date().toISOString();
}

export function serializeReview(
  document: IReview | Record<string, unknown>
): ReviewDTO {
  const raw = document as unknown as Record<string, unknown>;
  const rawUser = raw.user as Record<string, unknown> | string | undefined;

  let formattedUser: { _id: string; name: string; image?: string } = {
    _id: String(rawUser ?? ""),
    name: "Customer",
  };

  if (rawUser && typeof rawUser === "object" && "_id" in rawUser) {
    formattedUser = {
      _id: String(rawUser._id),
      name: String(rawUser.name ?? "Customer"),
      image: rawUser.image ? String(rawUser.image) : undefined,
    };
  }

  return {
    _id: String(raw._id),
    product: String(raw.product),
    user: formattedUser,
    rating: Number(raw.rating ?? 5),
    comment: String(raw.comment ?? ""),
    verifiedPurchase: Boolean(raw.verifiedPurchase ?? true),
    createdAt: toIsoDate(raw.createdAt),
    updatedAt: toIsoDate(raw.updatedAt),
  };
}

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.isValidObjectId(productId)) {
    return [];
  }

  await connectToDatabase();

  const reviewDocs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  const reviews: ReviewDTO[] = [];
  for (const reviewDoc of reviewDocs) {
    reviews.push(serializeReview(reviewDoc));
  }

  return reviews;
}

export async function hasDeliveredPurchase(
  userId: string,
  productId: string
): Promise<boolean> {
  if (
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(productId)
  ) {
    return false;
  }

  await connectToDatabase();

  const deliveredOrder = await Order.exists({
    user: new mongoose.Types.ObjectId(userId),
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });

  return Boolean(deliveredOrder);
}

export async function recalculateProductRating(productId: string): Promise<void> {
  if (!mongoose.isValidObjectId(productId)) {
    return;
  }

  await connectToDatabase();

  const ratingStats = await Review.aggregate<{
    avgRating: number;
    count: number;
  }>([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  let averageRating = 0;
  let totalReviews = 0;

  if (ratingStats.length > 0) {
    averageRating = Number(ratingStats[0].avgRating.toFixed(2));
    totalReviews = ratingStats[0].count;
  }

  await Product.findByIdAndUpdate(productId, {
    $set: {
      rating: averageRating,
      numReviews: totalReviews,
    },
  });
}

export async function saveUserReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<ReviewDTO> {
  const { userId, productId, rating, comment } = params;

  if (
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(productId)
  ) {
    throw new ServiceError("Invalid product or user identifier.", 400);
  }

  await connectToDatabase();

  const productExists = await Product.exists({ _id: productId, isActive: true });
  if (!productExists) {
    throw new ServiceError("Product not found.", 404);
  }

  const hasVerifiedOrder = await hasDeliveredPurchase(userId, productId);
  if (!hasVerifiedOrder) {
    throw new ServiceError(
      "Only customers with a delivered order containing this product can write a review.",
      403
    );
  }

  const savedReview = await Review.findOneAndUpdate(
    {
      product: new mongoose.Types.ObjectId(productId),
      user: new mongoose.Types.ObjectId(userId),
    },
    {
      $set: {
        rating,
        comment: comment.trim(),
        verifiedPurchase: true,
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true }
  )
    .populate("user", "name image")
    .lean();

  await recalculateProductRating(productId);
  return serializeReview(savedReview!);
}

export async function deleteReviewByActor(params: {
  reviewId: string;
  actorId: string;
  actorRole: UserRole;
}): Promise<{ productId: string }> {
  const { reviewId, actorId, actorRole } = params;

  if (!mongoose.isValidObjectId(reviewId)) {
    throw new ServiceError("Invalid review ID.", 400);
  }

  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found.", 404);
  }

  if (actorRole !== "ADMIN" && String(review.user) !== actorId) {
    throw new ServiceError("You can only delete your own reviews.", 403);
  }

  const productId = String(review.product);
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { productId };
}
