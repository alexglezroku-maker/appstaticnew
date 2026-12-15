import { cacheGet, cacheSet } from "./football";
import type { Sport } from "./sports";

export interface ApiSportsResponse<T> {
  get?: string;
  parameters?: Record<string, string>;
  errors?: Record<string, string> | string[];
  results?: number;
  paging?: { current: number; total: number };
  response: T;
}

export async function apiSportsGet<T>(
  sport: Sport,
  endpoint: string,
  params: Record<string, string | number> = {},
  ttl = 3600,
): Promise<T> {
  const key = process.env[sport.envKey];
  if (!key) throw new Error(`Falta ${sport.envKey} en el servidor`);

  const qs = Object.entries(params)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  const cacheKey = `apisports:${sport.id}:${endpoint}?${qs}`;

  const cached = await cacheGet<ApiSportsResponse<T>>(cacheKey, ttl);
  if (cached) return cached.response;

  const url = `${sport.host}${sport.path}/${endpoint}${qs ? `?${qs}` : ""}`;
  const r = await fetch(url, {
    headers: { "x-apisports-key": key },
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });

  if (!r.ok) {
    throw new Error(`API-Sports ${sport.id} (${r.status})`);
  }

  const data = (await r.json()) as ApiSportsResponse<T>;

  if (data.errors && !Array.isArray(data.errors)) {
    const msgs = Object.values(data.errors).filter(Boolean);
    if (msgs.length) throw new Error(msgs.join(", "));
  }
  if (Array.isArray(data.errors) && data.errors.length) {
    throw new Error(data.errors.join(", "));
  }

  await cacheSet(cacheKey, data);
  return data.response;
}
