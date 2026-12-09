const mongoose = require("mongoose");

const musicItemSchema = new mongoose.Schema(
    {
        externalId: {
            type: String,
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        artist: {
            type: String,
            required: true,
            trim: true
        },
        type: {
            type: String,
            enum: ["song", "album"],
            required: true
        },
        releaseDate: {
            type: String,
            default: null
        },
        coverArtUrl: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

musicItemSchema.index(
    { externalId: 1, type: 1 },
    { unique: true }
);

module.exports = mongoose.model("MusicItem", musicItemSchema);