import { Star } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  numReviews?: number;
  size?: "sm" | "md";
}

export function RatingStars({
  rating,
  numReviews,
  size = "sm",
}: RatingStarsProps) {
  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className="flex items-center gap-0.5"
        aria-label={`Rated ${rating.toFixed(1)} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconSize} ${
              star <= rounded
                ? "fill-amber-400 text-amber-400"
                : "fill-slate-100 text-slate-300"
            }`}
          />
        ))}
      </div>
      <span className="text-sm font-medium text-slate-600">
        {rating > 0 ? rating.toFixed(1) : "New"}
        {typeof numReviews === "number" && numReviews > 0
          ? ` (${numReviews})`
          : ""}
      </span>
    </div>
  );
}
