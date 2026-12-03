#!/usr/bin/env node
// Snapshot the like count of every public Hugging Face repo (models, datasets, spaces) for a user,
// and show what changed since the previous snapshot.
//
// Usage:
//   npm run hf:likes                         # take a snapshot, compare with the last one
//   npm run hf:likes -- --user someone       # a different HF user (default: dronefreak)
//   npm run hf:likes -- --compare a.json b.json   # compare two saved snapshots, no network
//
// Snapshots are saved to hf-snapshots/<timestamp>.json (gitignored). Uses the same public,
// unauthenticated endpoints as the site, so private repos are never counted.

import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const API = 'https://huggingface.co/api'
const DIR = new URL('../hf-snapshots/', import.meta.url).pathname

const args = process.argv.slice(2)
const flag = name => {
  const i = args.indexOf(name)
  return i === -1 ? null : args.slice(i + 1)
}
const user = flag('--user')?.[0] || 'dronefreak'

// HF paginates via the Link header (rel="next"); follow it so nothing is capped at one page.
async function fetchAll(url) {
  const all = []
  let next = url
  while (next) {
    const res = await fetch(next)
    if (!res.ok) throw new Error(`HF API ${res.status} for ${next}`)
    all.push(...(await res.json()))
    const m = res.headers.get('link')?.match(/<([^>]+)>;\s*rel="next"/)
    next = m ? m[1] : null
  }
  return all
}

async function takeSnapshot() {
  const kinds = ['models', 'datasets', 'spaces']
  const lists = await Promise.all(
    kinds.map(k => fetchAll(`${API}/${k}?author=${user}&limit=100&expand[]=likes`))
  )
  const repos = {}
  const totals = {}
  kinds.forEach((kind, i) => {
    totals[kind] = 0
    for (const r of lists[i]) {
      const likes = r.likes || 0
      repos[`${kind.slice(0, -1)}:${r.id}`] = likes // e.g. "model:dronefreak/visdrone-yolov8s"
      totals[kind] += likes
    }
  })
  totals.all = totals.models + totals.datasets + totals.spaces
  return { user, takenAt: new Date().toISOString(), totals, repoCount: Object.keys(repos).length, repos }
}

function compare(prev, curr) {
  const label = s => `${s.takenAt.replace('T', ' ').slice(0, 16)} UTC`
  console.log(`\nComparing ${label(prev)}  →  ${label(curr)}`)
  for (const k of ['models', 'datasets', 'spaces', 'all']) {
    const d = curr.totals[k] - prev.totals[k]
    if (d) console.log(`  ${k.padEnd(9)} ${prev.totals[k]} → ${curr.totals[k]}  (${d > 0 ? '+' : ''}${d})`)
  }

  const changed = []
  const ids = new Set([...Object.keys(prev.repos), ...Object.keys(curr.repos)])
  for (const id of ids) {
    const a = prev.repos[id]
    const b = curr.repos[id]
    if (a === b) continue
    const note = a === undefined ? 'new or made public' : b === undefined ? 'deleted, renamed or made private' : ''
    changed.push({ id, a: a ?? 0, b: b ?? 0, note })
  }
  if (!changed.length) {
    console.log('  No per-repo changes.')
    return
  }
  changed.sort((x, y) => (x.b - x.a) - (y.b - y.a)) // biggest drops first
  console.log(`\n  ${changed.length} repo(s) changed:`)
  for (const c of changed) {
    const d = c.b - c.a
    console.log(`  ${(d > 0 ? '+' : '') + d}`.padEnd(8) + `${c.id}  (${c.a} → ${c.b})${c.note ? `  [${c.note}]` : ''}`)
  }
}

async function main() {
  const cmp = flag('--compare')
  if (cmp) {
    if (cmp.length < 2) throw new Error('--compare needs two snapshot files')
    const [a, b] = await Promise.all(cmp.slice(0, 2).map(f => readFile(f, 'utf8').then(JSON.parse)))
    compare(a, b)
    return
  }

  await mkdir(DIR, { recursive: true })
  const previousFile = (await readdir(DIR))
    .filter(f => f.startsWith(`${user}_`) && f.endsWith('.json'))
    .sort()
    .pop()

  const snap = await takeSnapshot()
  const file = join(DIR, `${user}_${snap.takenAt.replace(/[:.]/g, '-')}.json`)
  await writeFile(file, JSON.stringify(snap, null, 2) + '\n')

  const t = snap.totals
  console.log(`Saved ${file}`)
  console.log(`${snap.repoCount} repos · likes: ${t.all} total (models ${t.models}, datasets ${t.datasets}, spaces ${t.spaces})`)

  if (previousFile) compare(JSON.parse(await readFile(join(DIR, previousFile), 'utf8')), snap)
  else console.log('\nFirst snapshot — run again later to see what changed.')
}

main().catch(err => {
  console.error(err.message)
  process.exit(1)
})
