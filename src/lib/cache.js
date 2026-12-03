// Shared caching for the live-data hooks (GitHub, Hugging Face, Semantic Scholar).
//
// Two layers:
//   1. localStorage with a TTL — survives reloads, so repeat visits cost no API calls.
//   2. An in-flight promise map — when several components ask for the same data on the
//      same page load (e.g. Hero and Contact both want account totals), only one network
//      request goes out and every caller shares its result.

export function getCached(key, ttl) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const { value, timestamp } = JSON.parse(raw)
    if (Date.now() - timestamp > ttl) return null
    return value
  } catch {
    return null
  }
}

export function setCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify({ value, timestamp: Date.now() }))
  } catch {}
}

const inflight = new Map()

// Resolves from localStorage if fresh, otherwise runs `loader` once per key (concurrent
// callers share the same promise). Only successful results are cached; a rejected loader
// is forgotten so the next caller can retry.
export function cachedFetch(key, ttl, loader) {
  const hit = getCached(key, ttl)
  if (hit !== null) return Promise.resolve(hit)
  if (inflight.has(key)) return inflight.get(key)

  const p = loader()
    .then(value => {
      setCache(key, value)
      return value
    })
    .finally(() => inflight.delete(key))
  inflight.set(key, p)
  return p
}
