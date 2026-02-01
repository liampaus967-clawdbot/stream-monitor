# Stream Monitor

Real-time USGS stream gauge visualization with flow status, trends, and water temperature data.

## Features

- **Real-time Data** - Updates every 15 minutes from S3
- **Color Modes:**
  - Flow Status (percentile-based)
  - Flow Trend (rising/falling/stable)
  - Water Temperature
  - Temperature Trend
- **Interactive Popups** - Click gauges for detailed info
- **Drought/Flood Indicators** - Visual alerts for extreme conditions

## Data Sources

- **Live Data:** S3-hosted JSON with current gauge readings
- **Gauge Locations:** Mapbox vector tileset
- **Source:** USGS Water Services

## Setup

```bash
npm install
cp .env.example .env.local
# Add your Mapbox token to .env.local
npm run dev
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Mapbox public access token |

## Tech Stack

- Next.js 15
- React 18
- Mapbox GL JS
- Material UI
- react-map-gl
