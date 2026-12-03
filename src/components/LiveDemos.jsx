import { motion, useInView } from 'framer-motion'
import { useRef, useState } from 'react'
import { demos } from '../data/demos'

function DemoCard({ demo, index }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.15 })
  const [loaded, setLoaded] = useState(false)
  const [active, setActive] = useState(false) // iframe isn't created until the visitor clicks

  return (
    <motion.div
      ref={ref}
      className="glass-card overflow-hidden"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.12 }}
    >
      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse-dot flex-shrink-0" />
              <span className="section-label text-[10px]">Live Demo</span>
            </div>
            <h3 className="font-display font-bold text-xl text-white leading-tight">
              {demo.title}
            </h3>
          </div>
          <a
            href={demo.spaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-display font-semibold text-white/40 hover:text-cyan-400 transition-colors flex-shrink-0 mt-1"
          >
            Open in Hugging Face ↗
          </a>
        </div>
        <p className="font-body text-sm text-white/50 leading-relaxed mb-4">
          {demo.description}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {demo.tags.map(tag => (
            <span key={tag} className="tag-pill">{tag}</span>
          ))}
        </div>
      </div>

      {/* Embed — click-to-load. Each Space iframe pulls in a full Gradio app (several MB of JS)
          and may have to wake a sleeping Space, so nothing loads until the visitor asks for it. */}
      <div className="relative" style={{ height: '500px' }}>
        {!active ? (
          <button
            type="button"
            onClick={() => setActive(true)}
            className="group absolute inset-0 w-full flex flex-col items-center justify-center gap-4 bg-navy-800/50 border-t border-white/[0.06] hover:bg-cyan-400/[0.04] transition-colors duration-200"
            style={
              demo.previewImage
                ? { backgroundImage: `linear-gradient(rgba(8,15,26,0.6), rgba(8,15,26,0.6)), url(${demo.previewImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                : undefined
            }
            aria-label={`Launch live demo: ${demo.title}`}
          >
            <span className="w-16 h-16 rounded-full flex items-center justify-center bg-cyan-400/10 border border-cyan-400/30 text-cyan-400 group-hover:bg-cyan-400/20 group-hover:scale-105 transition-all duration-200">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.14v13.72a1 1 0 001.52.85l11.2-6.86a1 1 0 000-1.7L9.52 4.29A1 1 0 008 5.14z" />
              </svg>
            </span>
            <span className="font-display font-semibold text-sm text-white/80 group-hover:text-white">
              Launch live demo
            </span>
            <span className="font-body text-xs text-white/40 max-w-xs text-center px-6">
              Loads the Hugging Face Space here. If it's been asleep, the first load can take up to a minute.
            </span>
          </button>
        ) : (
          <>
            {!loaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy-800/50 gap-3">
                <div className="w-8 h-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
                <span className="text-white/30 text-sm font-body">Loading Space…</span>
              </div>
            )}
            <iframe
              src={demo.embedUrl}
              title={demo.title}
              width="100%"
              height="100%"
              className="border-0"
              onLoad={() => setLoaded(true)}
              allow="camera;microphone"
            />
          </>
        )}
      </div>
    </motion.div>
  )
}

export default function LiveDemos() {
  const headRef = useRef(null)
  const headInView = useInView(headRef, { once: true, amount: 0.4 })

  return (
    <section id="demos" className="relative py-16 md:py-24">
      {/* Section background accent */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(34,211,238,0.03) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-6">
        <motion.div
          ref={headRef}
          className="mb-12"
          initial={{ opacity: 0, y: 24 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label block mb-4">Interactive</span>
          <h2 className="font-display font-bold text-4xl md:text-5xl text-white tracking-tight leading-tight mb-4">
            Try it.{' '}
            <span className="text-gradient-cyan">Right here.</span>
          </h2>
          <p className="font-body text-base text-white/45 max-w-lg leading-relaxed">
            Live demos running on Hugging Face Spaces. Upload your own images (no sign-in required).
          </p>
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {demos.map((demo, i) => (
            <DemoCard key={demo.id} demo={demo} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
