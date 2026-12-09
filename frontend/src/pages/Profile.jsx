import { useState, useEffect } from "react";
import { UserCircle } from "lucide-react";
import { Link } from "react-router-dom";

import StarRating from "../components/StarRating";
import { useAuth } from "../context/useAuth";

import api from "../services/api";

function Profile() {
    const { user } = useAuth();

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        const loadReviews = async () => {
            try {
                const response = await api.get(
                    "/reviews/me",
                    { signal: controller.signal }
                );

                if (!controller.signal.aborted) {
                    setReviews(response.data.reviews);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to retrieve your reviews."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadReviews();

        return () => controller.abort();
    }, []);

    const handleEdit = (review) => {
        setEditingId(review._id);
        setRating(review.rating);
        setReviewText(review.reviewText || "");
        setError("");
        setMessage("");
    };

    const handleUpdate = async (event) => {
        event.preventDefault();

        setSubmitting(true);
        setError("");
        setMessage("");

        try {
            const response = await api.put(
                `/reviews/${editingId}`,
                {
                    rating,
                    reviewText
                }
            );

            setReviews((previous) =>
                previous.map((review) =>
                    review._id === editingId
                        ? {
                            ...review,
                            rating: response.data.rating,
                            reviewText: response.data.reviewText,
                            updatedAt: response.data.updatedAt
                        }
                        : review
                )
            );

            setEditingId(null);
            setMessage("Review updated successfully.");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update review."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (reviewId) => {
        if (!window.confirm("Delete this review?")) {
            return;
        }

        setSubmitting(true);
        setError("");
        setMessage("");

        try {
            await api.delete(`/reviews/${reviewId}`);

            setReviews((previous) =>
                previous.filter(
                    (review) => review._id !== reviewId
                )
            );

            if (editingId === reviewId) {
                setEditingId(null);
            }

            setMessage("Review deleted successfully.");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete review."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const averageRating =
        reviews.length > 0
            ? reviews.reduce(
                (sum, review) => sum + review.rating,
                0
            ) / reviews.length
            : null;

    const songCount = reviews.filter(
        (review) => review.musicItemId?.type === "song"
    ).length;

    const albumCount = reviews.filter(
        (review) => review.musicItemId?.type === "album"
    ).length;

    if (loading) {
        return <p>Loading your profile...</p>;
    }

    return (
        <div className="profile-page">
            <section className="profile-header">
                <UserCircle size={80} />

                <div>
                    <h1>{user.username}</h1>
                    <p>SoundScore Member</p>
                </div>
            </section>

            <section className="profile-stats">
                <div>
                    <h2>{reviews.length}</h2>
                    <p>Total Reviews</p>
                </div>

                <div>
                    <h2>{songCount}</h2>
                    <p>Songs Reviewed</p>
                </div>

                <div>
                    <h2>{albumCount}</h2>
                    <p>Albums Reviewed</p>
                </div>

                <div>
                    <h2>
                        {averageRating != null
                            ? averageRating.toFixed(1)
                            : "N/A"}
                    </h2>
                    <p>Average Rating Given</p>
                </div>
            </section>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {message && (
                <p className="success-message">{message}</p>
            )}

            <section>
                <h2>My Reviews</h2>

                {reviews.length === 0 && !error && (
                    <p>
                        You haven't reviewed any music yet.{" "}
                        <Link to="/search">Discover music</Link>
                    </p>
                )}

                {reviews.map((review) => {
                    const music = review.musicItemId;

                    return (
                        <article
                            key={review._id}
                            className="profile-review"
                        >
                            {music ? (
                                <div className="profile-review-header">
                                    {music.coverArtUrl && (
                                        <img
                                            src={music.coverArtUrl}
                                            alt={`${music.title} cover`}
                                            className="profile-review-cover"
                                        />
                                    )}

                                    <div>
                                        <Link
                                            to={`/music/${music.type}/${music.externalId}`}
                                        >
                                            <h3>{music.title}</h3>
                                        </Link>

                                        <p>{music.artist}</p>

                                        <span className="music-type">
                                            {music.type}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <h3>Unavailable music item</h3>
                            )}

                            {editingId === review._id ? (
                                <form
                                    className="edit-review-form"
                                    onSubmit={handleUpdate}
                                >
                                    <StarRating
                                        rating={rating}
                                        onChange={setRating}
                                    />

                                    <textarea
                                        aria-label="Edit review"
                                        value={reviewText}
                                        maxLength={2000}
                                        rows={4}
                                        onChange={(event) =>
                                            setReviewText(
                                                event.target.value
                                            )
                                        }
                                    />

                                    <div className="review-actions">
                                        <button
                                            type="submit"
                                            disabled={
                                                submitting ||
                                                rating === 0
                                            }
                                        >
                                            Save Changes
                                        </button>

                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() =>
                                                setEditingId(null)
                                            }
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    <StarRating
                                        rating={review.rating}
                                        readonly
                                    />

                                    <p>{review.reviewText}</p>

                                    <div className="review-actions">
                                        <button
                                            disabled={submitting}
                                            onClick={() =>
                                                handleEdit(review)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            disabled={submitting}
                                            onClick={() =>
                                                handleDelete(review._id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </>
                            )}
                        </article>
                    );
                })}
            </section>
        </div>
    );
}

export default Profile;