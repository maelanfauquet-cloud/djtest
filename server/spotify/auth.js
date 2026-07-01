const TOKEN_URL = 'https://accounts.spotify.com/api/token';

let cachedToken = null;
let expiresAt = 0;
let inflight = null;

function requireCreds() {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) {
    const err = new Error('Missing Spotify credentials');
    err.status = 500;
    err.publicMessage = 'Server is missing Spotify credentials';
    err.code = 'MISSING_CREDS';
    throw err;
  }
  return { id, secret };
}

async function fetchToken() {
  const { id, secret } = requireCreds();
  const basic = Buffer.from(`${id}:${secret}`).toString('base64');
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) {
    const err = new Error('Failed to obtain Spotify token');
    err.status = 502;
    err.publicMessage = 'Could not authenticate with Spotify';
    err.code = 'SPOTIFY_AUTH_FAILED';
    throw err;
  }
  const body = await res.json();
  cachedToken = body.access_token;
  // Refresh 60s before actual expiry to avoid mid-request 401s.
  expiresAt = Date.now() + (body.expires_in - 60) * 1000;
  return cachedToken;
}

export async function getAccessToken({ forceRefresh = false } = {}) {
  if (!forceRefresh && cachedToken && Date.now() < expiresAt) {
    return cachedToken;
  }
  if (!inflight) {
    inflight = fetchToken().finally(() => {
      inflight = null;
    });
  }
  return inflight;
}

// Perform an authorized Spotify request. Retries once on 401 with a fresh token.
export async function spotifyFetch(url, options = {}) {
  const attempt = async (token) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
    return res;
  };

  let token = await getAccessToken();
  let res = await attempt(token);

  if (res.status === 401) {
    token = await getAccessToken({ forceRefresh: true });
    res = await attempt(token);
  }

  if (res.status === 429) {
    const retryAfter = res.headers.get('retry-after');
    const err = new Error('Rate limited');
    err.status = 429;
    err.publicMessage = 'Spotify rate limit — please wait a few seconds';
    err.code = 'RATE_LIMITED';
    err.retryAfter = retryAfter ? Number(retryAfter) : 5;
    throw err;
  }

  if (!res.ok) {
    let detail = null;
    try {
      detail = await res.json();
    } catch {
      // ignore
    }
    const err = new Error('Spotify request failed');
    err.status = res.status >= 500 ? 502 : res.status;
    err.publicMessage = detail?.error?.message || 'Spotify request failed';
    err.code = 'SPOTIFY_ERROR';
    throw err;
  }

  return res.json();
}
