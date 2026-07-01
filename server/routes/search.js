import { Router } from 'express';
import { spotifyFetch } from '../spotify/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  const q = String(req.query.q || '').trim();
  const limit = Math.min(Math.max(Number(req.query.limit) || 6, 1), 20);
  if (!q) {
    return res.json([]);
  }
  try {
    const url = new URL('https://api.spotify.com/v1/search');
    url.searchParams.set('q', q);
    url.searchParams.set('type', 'track');
    url.searchParams.set('limit', String(limit));
    const data = await spotifyFetch(url.toString());
    const tracks = (data.tracks?.items || []).map((t) => ({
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
    }));
    res.json(tracks);
  } catch (err) {
    next(err);
  }
});

export default router;
