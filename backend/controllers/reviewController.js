const mongoose = require("mongoose");
const Review = require("../models/Review");
const MusicItem = require("../models/MusicItem");

const {
    getSongById,
    getAlbumById
} = require("../services/deezerService");

const createReview = async (req, res) => {
    try {
        const {
            externalId,
            type,
            rating,
            reviewText = ""
        } = req.body;

        if (
            typeof externalId !== "string" ||
            !/^[1-9]\d*$/.test(externalId) ||
            !["song", "album"].includes(type)
        ) {
            return res.status(400).json({
                message: "Invalid music item"
            });
        }

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5"
            });
        }

        if (
            typeof reviewText !== "string" ||
            reviewText.length > 2000
        ) {
            return res.status(400).json({
                message: "Invalid review text"
            });
        }

        let musicItem = await MusicItem.findOne({
            externalId,
            type
        });

        if (!musicItem) {
            let musicData;

            try {
                if (type === "song") {
                    musicData = await getSongById(externalId);
                } else {
                    musicData = await getAlbumById(externalId);
                }
            } catch (error) {
                if (
                    error.deezerCode === 800 ||
                    error.response?.status === 404
                ) {
                    return res.status(404).json({
                        message: "Music item not found"
                    });
                }

                return res.status(502).json({
                    message: "Unable to retrieve music from Deezer"
                });
            }

            musicItem = await MusicItem.findOneAndUpdate(
                { externalId, type },
                { $setOnInsert: musicData },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            );
        }

        const existingReview = await Review.findOne({
            userId: req.user.userId,
            musicItemId: musicItem._id
        });

        if (existingReview) {
            return res.status(409).json({
                message: "You have already reviewed this music item"
            });
        }

        const review = await Review.create({
            userId: req.user.userId,
            musicItemId: musicItem._id,
            rating,
            reviewText
        });

        res.status(201).json(review);

    } catch (error) {
        console.error("Create review failed:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "A conflicting record already exists"
            });
        }

        res.status(500).json({
            message: "Unable to create review"
        });
    }
};

const getMusicReviews = async (req, res) => {
    try {
        const { type, externalId } = req.params;

        if (
            !["song", "album"].includes(type) ||
            !/^[1-9]\d*$/.test(externalId)
        ) {
            return res.status(400).json({
                message: "Invalid music item"
            });
        }

        const musicItem = await MusicItem.findOne({
            externalId,
            type
        });

        if (!musicItem) {
            return res.status(200).json({
                count: 0,
                reviews: []
            });
        }

        const reviews = await Review.find({
            musicItemId: musicItem._id
        })
            .populate("userId", "username")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: reviews.length,
            reviews
        });

    } catch (error) {
        console.error("Get reviews failed:", error.message);

        res.status(500).json({
            message: "Unable to retrieve reviews"
        });
    }
};

const getMyReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            userId: req.user.userId
        })
            .populate("musicItemId")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: reviews.length,
            reviews
        });

    } catch (error) {
        console.error("Get user reviews failed:", error.message);

        res.status(500).json({
            message: "Unable to retrieve your reviews"
        });
    }
};

const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, reviewText } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid review ID"
            });
        }

        if (rating === undefined && reviewText === undefined) {
            return res.status(400).json({
                message: "No changes provided"
            });
        }

        if (
            rating !== undefined &&
            (
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5
            )
        ) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5"
            });
        }

        if (
            reviewText !== undefined &&
            (
                typeof reviewText !== "string" ||
                reviewText.length > 2000
            )
        ) {
            return res.status(400).json({
                message: "Invalid review text"
            });
        }

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        if (review.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({
                message: "You cannot edit another user's review"
            });
        }

        if (rating !== undefined) {
            review.rating = rating;
        }

        if (reviewText !== undefined) {
            review.reviewText = reviewText;
        }

        await review.save();

        res.status(200).json(review);

    } catch (error) {
        console.error("Update review failed:", error.message);

        res.status(500).json({
            message: "Unable to update review"
        });
    }
};

const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid review ID"
            });
        }

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        if (review.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({
                message: "You cannot delete another user's review"
            });
        }

        await review.deleteOne();

        res.status(200).json({
            message: "Review deleted successfully"
        });

    } catch (error) {
        console.error("Delete review failed:", error.message);

        res.status(500).json({
            message: "Unable to delete review"
        });
    }
};

const getMusicRating = async (req, res) => {
    try {
        const { type, externalId } = req.params;

        if (
            !["song", "album"].includes(type) ||
            !/^[1-9]\d*$/.test(externalId)
        ) {
            return res.status(400).json({
                message: "Invalid music item"
            });
        }

        const musicItem = await MusicItem.findOne({
            externalId,
            type
        });

        if (!musicItem) {
            return res.status(200).json({
                averageRating: null,
                reviewCount: 0
            });
        }

        const stats = await Review.aggregate([
            {
                $match: {
                    musicItemId: musicItem._id
                }
            },
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: "$rating" },
                    reviewCount: { $sum: 1 }
                }
            }
        ]);

        if (stats.length === 0) {
            return res.status(200).json({
                averageRating: null,
                reviewCount: 0
            });
        }

        res.status(200).json({
            averageRating: Number(
                stats[0].averageRating.toFixed(2)
            ),
            reviewCount: stats[0].reviewCount
        });

    } catch (error) {
        console.error("Get rating failed:", error.message);

        res.status(500).json({
            message: "Unable to retrieve rating"
        });
    }
};

module.exports = {
    createReview,
    getMusicReviews,
    getMyReviews,
    updateReview,
    deleteReview,
    getMusicRating
};