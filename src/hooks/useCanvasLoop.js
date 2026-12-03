import { useEffect, useRef } from 'react'

// Shared render loop for the canvas visualisations (hero LiDAR cloud, Toolkit constellation).
// Handles DPR scaling, resizing, pausing while off-screen, and prefers-reduced-motion
// (t is frozen at 0, so the scene renders as a still).
//
// Usage:
//   const { boxRef, canvasRef } = useCanvasLoop((ctx, W, H, t) => { ... })
//   <div ref={boxRef}><canvas ref={canvasRef} className="absolute inset-0 w-full h-full" /></div>
export function useCanvasLoop(draw) {
  const boxRef = useRef(null)
  const canvasRef = useRef(null)
  const drawRef = useRef(draw)
  drawRef.current = draw // always call the latest draw without restarting the loop

  useEffect(() => {
    const box = boxRef.current
    const cv = canvasRef.current
    if (!box || !cv) return
    const ctx = cv.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0
    let H = 0
    let visible = false // the observer below fires once on observe() and starts the loop if on screen
    let raf = null

    const size = () => {
      const r = box.getBoundingClientRect()
      if (!r.width) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width
      H = r.height
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const ro = new ResizeObserver(size)
    ro.observe(box)
    size()

    const frame = t => {
      if (W > 0) {
        ctx.clearRect(0, 0, W, H)
        drawRef.current(ctx, W, H, reduce ? 0 : t)
      }
      raf = visible ? requestAnimationFrame(frame) : null
    }

    // Stop scheduling frames entirely while off-screen (not just skip drawing), and restart
    // the loop when the canvas scrolls back into view.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && raf === null) raf = requestAnimationFrame(frame)
    })
    io.observe(box)

    return () => {
      if (raf !== null) cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return { boxRef, canvasRef }
}
