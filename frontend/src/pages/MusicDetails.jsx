import {
    useState,
    useEffect,
    useCallback
} from "react";

import { Link, useParams } from "react-router-dom";
import { Music } from "lucide-react";

import StarRating from "../components/StarRating";
import ReviewCard from "../components/ReviewCard";

import { useAuth } from "../context/useAuth";
import api from "../services/api";

function MusicDetails() {
    const { type, id } = useParams();
    const { user, loading: authLoading } = useAuth();

    const [music, setMusic] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [stats, setStats] = useState({
        averageRating: null,
        reviewCount: 0
    });

    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [message, setMessage] = useState("");

    const currentUserId = user?._id || user?.id;

    const isOwnReview = (review) => {
        const reviewerId =
            review.userId?._id || review.userId;

        return Boolean(
            currentUserId &&
            String(reviewerId) === String(currentUserId)
        );
    };

    const myReview = reviews.find(isOwnReview);

    const refreshReviews = useCallback(async () => {
        const [reviewsResponse, ratingResponse] =
            await Promise.all([
                api.get(`/reviews/music/${type}/${id}`),
                api.get(`/reviews/rating/${type}/${id}`)
            ]);

        setReviews(reviewsResponse.data.reviews);
        setStats(ratingResponse.data);
    }, [type, id]);

    useEffect(() => {
        const controller = new AbortController();

        const loadMusic = async () => {
            setLoading(true);
            setError("");
            setFormError("");
            setMessage("");

            setMusic(null);
            setReviews([]);
            setRating(0);
            setReviewText("");
            setEditingId(null);

            try {
                const config = {
                    signal: controller.signal
                };

                const [
                    musicResponse,
                    reviewsResponse,
                    ratingResponse
                ] = await Promise.all([
                    api.get(`/music/${type}/${id}`, config),
                    api.get(`/reviews/music/${type}/${id}`, config),
                    api.get(`/reviews/rating/${type}/${id}`, config)
                ]);

                if (!controller.signal.aborted) {
                    setMusic(musicResponse.data);
                    setReviews(reviewsResponse.data.reviews);
                    setStats(ratingResponse.data);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to retrieve music details."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadMusic();

        return () => controller.abort();
    }, [type, id]);

    const resetForm = () => {
        setRating(0);
        setReviewText("");
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!user || rating === 0) {
            return;
        }

        setSubmitting(true);
        setFormError("");
        setMessage("");

        try {
            if (editingId) {
                await api.put(`/reviews/${editingId}`, {
                    rating,
                    reviewText
                });

                setMessage("Review updated successfully.");
            } else {
                await api.post("/reviews", {
                    externalId: id,
                    type,
                    rating,
                    reviewText
                });

                setMessage("Review submitted successfully.");
            }

            resetForm();

            try {
                await refreshReviews();
            } catch {
                setFormError(
                    "Review saved, but the page could not refresh. Reload the page."
                );
            }
        } catch (error) {
            setFormError(
                error.response?.data?.message ||
                "Unable to save review."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (review) => {
        setEditingId(review._id);
        setRating(review.rating);
        setReviewText(review.reviewText || "");
        setFormError("");
        setMessage("");
    };

    const handleDelete = async (reviewId) => {
        if (!window.confirm("Delete this review?")) {
            return;
        }

        setSubmitting(true);
        setFormError("");
        setMessage("");

        try {
            await api.delete(`/reviews/${reviewId}`);

            resetForm();
            setMessage("Review deleted successfully.");

            try {
                await refreshReviews();
            } catch {
                setFormError(
                    "Review deleted, but the page could not refresh. Reload the page."
                );
            }
        } catch (error) {
            setFormError(
                error.response?.data?.message ||
                "Unable to delete review."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <p>Loading music details...</p>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    if (!music) {
        return <h1>Music item not found.</h1>;
    }

    return (
        <div className="music-details-page">
            <section className="music-details-header">
                {music.coverArtUrl ? (
                    <img
                        src={music.coverArtUrl}
                        alt={`${music.title} cover`}
                        className="details-cover"
                    />
                ) : (
                    <div className="details-cover placeholder-cover">
                        <Music size={64} />
                    </div>
                )}

                <div>
                    <span className="music-type">
                        {music.type}
                    </span>

                    <h1>{music.title}</h1>
                    <h2>{music.artist}</h2>

                    {music.releaseDate && (
                        <p>
                            Released: {music.releaseDate}
                        </p>
                    )}

                    <h3>
                        {stats.averageRating != null
                            ? `${stats.averageRating.toFixed(2)} / 5`
                            : "Not rated yet"}
                    </h3>

                    <p>
                        {stats.reviewCount} community reviews
                    </p>
                </div>
            </section>

            <section className="review-form-section">
                <h2>
                    {editingId
                        ? "Edit Your Review"
                        : "Write a Review"}
                </h2>

                {authLoading ? (
                    <p>Checking authentication...</p>
                ) : !user ? (
                    <p>
                        <Link to="/login">Log in</Link>
                        {" "}to rate and review this music.
                    </p>
                ) : myReview && !editingId ? (
                    <p>
                        You have already reviewed this music.
                        You can edit or delete your review below.
                    </p>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <StarRating
                            rating={rating}
                            onChange={setRating}
                        />

                        <textarea
                            aria-label="Review text"
                            placeholder="Share your thoughts..."
                            value={reviewText}
                            maxLength={2000}
                            rows={5}
                            onChange={(event) =>
                                setReviewText(event.target.value)
                            }
                        />

                        <p>{reviewText.length}/2000</p>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={
                                rating === 0 || submitting
                            }
                        >
                            {submitting
                                ? "Saving..."
                                : editingId
                                    ? "Save Changes"
                                    : "Submit Review"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={resetForm}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                        )}
                    </form>
                )}

                {formError && (
                    <p className="error-message">
                        {formError}
                    </p>
                )}

                {message && (
                    <p className="success-message">
                        {message}
                    </p>
                )}
            </section>

            <section>
                <h2>Community Reviews</h2>

                {reviews.length === 0 ? (
                    <p>No reviews yet.</p>
                ) : (
                    reviews.map((review) => (
                        <ReviewCard
                            key={review._id}
                            review={review}
                            canEdit={
                                !submitting &&
                                isOwnReview(review)
                            }
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </section>
        </div>
    );
}

export default MusicDetails;