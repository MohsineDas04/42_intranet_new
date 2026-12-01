import type {
  FTCampus,
  FTCoalition,
  FTCoalitionUser,
  FTLocation,
  FTLocationStats,
  FTUser,
  FTUserSearchHit,
  UserProfileBundle,
} from "@/types/intra";

const FT_API_BASE = "https://api.intra.42.fr";

export class FTApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = "FT_API_ERROR") {
    super(message);
    this.name = "FTApiError";
    this.status = status;
    this.code = code;
  }
}

export function isApiConfigured(): boolean {
  return Boolean(process.env.FT_CLIENT_ID && process.env.FT_CLIENT_SECRET);
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

interface GlobalFTState {
  appToken: { token: string; expiresAt: number } | null;
  tokenPromise: Promise<string> | null;
  cache: Map<string, CacheEntry<unknown>>;
  queueTail: Promise<void>;
  lastRequestAt: number;
}

const g = globalThis as unknown as { __ftState?: GlobalFTState };
if (!g.__ftState) {
  g.__ftState = {
    appToken: null,
    tokenPromise: null,
    cache: new Map(),
    queueTail: Promise.resolve(),
    lastRequestAt: 0,
  };
}
const state = g.__ftState;

function getCached<T>(key: string): T | null {
  const entry = state.cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    state.cache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached<T>(key: string, value: T, ttlMs: number): void {
  if (state.cache.size > 500) {
    const firstKey = state.cache.keys().next().value;
    if (firstKey) state.cache.delete(firstKey);
  }
  state.cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Serializes requests against 42 API's 2 req/s rate limit so multi-endpoint
 * profile loads never trigger 429 Too Many Requests.
 */
async function scheduleRateLimited<T>(fn: () => Promise<T>): Promise<T> {
  const prev = state.queueTail;
  let release!: () => void;
  state.queueTail = new Promise<void>((resolve) => {
    release = resolve;
  });

  await prev;
  try {
    const elapsed = Date.now() - state.lastRequestAt;
    const minIntervalMs = 530;
    if (elapsed < minIntervalMs) {
      await sleep(minIntervalMs - elapsed);
    }
    state.lastRequestAt = Date.now();
    return await fn();
  } finally {
    release();
  }
}

export async function getAppAccessToken(): Promise<string> {
  if (!isApiConfigured()) {
    throw new FTApiError(
      "42 API credentials are not configured. Set FT_CLIENT_ID and FT_CLIENT_SECRET.",
      503,
      "MISSING_CREDENTIALS"
    );
  }

  if (state.appToken && Date.now() < state.appToken.expiresAt - 60_000) {
    return state.appToken.token;
  }

  if (state.tokenPromise) {
    return state.tokenPromise;
  }

  state.tokenPromise = (async () => {
    const res = await fetch(`${FT_API_BASE}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: process.env.FT_CLIENT_ID!,
        client_secret: process.env.FT_CLIENT_SECRET!,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new FTApiError(
        `Failed to obtain 42 API token (${res.status}): ${text || res.statusText}`,
        res.status === 401 ? 503 : res.status,
        "OAUTH_TOKEN_FAILED"
      );
    }

    const data = (await res.json()) as {
      access_token: string;
      expires_in: number;
    };
    state.appToken = {
      token: data.access_token,
      expiresAt: Date.now() + (data.expires_in || 7200) * 1000,
    };
    return state.appToken.token;
  })();

  try {
    return await state.tokenPromise;
  } finally {
    state.tokenPromise = null;
  }
}

async function ftFetch<T>(
  path: string,
  options?: { userToken?: string; allow404?: boolean }
): Promise<T | null> {
  const runRequest = async (token: string, attempt = 0): Promise<T | null> => {
    const res = await scheduleRateLimited(() =>
      fetch(`${FT_API_BASE}${path}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      })
    );

    if (res.status === 429 && attempt < 3) {
      const retryAfter = Number(res.headers.get("Retry-After") || "1");
      await sleep(Math.max(retryAfter, 1) * 1000 + 150);
      return runRequest(token, attempt + 1);
    }

    if (res.status === 401 && !options?.userToken && attempt === 0) {
      state.appToken = null;
      const freshToken = await getAppAccessToken();
      return runRequest(freshToken, attempt + 1);
    }

    if (res.status === 404 && options?.allow404) {
      return null;
    }

    if (!res.ok) {
      const msg = await res.text().catch(() => res.statusText);
      throw new FTApiError(
        `42 API error (${res.status}) on ${path}: ${msg}`,
        res.status,
        res.status === 404 ? "NOT_FOUND" : "UPSTREAM_ERROR"
      );
    }

    return (await res.json()) as T;
  };

  if (options?.userToken) {
    try {
      return await runRequest(options.userToken);
    } catch (err) {
      if (err instanceof FTApiError && err.status === 401 && isApiConfigured()) {
        const appToken = await getAppAccessToken();
        return runRequest(appToken);
      }
      throw err;
    }
  }

  const appToken = await getAppAccessToken();
  return runRequest(appToken);
}

export async function fetchExactUserProfile(
  rawLogin: string,
  options?: { userToken?: string; forceRefresh?: boolean }
): Promise<UserProfileBundle> {
  const login = rawLogin.trim().toLowerCase();
  if (!login || !/^[a-z0-9_.-]{1,64}$/i.test(login)) {
    throw new FTApiError("Invalid 42 login format.", 400, "INVALID_LOGIN");
  }

  const cacheKey = `profile:${login}`;
  if (!options?.forceRefresh) {
    const cached = getCached<UserProfileBundle>(cacheKey);
    if (cached) {
      return { ...cached, cached: true };
    }
  }

  const user = await ftFetch<FTUser>(`/v2/users/${encodeURIComponent(login)}`, {
    userToken: options?.userToken,
    allow404: true,
  });

  if (!user) {
    throw new FTApiError(
      `User "${login}" was not found on 42 Intranet.`,
      404,
      "USER_NOT_FOUND"
    );
  }

  const [coalitions, coalitionUsers, locationStats, recentLocations] =
    await Promise.all([
      ftFetch<FTCoalition[]>(`/v2/users/${user.id}/coalitions`, {
        userToken: options?.userToken,
        allow404: true,
      }).catch(() => []),
      ftFetch<FTCoalitionUser[]>(`/v2/users/${user.id}/coalitions_users`, {
        userToken: options?.userToken,
        allow404: true,
      }).catch(() => []),
      ftFetch<FTLocationStats>(`/v2/users/${user.id}/locations_stats`, {
        userToken: options?.userToken,
        allow404: true,
      }).catch(() => ({})),
      ftFetch<FTLocation[]>(
        `/v2/users/${user.id}/locations?page[size]=20&sort=-begin_at`,
        {
          userToken: options?.userToken,
          allow404: true,
        }
      ).catch(() => []),
    ]);

  const bundle: UserProfileBundle = {
    user,
    coalitions: coalitions ?? [],
    coalitionUsers: coalitionUsers ?? [],
    locationStats: locationStats ?? {},
    recentLocations: recentLocations ?? [],
    fetchedAt: new Date().toISOString(),
    cached: false,
  };

  setCached(cacheKey, bundle, 3 * 60 * 1000);
  return bundle;
}

export async function searchUsersWorldwide(
  rawQuery: string,
  options?: { userToken?: string; campusId?: number; limit?: number }
): Promise<FTUserSearchHit[]> {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const limit = Math.min(options?.limit ?? 12, 30);
  const cacheKey = `search:${q}:${options?.campusId ?? "all"}:${limit}`;
  const cached = getCached<FTUserSearchHit[]>(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams();
  params.set("range[login]", `${q},${q}~`);
  params.set("sort", "login");
  params.set("page[size]", String(limit));
  if (options?.campusId) {
    params.set("filter[primary_campus_id]", String(options.campusId));
  }

  const hits =
    (await ftFetch<FTUserSearchHit[]>(`/v2/users?${params.toString()}`, {
      userToken: options?.userToken,
    })) ?? [];

  setCached(cacheKey, hits, 2 * 60 * 1000);
  return hits;
}

export async function fetchAllCampuses(options?: {
  userToken?: string;
}): Promise<FTCampus[]> {
  const cacheKey = "campuses:all";
  const cached = getCached<FTCampus[]>(cacheKey);
  if (cached) return cached;

  const page1 =
    (await ftFetch<FTCampus[]>(
      "/v2/campus?page[size]=100&page[number]=1&sort=name",
      { userToken: options?.userToken }
    )) ?? [];

  let all = page1;
  if (page1.length === 100) {
    const page2 =
      (await ftFetch<FTCampus[]>(
        "/v2/campus?page[size]=100&page[number]=2&sort=name",
        { userToken: options?.userToken }
      )) ?? [];
    all = [...page1, ...page2];
  }

  const active = all.filter((c) => c.active !== false);
  setCached(cacheKey, active, 12 * 60 * 60 * 1000);
  return active;
}

export async function fetchCampusUsers(
  campusId: number,
  page = 1,
  options?: { userToken?: string; activeOnly?: boolean }
): Promise<FTUserSearchHit[]> {
  const cacheKey = `campus_users:${campusId}:${page}:${Boolean(options?.activeOnly)}`;
  const cached = getCached<FTUserSearchHit[]>(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams();
  params.set("filter[primary_campus_id]", String(campusId));
  params.set("sort", "-updated_at");
  params.set("page[size]", "24");
  params.set("page[number]", String(page));

  const users =
    (await ftFetch<FTUserSearchHit[]>(`/v2/users?${params.toString()}`, {
      userToken: options?.userToken,
    })) ?? [];

  setCached(cacheKey, users, 2 * 60 * 1000);
  return users;
}

export async function exchangeOAuthCode(
  code: string,
  redirectUri: string
): Promise<{
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}> {
  if (!isApiConfigured()) {
    throw new FTApiError(
      "42 API credentials are not configured.",
      503,
      "MISSING_CREDENTIALS"
    );
  }

  const res = await fetch(`${FT_API_BASE}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: process.env.FT_CLIENT_ID!,
      client_secret: process.env.FT_CLIENT_SECRET!,
      code,
      redirect_uri: redirectUri,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new FTApiError(
      `OAuth code exchange failed (${res.status}): ${errText}`,
      res.status,
      "OAUTH_EXCHANGE_FAILED"
    );
  }

  return res.json();
}

export async function fetchMe(accessToken: string): Promise<FTUser> {
  const res = await fetch(`${FT_API_BASE}/v2/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new FTApiError(
      `Failed to fetch /v2/me (${res.status})`,
      res.status,
      "ME_FETCH_FAILED"
    );
  }

  return res.json();
}
