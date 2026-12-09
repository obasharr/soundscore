import { useState } from "react";
import { Star } from "lucide-react";

function StarRating({
    rating = 0,
    onChange,
    readonly = false
}) {
    const [hoverRating, setHoverRating] = useState(0);

    const displayRating = hoverRating || rating;

    return (
        <div
            className="star-rating"
            onMouseLeave={() => setHoverRating(0)}
        >
            {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= displayRating;

                if (readonly) {
                    return (
                        <Star
                            key={star}
                            size={24}
                            fill={filled ? "#facc15" : "none"}
                            color={filled ? "#facc15" : "#71717a"}
                        />
                    );
                }

                return (
                    <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} out of 5`}
                        aria-pressed={rating === star}
                        onMouseEnter={() => setHoverRating(star)}
                        onClick={() => onChange?.(star)}
                    >
                        <Star
                            size={28}
                            fill={filled ? "#facc15" : "none"}
                            color={filled ? "#facc15" : "#71717a"}
                        />
                    </button>
                );
            })}
        </div>
    );
}

export default StarRating;