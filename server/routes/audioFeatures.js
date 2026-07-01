import { Router } from 'express';
import { spotifyFetch } from '../spotify/auth.js';

const router = Router();

router.post('/', async (req, res, next) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter(Boolean) : [];
  if (ids.length === 0) return res.json([]);
  if (ids.length > 100) {
    return res.status(400).json({ error: 'Too many ids (max 100)' });
  }
  try {
    const url = `https://api.spotify.com/v1/audio-features?ids=${encodeURIComponent(ids.join(','))}`;
    const data = await spotifyFetch(url);
    const features = (data.audio_features || []).filter(Boolean).map((f) => ({
      id: f.id,
      energy: f.energy,
      tempo: f.tempo,
      danceability: f.danceability,
      valence: f.valence,
      key: f.key,
      mode: f.mode,
      loudness: f.loudness,
      acousticness: f.acousticness,
      instrumentalness: f.instrumentalness,
    }));
    res.json(features);
  } catch (err) {
    next(err);
  }
});

export default router;
