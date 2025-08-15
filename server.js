const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const ORS_API_KEY = process.env.ORS_API_KEY;

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/getSafeRoute', async (req, res) => {
    const { startLat, startLng, endLat, endLng } = req.body;
    try {
        const routeResp = await axios.post(
            'https://api.openrouteservice.org/v2/directions/foot-walking/geojson',
            {
                coordinates: [
                    [startLng, startLat],
                    [endLng, endLat]
                ],
                instructions: true,
                options: { avoid_features: ["ferries", "tollways"] }
            },
            { headers: { Authorization: ORS_API_KEY } }
        );

        const steps = routeResp.data.features[0].properties.segments[0].steps
            .map(s => s.instruction)
            .join("\n");

        res.json({
            safeRoute: true,
            distance_m: routeResp.data.features[0].properties.summary.distance,
            duration_s: routeResp.data.features[0].properties.summary.duration,
            steps
        });
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(500).json({ error: "Route lookup failed" });
    }
});

app.listen(3000, () => console.log("Server running on port 3000"));
