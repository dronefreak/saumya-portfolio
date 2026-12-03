import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { projects } from '../data/projects'
import { useGitHubRepo } from '../hooks/useGitHubStats'
import { useHFModel, useHFCollection } from '../hooks/useHFStats'

const StarIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </svg>
)

const ForkIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/>
    <path d="M6 9v2a2 2 0 002 2h8a2 2 0 002-2V9M12 13v2"/>
  </svg>
)

const DownloadIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
  </svg>
)

const HeartIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 21s-6.7-4.35-9.33-8.2C.98 10.2 1.4 6.6 4.2 4.9c2.3-1.4 5.1-.7 6.8 1.3.4.5.7 1 1 1.5.3-.5.6-1 1-1.5 1.7-2 4.5-2.7 6.8-1.3 2.8 1.7 3.22 5.3 1.53 7.9C18.7 16.65 12 21 12 21Z"/>
  </svg>
)

const HFIcon = () => (
  <svg width="16" height="16" viewBox="0 0 95 88">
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
)

function ProjectCard({ project, index }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.15 })

  // GitHub stats — hook is a no-op when githubRepo is null
  const { stars, forks } = useGitHubRepo(
    'dronefreak',
    project.githubRepo,
    project.staticStars,
    project.staticForks
  )

  // HuggingFace stats — single-repo hook is a no-op when hfRepoId is null,
  // collection hook is a no-op when hfCollectionSlug is null
  const hfSingle = useHFModel(
    project.hfCollectionSlug ? null : project.hfRepoId || null,
    project.hfRepoType || 'model',
    0,
    project.hfDownloads || 0
  )
  const hfCollection = useHFCollection(
    project.hfCollectionSlug || null,
    project.hfDownloads || 0,
    project.hfLikes || 0
  )
  const hf = project.hfCollectionSlug ? hfCollection : hfSingle

  const categoryColors = {
    'Computer Vision': 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    'Research': 'text-violet-400 bg-violet-400/10 border-violet-400/20',
    'Perception': 'text-red-400 bg-red-400/10 border-red-400/20',
    'Brain-Computer Interface': 'text-fuchsia-400 bg-fuchsia-400/10 border-fuchsia-400/20',
    'Open Source': 'text-green-400 bg-green-400/10 border-green-400/20',
  }

  const catColor = categoryColors[project.category] || 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20'

  const badgeColors = {
    'Action Recognition': 'text-orange-400 bg-orange-400/10 border-orange-400/30',
    'Object Detection': 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    'Semantic Segmentation': 'text-teal-400 bg-teal-400/10 border-teal-400/30',
    'Instance Segmentation': 'text-pink-400 bg-pink-400/10 border-pink-400/30',
    'Depth Estimation': 'text-indigo-400 bg-indigo-400/10 border-indigo-400/30',
    'Object Tracking': 'text-lime-400 bg-lime-400/10 border-lime-400/30',
    'Flight Control': 'text-sky-400 bg-sky-400/10 border-sky-400/30',
    'Hugging Face': 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  }

  const badgeColor = badgeColors[project.badge] || 'text-amber-400 bg-amber-400/10 border-amber-400/30'

  return (
    <motion.div
      ref={ref}
      className="glass-card glass-card-hover p-6 flex flex-col h-full"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: 'easeOut' }}
    >
      {/* Top row: category badge + optional pub badge */}
      <div className="flex items-start justify-between mb-4">
        <span className={`tag-pill border text-xs ${catColor}`}>
          {project.category}
        </span>
        {project.badge && (
          <span className={`font-display font-bold text-xs border rounded-full px-3 py-1 ${badgeColor}`}>
            {project.badge}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="font-display font-bold text-lg text-white leading-snug mb-3">
        {project.title}
      </h3>

      {/* Description */}
      <p className="font-body text-sm text-white/50 leading-relaxed mb-5 flex-1">
        {project.description}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {project.tags.map(tag => (
          <span key={tag} className="tag-pill">{tag}</span>
        ))}
      </div>

      {/* Stats + Links */}
      <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">

        {/* Stats */}
        <div className="flex items-center gap-3">
          {/* GitHub stars + forks */}
          {project.githubRepo && stars !== null && (
            <>
              <span className="flex items-center gap-1.5 text-white/40 text-xs font-body">
                <StarIcon /> {stars?.toLocaleString()}
              </span>
              <span className="flex items-center gap-1.5 text-white/40 text-xs font-body">
                <ForkIcon /> {forks?.toLocaleString()}
              </span>
            </>
          )}

          {/* HuggingFace downloads + likes — live via useHFModel or useHFCollection */}
          {(project.hfRepoId || project.hfCollectionSlug) && (
            <>
              <span className={`flex items-center gap-1.5 text-white/40 text-xs font-body ${
                !hf.loaded ? 'animate-pulse opacity-60' : ''
              }`}>
                <DownloadIcon /> {hf.downloads?.toLocaleString()}
              </span>
              <span className={`flex items-center gap-1.5 text-white/40 text-xs font-body ${
                !hf.loaded ? 'animate-pulse opacity-60' : ''
              }`}>
                <HeartIcon /> {hf.likes?.toLocaleString()}
              </span>
            </>
          )}
        </div>

        {/* Links */}
        <div className="flex items-center gap-3">
          {project.links.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/35 hover:text-cyan-400 transition-colors duration-200"
              aria-label="GitHub"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </a>
          )}
          {project.links.paper && (
            <a
              href={project.links.paper}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/35 hover:text-amber-400 transition-colors duration-200 text-xs font-display font-semibold"
            >
              arXiv
            </a>
          )}
          {project.links.huggingface && (
            <a
              href={project.links.huggingface}
              target="_blank"
              rel="noopener noreferrer"
              className="opacity-60 hover:opacity-100 transition-opacity duration-200"
              aria-label="Hugging Face"
            >
              <HFIcon />
            </a>
          )}
          {project.links.demo && (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-display font-semibold text-cyan-400 border border-cyan-400/30 bg-cyan-400/[0.08] rounded-md px-2.5 py-1 hover:bg-cyan-400/15 transition-colors duration-200"
            >
              <span className="section-label text-[10px]">HF Demo</span>
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default function Projects() {
  const headRef = useRef(null)
  const headInView = useInView(headRef, { once: true, amount: 0.4 })

  return (
    <section id="projects" className="relative py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-6">

        <motion.div
          ref={headRef}
          className="mb-12"
          initial={{ opacity: 0, y: 24 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label block mb-4">Featured Work</span>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white tracking-tight leading-tight">
              Prototyped. Built.{' '}
              <span className="text-gradient-cyan">Shipped.</span>
            </h2>
            <a
              href="https://github.com/dronefreak"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm py-2.5 px-5 w-fit"
            >
              All projects ↗
            </a>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>

      </div>
    </section>
  )
}
