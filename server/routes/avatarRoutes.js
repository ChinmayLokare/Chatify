// server/routes/avatarRoutes.js
const express = require('express');
const axios = require('axios');
const router = express.Router();

// The new API endpoint from DiceBear
const diceBearApi = "https://api.dicebear.com/8.x/adventurer/svg?seed=";

router.get('/', async (req, res) => {
    try {
        const avatars = [];
        const avatarPromises = [];

        for (let i = 0; i < 4; i++) {
            // We generate a random seed for each avatar to make them unique
            const seed = Math.round(Math.random() * 10000);
            const requestUrl = `${diceBearApi}${seed}`;

            // Push the promise into the array
            avatarPromises.push(axios.get(requestUrl, { responseType: 'arraybuffer' }));
        }

        // Wait for all the requests to complete
        const responses = await Promise.all(avatarPromises);

        // Process each response
        for (const response of responses) {
            // Convert the SVG data (which is in a buffer) to a base64 string
            const buffer = Buffer.from(response.data);
            avatars.push(buffer.toString('base64'));
        }

        res.json(avatars);
    } catch (error) {
        // This log is CRITICAL for debugging
        console.error("Error fetching avatars from DiceBear:", error.message);
        if (error.response) {
            console.error("DiceBear API Response:", error.response.status, error.response.data.toString());
        }
        res.status(500).json({ msg: "Failed to fetch avatars from external service" });
    }
});

module.exports = router;