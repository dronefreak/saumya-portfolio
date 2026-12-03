// Number formatting for the live stats (Hero tiles, Contact links).
//
// Compact values always round DOWN, so the site never claims more than the real number:
// 1,999 → "1.9K+", 1,001,795 → "1.0M+" (never "2.0K+" / a rounded-up "1.1M+").

const floor1 = x => (Math.floor(x * 10) / 10).toFixed(1)

// Compact live number — returns the fallback string while still loading (null/undefined)
export function fmtCount(n, fallback) {
  if (n === null || n === undefined) return fallback
  if (n >= 1_000_000) return `${floor1(n / 1_000_000)}M+`
  if (n >= 1000) return `${floor1(n / 1000)}K+`
  return `${n}`
}

// Full number with thousands separators (e.g. 1,001,795) — no rounding
export function fmtFull(n, fallback) {
  if (n === null || n === undefined) return fallback
  return n.toLocaleString('en-US')
}

// The number behind a value, for sorting: the live value if there is one, otherwise the
// fallback string's number ('400+' → 400, '1.2K+' → 1200, '1M+' → 1,000,000).
export function sortValue(n, fallback) {
  if (n !== null && n !== undefined) return n
  const m = String(fallback).match(/([\d.]+)\s*([KM])?/i)
  if (!m) return 0
  const mult = { K: 1000, M: 1_000_000 }[m[2]?.toUpperCase()] || 1
  return parseFloat(m[1]) * mult
}
