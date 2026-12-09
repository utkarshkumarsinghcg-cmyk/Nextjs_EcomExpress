"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { BadgeCheck, Star, Trash2 } from "lucide-react";
import { deleteReviewAction, saveReviewAction } from "@/actions/review.actions";
import type { ActionResult, ReviewDTO } from "@/types";

interface ReviewSectionClientProps {
  productId: string;
  reviews: ReviewDTO[];
}

function ReviewFormInner({
  productId,
  existingUserReview,
  onSuccess,
}: {
  productId: string;
  existingUserReview: ReviewDTO | null;
  onSuccess: () => void;
}) {
  const [rating, setRating] = useState<number>(existingUserReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(
    existingUserReview?.comment ?? ""
  );

  const [state, formAction, isPending] = useActionState<
    ActionResult<ReviewDTO> | null,
    FormData
  >(async (prev, formData) => {
    const res = await saveReviewAction(prev, formData);
    if (res.success) {
      onSuccess();
    }
    return res;
  }, null);

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />

      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-900">
          {existingUserReview ? "Edit Your Review" : "Write a Review"}
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          <BadgeCheck className="h-3.5 w-3.5" />
          Verified Purchase
        </span>
      </div>

      <div className="mt-4">
        <span className="block text-sm font-medium text-slate-700">
          Rating
        </span>
        <div
          className="mt-1.5 flex items-center gap-1"
          role="radiogroup"
          aria-label="Star rating"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              aria-checked={rating === star}
              role="radio"
              className="rounded-md p-1 hover:bg-slate-100"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-100 text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>
        {state?.fieldErrors?.rating && (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.rating[0]}
          </p>
        )}
      </div>

      <div className="mt-4">
        <label
          htmlFor="review-comment"
          className="block text-sm font-medium text-slate-700"
        >
          Your Review
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={3}
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby={
            state?.fieldErrors?.comment ? "review-comment-error" : undefined
          }
          placeholder="Share what you liked or how this product performs..."
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
        />
        {state?.fieldErrors?.comment && (
          <p
            id="review-comment-error"
            role="alert"
            className="mt-1 text-xs text-rose-600"
          >
            {state.fieldErrors.comment[0]}
          </p>
        )}
      </div>

      {state?.message && (
        <p
          role="alert"
          className={`mt-3 text-sm font-medium ${
            state.success ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {state.message}
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          {isPending
            ? "Saving..."
            : existingUserReview
            ? "Update Review"
            : "Submit Review"}
        </button>
      </div>
    </form>
  );
}

export function ReviewSectionClient({
  productId,
  reviews,
}: ReviewSectionClientProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const currentUserId = session?.user?.id ?? null;

  const [eligibility, setEligibility] = useState<{
    userId: string;
    canReview: boolean;
  } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUserId) return;
    let active = true;
    fetch(`/api/products/${productId}/reviews`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { canReview?: boolean } | null) => {
        if (active) {
          setEligibility({
            userId: currentUserId,
            canReview: Boolean(data?.canReview),
          });
        }
      })
      .catch(() => {
        if (active) {
          setEligibility({ userId: currentUserId, canReview: false });
        }
      });
    return () => {
      active = false;
    };
  }, [currentUserId, productId]);

  const canReview = Boolean(
    currentUserId &&
      eligibility?.userId === currentUserId &&
      eligibility.canReview
  );
  const checkingEligibility = Boolean(
    currentUserId && eligibility?.userId !== currentUserId
  );

  const existingUserReview = currentUserId
    ? reviews.find((r) => r.user._id === currentUserId) ?? null
    : null;

  const handleDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    setDeleteMsg(null);
    const res = await deleteReviewAction(reviewId);
    setDeletingId(null);
    if (res.success) {
      router.refresh();
    } else {
      setDeleteMsg(res.message);
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="reviews-heading" className="text-xl font-bold text-slate-900">
          Customer Reviews ({reviews.length})
        </h2>
      </div>

      {checkingEligibility ? (
        <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : canReview ? (
        <ReviewFormInner
          key={`${existingUserReview?._id ?? "new"}-${existingUserReview?.updatedAt ?? ""}`}
          productId={productId}
          existingUserReview={existingUserReview}
          onSuccess={() => router.refresh()}
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600">
          {currentUserId
            ? "Only verified buyers with a delivered order containing this product can submit a review."
            : "Sign in with an account that has purchased and received this product to leave a verified review."}
        </div>
      )}

      {deleteMsg && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          {deleteMsg}
        </p>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No customer reviews yet for this product.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => {
            const isOwner = currentUserId === review.user._id;
            return (
              <article
                key={review._id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {review.user.name}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <BadgeCheck className="h-3 w-3" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${
                              star <= review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-slate-100 text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-slate-400">
                        {new Date(review.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleDelete(review._id)}
                      disabled={deletingId === review._id}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === review._id ? "Removing..." : "Delete"}
                    </button>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {review.comment}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
