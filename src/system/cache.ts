interface CacheEntry<T> {
	readonly value: T;
	readonly expiresAt: number;
}

/**
 * LRU cache with TTL expiration
 *
 * - Automatically evicts the least-recently-used entries when capacity is exceeded
 * - Each entry supports its own TTL (expiration time)
 * - get() promotes the entry to most recently used
 */
export class LRUCache<T> {
	private readonly _cache = new Map<string, CacheEntry<T>>();

	constructor(
		private readonly _maxSize: number = 100,
		private readonly _defaultTtlMs: number = 5 * 60 * 1000, // default 5 minutes
	) {}

	get size(): number {
		return this._cache.size;
	}

	get(key: string): T | undefined {
		const entry = this._cache.get(key);
		if (entry == null) return undefined;

		// Check for expiration
		if (Date.now() > entry.expiresAt) {
			this._cache.delete(key);
			return undefined;
		}

		// LRU: remove and re-insert to make it most recently used
		this._cache.delete(key);
		this._cache.set(key, entry);

		return entry.value;
	}

	set(key: string, value: T, ttlMs?: number): void {
		// If the key exists, delete it first (to preserve insertion order)
		if (this._cache.has(key)) {
			this._cache.delete(key);
		}

		// Evict the least-recently-used entry
		while (this._cache.size >= this._maxSize) {
			const oldestKey = this._cache.keys().next().value;
			if (oldestKey !== undefined) {
				this._cache.delete(oldestKey);
			}
		}

		this._cache.set(key, {
			value: value,
			expiresAt: Date.now() + (ttlMs ?? this._defaultTtlMs),
		});
	}

	has(key: string): boolean {
		const entry = this._cache.get(key);
		if (entry == null) return false;

		if (Date.now() > entry.expiresAt) {
			this._cache.delete(key);
			return false;
		}

		return true;
	}

	delete(key: string): boolean {
		return this._cache.delete(key);
	}

	clear(): void {
		this._cache.clear();
	}
}
