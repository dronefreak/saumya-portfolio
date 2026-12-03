# Portfolio Template

A single-page developer/researcher portfolio. Vite + React 18 + Tailwind CSS + Framer Motion, with a few sections wired to live public APIs (GitHub, Hugging Face, Semantic Scholar) instead of hardcoded numbers.

<p align="center">
  <img src="assets/demo.gif" alt="Personal Landing Page">
</p>

Built for [**saumyasaksena.com**](https://saumyasaksena.com/) — free to fork and reuse as a template.

## Stack

- **Vite 7** — build tool
- **React 18** — UI
- **Tailwind CSS 3** — styling
- **Framer Motion 11** — animation / scroll-reveal
- **react-type-animation** — the Hero role-typewriter
- **@fontsource** — self-hosted Space Grotesk + Inter (no Google Fonts request)

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
```

## Folder structure

```
src/
├── main.jsx              # React entry point
├── App.jsx                # page layout — section order lives here
├── index.css              # Tailwind layers + hand-written CSS (glass-card, buttons, keyframes)
│
├── components/            # one file per page section, self-contained
│   ├── Nav.jsx               # fixed header, anchor nav, resume download, mobile menu
│   ├── Hero.jsx              # headline, role typewriter, skill constellation + live stat rows
│   ├── SkillConstellation.jsx # canvas skill graph shown in the Hero panel — reads data/skills.js
│   ├── Story.jsx             # experience strip + expandable timeline — reads data/experience.js
│   ├── Projects.jsx          # project cards w/ live GitHub + HF stats — reads data/projects.js
│   ├── LiveDemos.jsx         # embedded Hugging Face Space iframes — reads data/demos.js
│   ├── Publications.jsx      # papers/patents w/ live citations — reads data/publications.js
│   ├── Contact.jsx           # contact CTA + link grid with live profile stats
│   └── Footer.jsx
│
├── data/                   # ← content lives here, edit these, not the components
│   ├── experience.js         # story[] — the Story timeline
│   ├── skills.js             # allSkills[] — name/color/icon path per skill
│   ├── projects.js           # projects[] — featured project cards
│   ├── demos.js              # demos[] — embedded HF Space URLs
│   ├── publications.js       # publications[], patents[], authorStats — papers section
│   ├── social.js             # linkedinStats — hand-entered (LinkedIn has no public API)
│   ├── statFallbacks.js      # numbers shown while live stats load or if an API fails
│   └── committees.js         # committees[] — service/leadership roles (not yet wired to a component)
│
├── lib/
│   └── cache.js              # shared localStorage TTL cache + in-flight request de-duplication
│
└── hooks/                   # live-data fetchers, each with localStorage caching + static fallback
    ├── useGitHubStats.js     # useGitHubRepo, useGitHubProfile, useGitHubTotalStars
    ├── useHFStats.js         # useHFStats (aggregate), useHFCollection, useHFModel
    ├── useSemanticScholar.js # useSemanticScholar — batched citation-count lookups
    └── useCanvasLoop.js      # shared DPR-aware, pause-when-offscreen canvas render loop
```

Top-level: `index.html`, `vite.config.js`, `tailwind.config.js` (palette, fonts, keyframes), `vercel.json` (SPA rewrite), `public/favicon.svg`.

## Editing content

Everything a fork actually needs to change lives in `src/data/*.js` — the components themselves shouldn't need edits for a content update:

| File | Controls |
|---|---|
| `data/experience.js` | Career timeline nodes shown in Story |
| `data/skills.js` | Tech stack icons/colors shown in the Hero skill constellation |
| `data/projects.js` | Featured project cards |
| `data/demos.js` | Embedded live demo Spaces |
| `data/publications.js` | Papers, patents, and the author-stats line |
| `data/social.js` | Hand-entered LinkedIn follower count |
| `data/statFallbacks.js` | Fallback numbers shown while live stats load or if an API fails |

Section order and which sections render at all is controlled in `src/App.jsx`.

Colors, fonts, and custom keyframes (pulse-dot, fade-up, shimmer) are in `tailwind.config.js`; component-level CSS classes (`.glass-card`, `.btn-primary`, `.tag-pill`, etc.) are in `src/index.css`.

## Live data

Several sections fetch real numbers client-side instead of using static copy, each with a `localStorage` cache and a static fallback if the API call fails:

- **GitHub** — account totals and every card's stars/forks come from one shared `/users/{name}/repos` call (unauthenticated: 60 req/hr)
- **Hugging Face** — per-model downloads/likes, and account-wide totals
- **Semantic Scholar** — citation counts, batched into a single request per page load to stay under their per-IP rate limit

## Deploy

Framework preset: **Vite**. Build command `npm run build`, output directory `dist`. `vercel.json` rewrites all routes to `index.html` for client-side routing — this repo deploys to Vercel out of the box, but the same build output works on any static host.

## License

Apache License 2.0 — see [LICENSE](./LICENSE).
