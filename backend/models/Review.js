const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        musicItemId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MusicItem",
            required: true
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
            validate: Number.isInteger
        },
        reviewText: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

reviewSchema.index(
    { userId: 1, musicItemId: 1 },
    { unique: true }
);

module.exports = mongoose.model("Review", reviewSchema);