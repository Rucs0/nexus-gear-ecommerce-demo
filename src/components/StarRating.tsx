export interface StarRatingProps {
  rating: number;
}

function StarRating({ rating }: StarRatingProps) {
  const rounded = Math.round(rating);

  return (
    <div className="flex items-center gap-1 text-amber-400" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < rounded ? "opacity-100" : "opacity-20"}>
          ★
        </span>
      ))}
      <span className="ml-1 text-xs text-slate-400">{rating.toFixed(1)}</span>
    </div>
  );
}

export default StarRating;
