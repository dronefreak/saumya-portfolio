import { useState, useEffect } from 'react'
import { cachedFetch } from '../lib/cache'

const CACHE_TTL = 5 * 60 * 1000 // 5 minutes
const GH_API = 'https://api.github.com'

async function getJSON(url) {
  const res = await fetch(url)
  // 403 (rate limit) / 404 → reject, so callers fall back and nothing bad gets cached
  if (!res.ok) throw new Error(`GitHub API ${res.status}`)
  return res.json()
}

// ─── One request for everything repo-related ─────────────────────────────────
//
// GitHub's unauthenticated API allows 60 requests/hour per visitor IP. The repo list
// (`/users/{name}/repos`) already includes every repo's stars and forks, so account totals
// AND every project/publication card's numbers come from this single paginated call,
// shared by all components via cachedFetch, instead of one extra call per card.

function fetchUserRepos(username) {
  return cachedFetch(`gh_repos_${username}`, CACHE_TTL, async () => {
    let page = 1
    let all = []
    while (true) {
      const batch = await getJSON(`${GH_API}/users/${username}/repos?per_page=100&page=${page}`)
      all = all.concat(batch)
      if (batch.length < 100) break
      page++
    }

    // Keyed by lowercased name so a casing mismatch in src/data doesn't silently miss
    const byName = {}
    all.forEach(r => {
      byName[r.name.toLowerCase()] = { stars: r.stargazers_count || 0, forks: r.forks_count || 0 }
    })

    return {
      totalStars: all.reduce((acc, r) => acc + (r.stargazers_count || 0), 0),
      totalForks: all.reduce((acc, r) => acc + (r.forks_count || 0), 0),
      repoCount: all.length,
      // ISO time of the most recent push to any of the user's own (non-fork) repos
      lastPush: all.filter(r => !r.fork).reduce((latest, r) => (r.pushed_at > latest ? r.pushed_at : latest), '') || null,
      byName,
    }
  })
}

// ─── Hook: stars + forks for one repo ─────────────────────────────────────────
//
// Usage:
//   const { stars, forks, loaded } = useGitHubRepo('dronefreak', 'CABiNet', 0, 0)
//
// The repo must be owned by `owner` (it's looked up in owner's repo list).
// staticStars / staticForks are shown while loading, if the API fails, or if the repo isn't found.

export function useGitHubRepo(owner, repo, staticStars, staticForks) {
  const [stats, setStats] = useState({ stars: staticStars, forks: staticForks, loaded: false })

  useEffect(() => {
    if (!owner || !repo) return

    fetchUserRepos(owner)
      .then(data => {
        const found = data.byName?.[repo.toLowerCase()]
        setStats(found ? { ...found, loaded: true } : { stars: staticStars, forks: staticForks, loaded: true })
      })
      .catch(() => {
        setStats({ stars: staticStars, forks: staticForks, loaded: true })
      })
  }, [owner, repo, staticStars, staticForks])

  return stats
}

// ─── Hook: aggregate stars and forks across all public repos ──────────────────
//
// Usage:
//   const { totalStars, totalForks, repoCount, lastPush, loaded } = useGitHubTotalStars('dronefreak')
//
// Paginates automatically — handles >100 repos correctly. Shares its request with
// useGitHubRepo, so the whole page costs one GitHub call per 100 repos.

export function useGitHubTotalStars(username) {
  const [stats, setStats] = useState({
    totalStars: null,
    totalForks: null,
    repoCount: null,
    lastPush: null,
    loaded: false,
  })

  useEffect(() => {
    if (!username) return

    fetchUserRepos(username)
      .then(({ totalStars, totalForks, repoCount, lastPush }) => {
        setStats({ totalStars, totalForks, repoCount, lastPush, loaded: true })
      })
      .catch(() => {
        // Leave nulls in place — fmtCount will show the fallback
        setStats(prev => ({ ...prev, loaded: true }))
      })
  }, [username])

  return stats
}

// ─── Hook: public profile (followers etc.) ───────────────────────────────────

export function useGitHubProfile(owner) {
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    if (!owner) return

    cachedFetch(`gh_profile_${owner}`, CACHE_TTL, async () => {
      const data = await getJSON(`${GH_API}/users/${owner}`)
      return {
        followers: data.followers,
        public_repos: data.public_repos,
        avatar_url: data.avatar_url,
      }
    })
      .then(setProfile)
      .catch(() => {})
  }, [owner])

  return profile
}
