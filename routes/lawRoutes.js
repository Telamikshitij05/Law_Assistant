
const express = require("express");
const router = express.Router();
const Law = require("../models/Law");

// Search laws
router.get("/search", async (req, res) => {
    try {
        const query = req.query.q;

        if (!query || !query.trim()) {
            return res.status(400).json({
                message: "Please enter a law query."
            });
        }

        const words = query.trim().split(/\s+/);

        const conditions = words.map(word => ({
            $or: [
                { actName: { $regex: word, $options: "i" } },
                { section: { $regex: word, $options: "i" } },
                { title: { $regex: word, $options: "i" } },
                { description: { $regex: word, $options: "i" } },
                { simpleExplanation: { $regex: word, $options: "i" } },
                { keywords: { $regex: word, $options: "i" } }
            ]
        }));

        const results = await Law.find({
            $or: conditions
        }).limit(30);

        res.json(results);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error searching laws."
        });
    }
});

module.exports = router;
