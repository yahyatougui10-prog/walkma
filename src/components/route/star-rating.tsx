"use client";

import { StarIcon } from "lucide-react";

export function StarRating({
  rating,
  reviews,
}: {
  rating: number;
  reviews?: number;
}) {
  return (
    <span className="glass-chip inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 ring-1 ring-gold/15">
      <span className="flex items-center" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <StarIcon
            key={i}
            className={
              i <= Math.round(rating)
                ? "size-3.5 fill-gold text-gold drop-shadow-[0_0_6px_rgba(245,195,107,0.5)]"
                : "size-3.5 text-muted-foreground/40"
            }
          />
        ))}
      </span>
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {rating.toFixed(1)}
      </span>
      {reviews !== undefined && (
        <span className="text-xs text-muted-foreground">({reviews})</span>
      )}
    </span>
  );
}
