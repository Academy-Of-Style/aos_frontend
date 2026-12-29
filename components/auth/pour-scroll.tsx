'use client'

/**
 * PourScroll: scrolling fills the page with liquid, waves and all.
 *
 * A canvas that draws a rising liquid surface. Its level follows how far the page
 * has been scrolled (or `fill`, whichever is higher), eased so it pours rather than
 * jumps. Fast scrolling makes the waves slosh, then they settle.
 *
 * Use one instance per surface, each with its own tone. They share the same wave
 * maths in page coordinates, so two canvases side by side meet in one surface.
 * - tone "light": pale green body with a gold crest, for behind text and forms.
 * - tone "deep": translucent deep green with a gold crest, for over a photo.
 *
 * Reduced motion: the level still follows scroll, but the surface is flat and still.
 */

import { useEffect, useRef } from 'react'

type Tone = 'light' | 'deep'

type PourScrollProps = {
  tone: Tone
  /** 0..1, a minimum level (for example the form's completion, or 1 on success). */
  fill?: number
  /** Level when nothing is scrolled yet, 0..1. */
  rest?: number
  className?: string
}

// Shared across instances so side-by-side canvases stay in step.
const shared = { level: 0, slosh: 0, lastY: 0, lastT: 0, t0: 0, frameTs: -1, users: 0, fill: 0 }

const TONES: Record<Tone, { back: string; front: string; crest: string; sheen: string }> = {
  light: {
    back: 'rgba(230, 239, 237, 0.75)', // #e6efed
    front: 'rgba(214, 230, 226, 0.92)',
    crest: 'rgba(212, 175, 55, 0.85)', // #D4AF37
    sheen: 'rgba(255, 255, 255, 0.7)',
  },
  deep: {
    back: 'rgba(11, 106, 89, 0.28)',
    front: 'rgba(5, 77, 64, 0.48)', // #054d40
    crest: 'rgba(241, 220, 143, 0.95)',
    sheen: 'rgba(255, 255, 255, 0.35)',
  },
}

function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  return max > 4 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
}

export function PourScroll({ tone, fill = 0, rest = 0.07, className }: PourScrollProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fillRef = useRef(fill)
  fillRef.current = fill

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const colors = TONES[tone]
    if (!shared.t0) {
      shared.t0 = performance.now()
      shared.lastY = window.scrollY
      shared.lastT = shared.t0
    }

    let w = 0, h = 0, dpr = 1
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
    }

    const onScroll = () => {
      const now = performance.now()
      const dy = Math.abs(window.scrollY - shared.lastY)
      const dt = Math.max(16, now - shared.lastT)
      shared.slosh = Math.min(34, shared.slosh + (dy / dt) * 9)
      shared.lastY = window.scrollY
      shared.lastT = now
    }
    // Only the first instance listens, so sloshing isn't counted twice.
    const listens = shared.users === 0
    shared.users++

    // Surface height (px from the top of the viewport) at page x, time t.
    const surface = (pageX: number, t: number, levelY: number, amp: number, phase: number) =>
      levelY +
      amp * 0.55 * Math.sin(pageX * 0.0105 + t * 1.6 + phase) +
      amp * 0.3 * Math.sin(pageX * 0.021 - t * 2.3 + phase * 1.7) +
      amp * 0.15 * Math.sin(pageX * 0.047 + t * 3.1 + phase * 0.4)

    let raf = 0
    const frame = (ts: number) => {
      const t = still ? 0 : (performance.now() - shared.t0) / 1000
      shared.fill = Math.max(shared.fill, fillRef.current)
      if (ts !== shared.frameTs) {
        // Once per frame for all instances. Pour: ease toward the target.
        shared.frameTs = ts
        const target = Math.max(rest, scrollProgress(), Math.min(1.08, shared.fill))
        shared.level += (target - shared.level) * (still ? 1 : 0.06)
        shared.slosh *= 0.965
        shared.fill = fillRef.current
      }

      const vh = window.innerHeight
      const levelY = vh - shared.level * (vh + 40) // viewport y of the surface
      const amp = still ? 0 : 7 + shared.slosh
      const rect = canvas.getBoundingClientRect()

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const draw = (fillStyle: string, phase: number, lift: number) => {
        ctx.beginPath()
        ctx.moveTo(0, h)
        for (let x = 0; x <= w + 8; x += 8) {
          const y = surface(rect.left + x, t, levelY + lift, amp, phase) - rect.top
          ctx.lineTo(x, y)
        }
        ctx.lineTo(w, h)
        ctx.closePath()
        ctx.fillStyle = fillStyle
        ctx.fill()
      }
      draw(colors.back, 1.9, -10) // back wave, a little higher
      draw(colors.front, 0, 0) // front body

      // Gold crest along the front surface, with a soft white sheen just under it.
      ctx.beginPath()
      for (let x = 0; x <= w + 8; x += 8) {
        const y = surface(rect.left + x, t, levelY, amp, 0) - rect.top
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.lineWidth = 2
      ctx.strokeStyle = colors.crest
      ctx.stroke()
      ctx.translate(0, 5)
      ctx.lineWidth = 3
      ctx.strokeStyle = colors.sheen
      ctx.globalAlpha = 0.5
      ctx.stroke()
      ctx.globalAlpha = 1

      raf = requestAnimationFrame(frame)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    if (listens) window.addEventListener('scroll', onScroll, { passive: true })
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      if (listens) window.removeEventListener('scroll', onScroll)
      shared.users--
      if (shared.users === 0) Object.assign(shared, { t0: 0, level: 0, slosh: 0, fill: 0, frameTs: -1 }) // next visit starts fresh
    }
  }, [tone, rest])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}
