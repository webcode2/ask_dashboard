const CACHE_PREFIX = "ask:quests:";
const DEFAULT_TTL_MS = 10 * 60 * 1000;

type CacheEntry<T> = {
  data: T;
  timestamp: number;
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function readQuestCache<T>(key: string, ttlMs = DEFAULT_TTL_MS): T | undefined {
  if (!isBrowser()) return undefined;

  try {
    const raw = sessionStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return undefined;

    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - entry.timestamp > ttlMs) {
      sessionStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return undefined;
    }

    return entry.data;
  } catch {
    return undefined;
  }
}

export function writeQuestCache<T>(key: string, data: T): void {
  if (!isBrowser()) return;

  try {
    const entry: CacheEntry<T> = { data, timestamp: Date.now() };
    sessionStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

export function removeQuestCache(key: string): void {
  if (!isBrowser()) return;
  sessionStorage.removeItem(`${CACHE_PREFIX}${key}`);
}

export function clearQuestListCache(): void {
  if (!isBrowser()) return;

  const keysToRemove: string[] = [];
  for (let i = 0; i < sessionStorage.length; i += 1) {
    const key = sessionStorage.key(i);
    if (key?.startsWith(`${CACHE_PREFIX}list:`)) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => sessionStorage.removeItem(key));
}

export function questListCacheKey(page: number, limit: number): string {
  return `list:${page}:${limit}`;
}

export function questDetailCacheKey(weekNumber: number): string {
  return `detail:${weekNumber}`;
}
