import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { useHFStats } from '../hooks/useHFStats'
import { useGitHubTotalStars, useGitHubProfile } from '../hooks/useGitHubStats'
import { authorStats } from '../data/publications'
import { linkedinStats } from '../data/social'
import { statFallbacks } from '../data/statFallbacks'

// Formats a live number — returns fallback string while still loading (null)
function fmtCount(n, fallback) {
  if (n === null || n === undefined) return fallback
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K+`
  return `${n}`
}

// Full number with thousands separators (e.g. 116,131) — no K+ rounding
function fmtFull(n, fallback) {
  if (n === null || n === undefined) return fallback
  return n.toLocaleString('en-US')
}

// A number inside a stats line, a touch brighter than the label text around it
function Num({ children }) {
  return <span className="text-white/70 tabular-nums">{children}</span>
}

// "Active today" style freshness label from an ISO timestamp; null when it has been quiet for a month
function activityLabel(iso) {
  if (!iso) return null
  const hours = (Date.now() - new Date(iso).getTime()) / 36e5
  if (hours < 24) return 'Active today'
  if (hours < 24 * 7) return 'Active this week'
  if (hours < 24 * 30) return 'Active this month'
  return null
}

const contactLinks = [
  {
    platform: 'Email',
    handle: 'kumaar324@gmail.com',
    href: 'mailto:kumaar324@gmail.com',
    description: 'Work proposals, collaborations, speaking',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
    ),
    primary: true,
  },
  {
    platform: 'LinkedIn',
    handle: 'in/sksaksena',
    href: 'https://www.linkedin.com/in/sksaksena',
    description: 'Professional profile and career updates',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
      </svg>
    ),
  },
  {
    platform: 'GitHub',
    handle: 'dronefreak',
    href: 'https://github.com/dronefreak',
    description: '24 public repos, open to collaboration & PRs', // fallback, overridden live below
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
      </svg>
    ),
  },
  {
    platform: 'Hugging Face',
    handle: 'dronefreak',
    href: 'https://huggingface.co/dronefreak',
    description: '35+ models, 2 live Spaces, UAVid dataset', // fallback, overridden live below
    icon: (
      <svg width="22" height="22" viewBox="0 0 95 88" xmlns="http://www.w3.org/2000/svg">
        <path fill="#FFD21E" d="M47.21 76.5a34.75 34.75 0 1 0 0-69.5 34.75 34.75 0 0 0 0 69.5Z" />
        <path fill="#FF9D0B" d="M81.96 41.75a34.75 34.75 0 1 0-69.5 0 34.75 34.75 0 0 0 69.5 0Zm-73.5 0a38.75 38.75 0 1 1 77.5 0 38.75 38.75 0 0 1-77.5 0Z" />
        <path fill="#3A3B45" d="M58.5 32.3c1.28.44 1.78 3.06 3.07 2.38a5 5 0 1 0-6.76-2.07c.61 1.15 2.55-.72 3.7-.32ZM34.95 32.3c-1.28.44-1.79 3.06-3.07 2.38a5 5 0 1 1 6.76-2.07c-.61 1.15-2.56-.72-3.7-.32Z" />
        <path fill="#FF323D" d="M46.96 56.29c9.83 0 13-8.76 13-13.26 0-2.34-1.57-1.6-4.09-.36-2.33 1.15-5.46 2.74-8.9 2.74-7.19 0-13-6.88-13-2.38s3.16 13.26 13 13.26Z" />
        <path fill="#3A3B45" fillRule="evenodd" clipRule="evenodd" d="M39.43 54a8.7 8.7 0 0 1 5.3-4.49c.4-.12.81.57 1.24 1.28.4.68.82 1.37 1.24 1.37.45 0 .9-.68 1.33-1.35.45-.7.89-1.38 1.32-1.25a8.61 8.61 0 0 1 5 4.17c3.73-2.94 5.1-7.74 5.1-10.7 0-2.34-1.57-1.6-4.09-.36l-.14.07c-2.31 1.15-5.39 2.67-8.77 2.67s-6.45-1.52-8.77-2.67c-2.6-1.29-4.23-2.1-4.23.29 0 3.05 1.46 8.06 5.47 10.97Z" />
        <path fill="#FF9D0B" d="M70.71 37a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM24.21 37a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM17.52 48c-1.62 0-3.06.66-4.07 1.87a5.97 5.97 0 0 0-1.33 3.76 7.1 7.1 0 0 0-1.94-.3c-1.55 0-2.95.59-3.94 1.66a5.8 5.8 0 0 0-.8 7 5.3 5.3 0 0 0-1.79 2.82c-.24.9-.48 2.8.8 4.74a5.22 5.22 0 0 0-.37 5.02c1.02 2.32 3.57 4.14 8.52 6.1 3.07 1.22 5.89 2 5.91 2.01a44.33 44.33 0 0 0 10.93 1.6c5.86 0 10.05-1.8 12.46-5.34 3.88-5.69 3.33-10.9-1.7-15.92-2.77-2.78-4.62-6.87-5-7.77-.78-2.66-2.84-5.62-6.25-5.62a5.7 5.7 0 0 0-4.6 2.46c-1-1.26-1.98-2.25-2.86-2.82A7.4 7.4 0 0 0 17.52 48Zm0 4c.51 0 1.14.22 1.82.65 2.14 1.36 6.25 8.43 7.76 11.18.5.92 1.37 1.31 2.14 1.31 1.55 0 2.75-1.53.15-3.48-3.92-2.93-2.55-7.72-.68-8.01.08-.02.17-.02.24-.02 1.7 0 2.45 2.93 2.45 2.93s2.2 5.52 5.98 9.3c3.77 3.77 3.97 6.8 1.22 10.83-1.88 2.75-5.47 3.58-9.16 3.58-3.81 0-7.73-.9-9.92-1.46-.11-.03-13.45-3.8-11.76-7 .28-.54.75-.76 1.34-.76 2.38 0 6.7 3.54 8.57 3.54.41 0 .7-.17.83-.6.79-2.85-12.06-4.05-10.98-8.17.2-.73.71-1.02 1.44-1.02 3.14 0 10.2 5.53 11.68 5.53.11 0 .2-.03.24-.1.74-1.2.33-2.04-4.9-5.2-5.21-3.16-8.88-5.06-6.8-7.33.24-.26.58-.38 1-.38 3.17 0 10.66 6.82 10.66 6.82s2.02 2.1 3.25 2.1c.28 0 .52-.1.68-.38.86-1.46-8.06-8.22-8.56-11.01-.34-1.9.24-2.85 1.31-2.85Z" />
        <path fill="#FFD21E" d="M38.6 76.69c2.75-4.04 2.55-7.07-1.22-10.84-3.78-3.77-5.98-9.3-5.98-9.3s-.82-3.2-2.69-2.9c-1.87.3-3.24 5.08.68 8.01 3.91 2.93-.78 4.92-2.29 2.17-1.5-2.75-5.62-9.82-7.76-11.18-2.13-1.35-3.63-.6-3.13 2.2.5 2.79 9.43 9.55 8.56 11-.87 1.47-3.93-1.71-3.93-1.71s-9.57-8.71-11.66-6.44c-2.08 2.27 1.59 4.17 6.8 7.33 5.23 3.16 5.64 4 4.9 5.2-.75 1.2-12.28-8.53-13.36-4.4-1.08 4.11 11.77 5.3 10.98 8.15-.8 2.85-9.06-5.38-10.74-2.18-1.7 3.21 11.65 6.98 11.76 7.01 4.3 1.12 15.25 3.49 19.08-2.12Z" />
        <path fill="#FF9D0B" d="M77.4 48c1.62 0 3.07.66 4.07 1.87a5.97 5.97 0 0 1 1.33 3.76 7.1 7.1 0 0 1 1.95-.3c1.55 0 2.95.59 3.94 1.66a5.8 5.8 0 0 1 .8 7 5.3 5.3 0 0 1 1.78 2.82c.24.9.48 2.8-.8 4.74a5.22 5.22 0 0 1 .37 5.02c-1.02 2.32-3.57 4.14-8.51 6.1-3.08 1.22-5.9 2-5.92 2.01a44.33 44.33 0 0 1-10.93 1.6c-5.86 0-10.05-1.8-12.46-5.34-3.88-5.69-3.33-10.9 1.7-15.92 2.78-2.78 4.63-6.87 5.01-7.77.78-2.66 2.83-5.62 6.24-5.62a5.7 5.7 0 0 1 4.6 2.46c1-1.26 1.98-2.25 2.87-2.82A7.4 7.4 0 0 1 77.4 48Zm0 4c-.51 0-1.13.22-1.82.65-2.13 1.36-6.25 8.43-7.76 11.18a2.43 2.43 0 0 1-2.14 1.31c-1.54 0-2.75-1.53-.14-3.48 3.91-2.93 2.54-7.72.67-8.01a1.54 1.54 0 0 0-.24-.02c-1.7 0-2.45 2.93-2.45 2.93s-2.2 5.52-5.97 9.3c-3.78 3.77-3.98 6.8-1.22 10.83 1.87 2.75 5.47 3.58 9.15 3.58 3.82 0 7.73-.9 9.93-1.46.1-.03 13.45-3.8 11.76-7-.29-.54-.75-.76-1.34-.76-2.38 0-6.71 3.54-8.57 3.54-.42 0-.71-.17-.83-.6-.8-2.85 12.05-4.05 10.97-8.17-.19-.73-.7-1.02-1.44-1.02-3.14 0-10.2 5.53-11.68 5.53-.1 0-.19-.03-.23-.1-.74-1.2-.34-2.04 4.88-5.2 5.23-3.16 8.9-5.06 6.8-7.33-.23-.26-.57-.38-.98-.38-3.18 0-10.67 6.82-10.67 6.82s-2.02 2.1-3.24 2.1a.74.74 0 0 1-.68-.38c-.87-1.46 8.05-8.22 8.55-11.01.34-1.9-.24-2.85-1.31-2.85Z" />
        <path fill="#FFD21E" d="M56.33 76.69c-2.75-4.04-2.56-7.07 1.22-10.84 3.77-3.77 5.97-9.3 5.97-9.3s.82-3.2 2.7-2.9c1.86.3 3.23 5.08-.68 8.01-3.92 2.93.78 4.92 2.28 2.17 1.51-2.75 5.63-9.82 7.76-11.18 2.13-1.35 3.64-.6 3.13 2.2-.5 2.79-9.42 9.55-8.55 11 .86 1.47 3.92-1.71 3.92-1.71s9.58-8.71 11.66-6.44c2.08 2.27-1.58 4.17-6.8 7.33-5.23 3.16-5.63 4-4.9 5.2.75 1.2 12.28-8.53 13.36-4.4 1.08 4.11-11.76 5.3-10.97 8.15.8 2.85 9.05-5.38 10.74-2.18 1.69 3.21-11.65 6.98-11.76 7.01-4.31 1.12-15.26 3.49-19.08-2.12Z" />
      </svg>
    ),
  },
  {
    platform: 'Google Scholar',
    handle: 'BxQ0KDEAAAAJ',
    href: 'https://scholar.google.com/citations?user=BxQ0KDEAAAAJ',
    description: '14 publications including ICRA 2021 and ISPRS 2021',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/>
      </svg>
    ),
  },
  // {
  //   platform: 'ORCID',
  //   handle: '0000-0003-2213-8265',
  //   href: 'https://orcid.org/0000-0003-2213-8265',
  //   description: 'Verified researcher profile',
  //   icon: (
  //     <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
  //       <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 01-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.016-5.325 5.016h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z"/>
  //     </svg>
  //   ),
  // },
  {
    platform: 'Reddit',
    handle: 'u/Naive-Explanation940',
    href: 'https://www.reddit.com/user/Naive-Explanation940/',
    description: 'Community discussions',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z"/>
      </svg>
    ),
  },
]

export default function Contact() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })

  const gh = useGitHubTotalStars('dronefreak')
  const hf = useHFStats('dronefreak')
  const ghProfile = useGitHubProfile('dronefreak')
  const activity = activityLabel(gh.lastPush)

  const liveDescriptions = {
    // Hand-entered (no LinkedIn API): src/data/social.js
    LinkedIn: (
      <>
        <Num>{fmtFull(linkedinStats.followers)}</Num> Followers · Professional profile and career updates
      </>
    ),
    GitHub: (
      <>
        <Num>{fmtCount(gh.repoCount, statFallbacks.github.repos)}</Num> Repos · <Num>{fmtCount(gh.totalStars, statFallbacks.github.stars)}</Num> Stars ·{' '}
        <Num>{fmtCount(gh.totalForks, statFallbacks.github.forks)}</Num> Forks · <Num>{fmtCount(ghProfile?.followers, statFallbacks.github.followers)}</Num> Followers ·
        Open to collaboration
      </>
    ),
    'Hugging Face': (
      <>
        <Num>{fmtCount(hf.modelCount, statFallbacks.huggingface.models)}</Num> Models · <Num>{fmtFull(hf.totalDownloads, '0')}</Num> Downloads ·{' '}
        <Num>{fmtCount(hf.totalLikes, statFallbacks.huggingface.likes)}</Num> Likes · <Num>{fmtCount(hf.followers, statFallbacks.huggingface.followers)}</Num> Followers ·{' '}
        <Num>{fmtCount(hf.discussions, statFallbacks.huggingface.discussions)}</Num> Discussions
      </>
    ),
    // Same numbers as the Research section's stats bar (src/data/publications.js, updated by hand from Scholar)
    'Google Scholar': (
      <>
        <Num>{authorStats.publications}</Num> Publications · <Num>{authorStats.citations}</Num> Citations ·{' '}
        <Num>{authorStats.hIndex}</Num> h-index · <Num>{authorStats.i10Index}</Num> i10-index
      </>
    ),
  }

  return (
    <section id="contact" className="relative py-16 md:py-24">
      {/* Background accent */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 50% 60% at 50% 100%, rgba(34,211,238,0.04) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-5xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label block mb-4">Get in touch</span>
          <h2 className="font-display font-bold text-4xl md:text-5xl text-white tracking-tight leading-tight mb-5">
            Let's build something{' '}
            <span className="text-gradient-cyan">that matters.</span>
          </h2>
          <p className="font-body text-base text-white/45 max-w-lg leading-relaxed mb-14">
            {/* Open to senior roles in AV perception, edge AI consulting, speaking engagements, and open-source collaboration. */}
            Open to edge AI consulting, speaking engagements, and open-source collaboration.
          </p>

          {/* Primary CTA */}
          <div className="glass-card p-8 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="font-display font-bold text-xl text-white mb-2">Let's talk.</p>
              <p className="font-body text-sm text-white/45">Say hello, send your project proposal, or inquire about potential collaborations.</p>
            </div>
            <a href="mailto:kumaar324@gmail.com" className="btn-primary flex-shrink-0">
              Send a message
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
          </div>

          {/* Social links grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {contactLinks.map((link, i) => (
              <motion.a
                key={link.platform}
                href={link.href}
                target={link.href.startsWith('mailto') ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="glass-card glass-card-hover p-5 flex gap-4 items-start group"
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.1 + i * 0.06 }}
              >
                <span className="text-white/35 group-hover:text-cyan-400 transition-colors duration-200 mt-0.5 flex-shrink-0">
                  {link.platform === 'Hugging Face' ? (
                    <span className="block opacity-55 group-hover:opacity-100 transition-opacity duration-200">
                      {link.icon}
                    </span>
                  ) : (
                    link.icon
                  )}
                </span>
                <div className="min-w-0">
                  <div className="font-display font-semibold text-sm text-white/85 mb-0.5 flex items-center justify-between gap-2">
                    <span>{link.platform}</span>
                    {link.platform === 'GitHub' && activity && (
                      <span className="inline-flex items-center gap-1.5 font-body font-medium text-[10px] text-emerald-400 whitespace-nowrap">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-dot"
                          style={{ boxShadow: '0 0 8px #34D399' }}
                        />
                        {activity}
                      </span>
                    )}
                  </div>
                  <div className="font-body text-xs text-cyan-400/70 mb-1.5 truncate">
                    {link.handle}
                  </div>
                  <div className="font-body text-xs text-white/35 leading-snug">
                    {liveDescriptions[link.platform] || link.description}
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
