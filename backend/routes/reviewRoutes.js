const express = require("express");

const {
    createReview,
    getMusicReviews,
    getMyReviews,
    updateReview,
    deleteReview,
    getMusicRating
} = require("../controllers/reviewController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, createReview);

router.get("/me", authMiddleware, getMyReviews);

router.get(
    "/music/:type/:externalId",
    getMusicReviews
);

router.get(
    "/rating/:type/:externalId",
    getMusicRating
);

router.put("/:id", authMiddleware, updateReview);

router.delete("/:id", authMiddleware, deleteReview);

module.exports = router;