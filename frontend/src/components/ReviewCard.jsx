import StarRating from "./StarRating";

function ReviewCard({
    review,
    canEdit = false,
    onEdit,
    onDelete
}) {
    return (
        <article className="review-card">
            <div className="review-header">
                <h3>
                    {review.userId?.username || "User"}
                </h3>

                <span>
                    {new Date(
                        review.createdAt
                    ).toLocaleDateString()}
                </span>
            </div>

            <StarRating
                rating={review.rating}
                readonly
            />

            {review.reviewText && (
                <p>{review.reviewText}</p>
            )}

            {canEdit && (
                <div className="review-actions">
                    <button
                        onClick={() => onEdit?.(review)}
                    >
                        Edit
                    </button>

                    <button
                        onClick={() => onDelete?.(review._id)}
                    >
                        Delete
                    </button>
                </div>
            )}
        </article>
    );
}

export default ReviewCard;