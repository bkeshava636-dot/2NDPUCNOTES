let aiCacheVersion = 1;

/**
 * Returns the current monotonic catalog cache version.
 * Incremented automatically on successful mutating API requests.
 */
export function getAiCacheVersion(): number {
  return aiCacheVersion;
}

/**
 * Marks the in-memory AI catalog snapshot as stale so the next
 * chat request refreshes from PostgreSQL immediately.
 */
export function invalidateAiCatalogCache(): void {
  aiCacheVersion += 1;
}
