import { Router } from 'express';
import { spotifyFetch } from '../spotify/auth.js';

const router = Router();

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function fetchFeaturesFor(ids) {
  if (ids.length === 0) return {};
  const chunks = chunk(ids, 100);
  const results = await Promise.all(
    chunks.map((c) =>
      spotifyFetch(`https://api.spotify.com/v1/audio-features?ids=${encodeURIComponent(c.join(','))}`),
    ),
  );
  const map = {};
  for (const r of results) {
    for (const f of r.audio_features || []) {
      if (f && f.id) map[f.id] = f;
    }
  }
  return map;
}

router.post('/', async (req, res, next) => {
  const {
    seed_tracks: seeds = [],
    target_energy,
    target_tempo,
    target_valence,
    target_danceability,
    min_energy,
    max_energy,
    limit = 20,
  } = req.body || {};

  const seedIds = Array.isArray(seeds) ? seeds.filter(Boolean).slice(0, 5) : [];
  if (seedIds.length === 0) {
    return res.status(400).json({ error: 'seed_tracks is required' });
  }

  const params = new URLSearchParams();
  params.set('seed_tracks', seedIds.join(','));
  params.set('limit', String(Math.min(Math.max(Number(limit) || 20, 8), 40)));
  if (typeof target_energy === 'number') params.set('target_energy', String(target_energy));
  if (typeof target_tempo === 'number') params.set('target_tempo', String(target_tempo));
  if (typeof target_valence === 'number') params.set('target_valence', String(target_valence));
  if (typeof target_danceability === 'number') params.set('target_danceability', String(target_danceability));
  if (typeof min_energy === 'number') params.set('min_energy', String(min_energy));
  if (typeof max_energy === 'number') params.set('max_energy', String(max_energy));

  try {
    const data = await spotifyFetch(`https://api.spotify.com/v1/recommendations?${params.toString()}`);
    const seen = new Set(seedIds);
    const rawTracks = (data.tracks || []).filter((t) => {
      if (!t?.id || seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });

    const features = await fetchFeaturesFor(rawTracks.map((t) => t.id));
    const tracks = rawTracks
      .map((t) => {
        const f = features[t.id];
        if (!f) return null;
        return {
          id: t.id,
          title: t.name,
          artist: t.artists.map((a) => a.name).join(', '),
          artist_ids: t.artists.map((a) => a.id),
          album: t.album?.name || '',
          cover_url: t.album?.images?.[t.album.images.length - 1]?.url || null,
          cover_url_large: t.album?.images?.[0]?.url || null,
          duration_ms: t.duration_ms,
          preview_url: t.preview_url,
          external_url: t.external_urls?.spotify || null,
          energy: f.energy,
          tempo: f.tempo,
          danceability: f.danceability,
          valence: f.valence,
          key: f.key,
          mode: f.mode,
          loudness: f.loudness,
        };
      })
      .filter(Boolean);

    res.json({ tracks });
  } catch (err) {
    next(err);
  }
});

export default router;
