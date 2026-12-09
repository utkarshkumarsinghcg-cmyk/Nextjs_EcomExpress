import Link from "next/link";
import { Star } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { AdminDeleteReviewButton } from "@/components/admin/AdminDeleteReviewButton";

export default async function AdminReviewsPage() {
  await requireAdmin("/admin/reviews");
  await connectToDatabase();

  const reviews = await Review.find()
    .populate("product", "name")
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Customer Reviews
        </h2>
        <p className="text-sm text-slate-500">
          Moderate verified product reviews ({reviews.length} total). Deleting a review recalculates the product rating.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => {
            const prod = r.product as unknown as { _id?: unknown; name?: string } | null;
            const usr = r.user as unknown as { name?: string; email?: string } | null;
            const reviewId = String(r._id);
            const productId = prod?._id ? String(prod._id) : null;

            return (
              <article
                key={reviewId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-start"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {productId ? (
                      <Link
                        href={`/products/${productId}`}
                        className="font-semibold text-indigo-600 hover:underline"
                      >
                        {prod?.name ?? "Product"}
                      </Link>
                    ) : (
                      <span className="font-semibold text-slate-700">
                        Deleted Product
                      </span>
                    )}
                    <span className="text-xs text-slate-400">&middot;</span>
                    <span className="text-xs font-medium text-slate-700">
                      {usr?.name ?? "Customer"} ({usr?.email ?? ""})
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= r.rating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-slate-100 text-slate-300"
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-xs text-slate-400">
                      {new Date(r.createdAt).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700">{r.comment}</p>
                </div>

                <AdminDeleteReviewButton reviewId={reviewId} />
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
