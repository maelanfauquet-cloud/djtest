# Setflow

DJ setlist generator. You give it 1–4 tracks you love, and it builds a full 8–12 track set around them — with a coherent energy curve, smooth BPM transitions, and Camelot Wheel harmonic mixing.

Built with **React + Vite + Tailwind** on the frontend and **Node + Express** as a thin Spotify proxy so credentials never touch the browser.

## Features

- **Autocomplete track search** against the Spotify Web API (debounced, 300 ms)
- **Energy-curve algorithm** — every track is placed to trace an Opening → Build → Peak → Journey → Close arc
- **Camelot Wheel harmonic check** — flags transitions that aren't musically compatible
- **Recharts energy visualization** — the shape of your set at a glance
- **Vibe detection** — auto-generated label + description from average BPM, energy, and mood
- **Vibe presets** — Warm sunset, Club peak, Afterhour closing
- **Export** — PDF tracklist + text copy
- **Shuffle** — regenerate around the same seeds

## Getting started

### 1. Spotify credentials

Create an app at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and note the **Client ID** and **Client Secret** — that's all the Client Credentials flow needs.

### 2. Environment

```bash
cp .env.example .env
# fill in SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET
```

### 3. Install & run

From the repo root:

```bash
npm install
npm run dev
```

That starts both the Express backend on `:3001` and the Vite dev server on `:5173`. Open http://localhost:5173.

## Project layout

```
setflow/
├── client/                # React + Vite
│   └── src/
│       ├── components/    # SeedInput, EnergyChart, SetlistCard, VibeHeader, PhaseTag, LoadingState
│       ├── hooks/         # useSpotifySearch, useSetlistGen
│       └── utils/         # camelot.js, energyCurve.js, spotifyClient.js
├── server/                # Express proxy
│   ├── routes/            # /api/search, /api/audio-features, /api/recommendations
│   └── spotify/auth.js    # Client Credentials token cache
└── README.md
```

## API routes (proxy)

| Method | Path                       | Purpose                              |
| ------ | -------------------------- | ------------------------------------ |
| GET    | `/api/search?q=…`          | Track autocomplete                   |
| POST   | `/api/audio-features`      | Audio features for a list of IDs     |
| POST   | `/api/recommendations`     | Recommendations + features in one go |
| GET    | `/api/health`              | Liveness check                       |

The server caches the Spotify token in memory, refreshes it 60 s before expiry, and retries once on 401.

## Deployment

- **Frontend** → Vercel (build command `npm run build -w client`, output `client/dist`)
- **Backend** → Railway or Render. Set `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `PORT`. Point the frontend at the deployed URL via `VITE_API_URL`.

## Notes

- The Camelot Wheel mapping and compatibility rules live in `client/src/utils/camelot.js`.
- The energy-curve targets and scoring are in `client/src/utils/energyCurve.js`. Tweak the `buildEnergyTargets` function to reshape the arc.
- Credentials are read on the server only. The client never sees them and never talks to Spotify directly.
