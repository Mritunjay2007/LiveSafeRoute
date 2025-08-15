# Safe Route API

This Node.js API receives a start and end location, calls the OpenRouteService API, and returns the safest walking route.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```
ORS_API_KEY=your_openrouteservice_api_key
```

3. Start server:
```bash
npm start
```

## Deploy

You can deploy to Render, Railway, Glitch, or IBM Cloud Functions.

Endpoint: `POST /getSafeRoute`

Request body:
```json
{
  "startLat": 28.6139,
  "startLng": 77.2090,
  "endLat": 28.7041,
  "endLng": 77.1025
}
```
