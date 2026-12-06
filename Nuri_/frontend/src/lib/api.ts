export const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://nuri-g8ao.onrender.com' : 'http://localhost:4000');

// Client-Side In-Memory TTL Cache For Identical GET Requests
const getCache = new Map<string, { data: unknown; expiresAt: number }>();
const CLIENT_CACHE_TTL_MS = 30_000;

export async function apiGet<T>(path: string, noCache = false): Promise<T> {
  if (!noCache) {
    const cached = getCache.get(path);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data as T;
    }
  }
  const res = await fetch(`${API_BASE}${path}`, {
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  const data = (await res.json()) as T;
  if (!noCache) {
    if (getCache.size >= 100) {
      const oldest = getCache.keys().next().value;
      if (oldest !== undefined) getCache.delete(oldest);
    }
    getCache.set(path, { data, expiresAt: Date.now() + CLIENT_CACHE_TTL_MS });
  }
  return data;
}

export async function apiPost<T>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

export function getGoUrl(
  offerId: string,
  params: { src?: string; videoId?: string; recipeId?: string; country?: string }
): string {
  const sp = new URLSearchParams();
  if (params.src) sp.set('src', params.src);
  if (params.videoId) sp.set('videoId', params.videoId);
  if (params.recipeId) sp.set('recipeId', params.recipeId);
  if (params.country) sp.set('country', params.country);
  return `${API_BASE}/go/${offerId}?${sp.toString()}`;
}
