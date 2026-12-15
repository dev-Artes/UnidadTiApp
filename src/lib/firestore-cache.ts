const cache = new Map<string, { data: unknown; timestamp: number }>()

const DEFAULT_TTL = 5 * 60 * 1000

export function getCached<T>(key: string, ttlMs: number = DEFAULT_TTL): T | null {
	const entry = cache.get(key)
	if (entry && Date.now() - entry.timestamp < ttlMs) return entry.data as T
	cache.delete(key)
	return null
}

export function setCache(key: string, data: unknown): void {
	cache.set(key, { data, timestamp: Date.now() })
}

export function invalidateCache(key: string): void {
	cache.delete(key)
}
