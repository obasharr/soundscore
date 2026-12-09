const express = require("express");
const { register, login } = require("../controllers/authController");
const authenticateToken = require("../middleware/authMiddleware");
const User = require("../models/User");

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.get("/me", authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(
            req.user.userId
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;