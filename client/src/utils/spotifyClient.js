const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    let payload = null;
    try {
      payload = await res.json();
    } catch {
      // ignore
    }
    const err = new Error(payload?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = payload?.code || 'REQUEST_FAILED';
    throw err;
  }
  return res.json();
}

export function searchTracks(query, { signal, limit = 6 } = {}) {
  const q = encodeURIComponent(query);
  return request(`/api/search?q=${q}&limit=${limit}`, { signal });
}

export function fetchAudioFeatures(ids) {
  return request('/api/audio-features', {
    method: 'POST',
    body: JSON.stringify({ ids }),
  });
}

export function fetchRecommendations(payload) {
  return request('/api/recommendations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
