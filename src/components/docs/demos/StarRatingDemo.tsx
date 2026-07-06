import StarRating from "../../StarRating";
import DocsDemoFrame from "./DocsDemoFrame";

const RATINGS = [5, 4, 3.5, 2, 0];

function StarRatingDemo() {
  return (
    <DocsDemoFrame caption="Filled stars round to the nearest whole star; the number doesn't">
      <div className="flex flex-col gap-3">
        {RATINGS.map((rating) => (
          <StarRating key={rating} rating={rating} />
        ))}
      </div>
    </DocsDemoFrame>
  );
}

export default StarRatingDemo;
