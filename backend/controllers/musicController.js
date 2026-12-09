const {
    searchSongs,
    searchAlbums,
    getSongById,
    getAlbumById
} = require("../services/deezerService");

const Review = require("../models/Review");
const MusicItem = require("../models/MusicItem");

const searchMusic = async (req, res) => {
    try {
        const { q, type = "all" } = req.query;

        if (typeof q !== "string" || !q.trim()) {
            return res.status(400).json({
                message: "Search query is required"
            });
        }

        if (q.trim().length > 200) {
            return res.status(400).json({
                message: "Search query is too long"
            });
        }

        if (!["song", "album", "all"].includes(type)) {
            return res.status(400).json({
                message: "Invalid music type"
            });
        }

        const query = q.trim();

        let results = [];

        if (type === "song") {
            results = await searchSongs(query);
        } else if (type === "album") {
            results = await searchAlbums(query);
        } else {
            const [songs, albums] = await Promise.all([
                searchSongs(query),
                searchAlbums(query)
            ]);

            results = [...songs, ...albums];
        }

        res.status(200).json({
            count: results.length,
            results
        });
    } catch (error) {
        console.error("Music search failed:", error.message);

        res.status(502).json({
            message: "Unable to retrieve music results"
        });
    }
};

const getMusicById = async (req, res) => {
    try {
        const { type, id } = req.params;

        if (!["song", "album"].includes(type)) {
            return res.status(400).json({
                message: "Invalid music type"
            });
        }

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid music ID"
            });
        }

        let musicItem;

        if (type === "song") {
            musicItem = await getSongById(id);
        } else {
            musicItem = await getAlbumById(id);
        }

        res.status(200).json(musicItem);
    } catch (error) {
        console.error("Music lookup failed:", error.message);

        if (
            error.deezerCode === 800 ||
            error.response?.status === 404
        ) {
            return res.status(404).json({
                message: "Music item not found"
            });
        }

        res.status(502).json({
            message: "Unable to retrieve music item"
        });
    }
};

const getTopRatedMusic = async (req, res) => {
    try {
        const results = await Review.aggregate([
            {
                $group: {
                    _id: "$musicItemId",
                    averageRating: { $avg: "$rating" },
                    reviewCount: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: MusicItem.collection.name,
                    localField: "_id",
                    foreignField: "_id",
                    as: "music"
                }
            },
            {
                $unwind: "$music"
            },
            {
                $sort: {
                    averageRating: -1,
                    reviewCount: -1,
                    _id: 1
                }
            },
            {
                $limit: 12
            },
            {
                $project: {
                    _id: 0,
                    externalId: "$music.externalId",
                    title: "$music.title",
                    artist: "$music.artist",
                    type: "$music.type",
                    releaseDate: "$music.releaseDate",
                    coverArtUrl: "$music.coverArtUrl",
                    averageRating: {
                        $round: ["$averageRating", 2]
                    },
                    reviewCount: 1
                }
            }
        ]);

        res.status(200).json({
            count: results.length,
            results
        });

    } catch (error) {
        console.error(
            "Get top rated music failed:",
            error.message
        );

        res.status(500).json({
            message: "Unable to retrieve top rated music"
        });
    }
};

module.exports = {
    searchMusic,
    getMusicById,
    getTopRatedMusic
};