const express = require("express");

const {
    searchMusic,
    getMusicById,
    getTopRatedMusic
} = require("../controllers/musicController");

const router = express.Router();

router.get("/search", searchMusic);

router.get("/:type/:id", getMusicById);

router.get("/top-rated", getTopRatedMusic);

module.exports = router;