const express = require("express");
const axios = require("axios");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();
app.use(bodyParser.json());

// Stores latest user location in memory (key = userId)
const userLocations = {};

// Your ORS key
const ORS_API_KEY = process.env.ORS_API_KEY || "bf35851af77043ed943c8aa51d882f6f";

// Endpoint to receive WhatsApp messages (location or text)
app.post("/whatsapp", (req, res) => {
    const { userId, latitude, longitude } = req.body;

    if (latitude && longitude) {
        // Save latest location
        userLocations[userId] = { lat: latitude, lon: longitude };
        return res.json({ ok: true, msg: "Location saved" });
    }

    res.json({ ok: false, msg: "No location in payload" });
});

// Endpoint for agent to get safe route
app.post("/getSafeRoute", async (req, res) => {
    try {
        const { userId, destLat, destLon } = req.body;

        if (!userId || !destLat || !destLon) {
            return res.status(400).json({ ok: false, msg: "Provide userId, destLat, destLon" });
        }

        const userLoc = userLocations[userId];
        if (!userLoc) {
            return res.status(400).json({ ok: false, msg: "No location available for user" });
        }

        const response = await axios.post(
            "https://api.openrouteservice.org/v2/directions/foot-walking/geojson",
            {
                coordinates: [
                    [userLoc.lon, userLoc.lat],
                    [destLon, destLat]
                ],
                instructions: true,
                instructions_format: "text",
                options: { avoid_features: ["ferries", "tollways"] }
            },
            {
                headers: {
                    Authorization: ORS_API_KEY,
                    "Content-Type": "application/json"
                }
            }
        );

        const feature = response.data.features[0];
        const summary = feature.properties.summary;
        const steps = feature.properties.segments[0].steps.map(s => s.instruction);

        res.json({
            ok: true,
            distance_m: summary.distance,
            duration_s: summary.duration,
            steps
        });

    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({ ok: false, msg: "Route lookup failed" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SafePath API running on port ${PORT}`));
