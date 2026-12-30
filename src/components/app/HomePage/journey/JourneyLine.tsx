import { useEffect, useRef, useState, type RefObject } from 'react'
import { useGsapEffect } from '@/lib/gsapKit'

interface Point {
  x: number
  y: number
}

/**
 * A hand-drawn-looking path that snakes through every step node, bulging to alternate sides.
 * Each segment is a cubic curve whose control points are pushed sideways; the bulge varies a
 * little per segment so it doesn't look machine-perfect. Desktop bulges stay inside the gutter.
 */
function snakePath(points: Point[], amplitude: number) {
  if (points.length < 2) return ''
  const [first, ...rest] = points
  let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`
  rest.forEach((point, index) => {
    const previous = points[index]
    const dy = point.y - previous.y
    const side = index % 2 === 0 ? 1 : -1
    const bulge = side * amplitude * (1 + 0.18 * Math.sin(index * 1.7))
    d += ` C ${(previous.x + bulge).toFixed(1)} ${(previous.y + dy * 0.4).toFixed(1)}, ${(point.x + bulge).toFixed(1)} ${(point.y - dy * 0.4).toFixed(1)}, ${point.x.toFixed(1)} ${point.y.toFixed(1)}`
  })
  return d
}

/**
 * The journey line. It's measured from the DOM (every [data-journey-node] plus the
 * [data-journey-end] marker), so it follows the real layout at any width and in either language.
 * With GSAP it draws itself as you scroll (ScrollTrigger scrub, reversible, no pinning) and
 * marks each node as reached. Without GSAP (reduced motion, or before it loads) it's fully drawn.
 */
export function JourneyLine({ containerRef }: { containerRef: RefObject<HTMLElement | null> }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [geometry, setGeometry] = useState({ d: '', width: 0, height: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(() => {
      const box = container.getBoundingClientRect()
      const markers = container.querySelectorAll<HTMLElement>('[data-journey-node], [data-journey-end]')
      const points = Array.from(markers, (marker) => {
        const rect = marker.getBoundingClientRect()
        return { x: rect.left - box.left + rect.width / 2, y: rect.top - box.top + rect.height / 2 }
      })
      const desktop = window.matchMedia('(min-width: 768px)').matches
      setGeometry({ d: snakePath(points, desktop ? 46 : 9), width: box.width, height: box.height })
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef])

  useGsapEffect(
    svgRef,
    ({ gsap, ScrollTrigger }, svg) => {
      const container = containerRef.current
      const line = svg.querySelector('[data-line]')
      if (!container || !line || !geometry.d) return
      gsap.fromTo(
        line,
        { strokeDashoffset: 1000 },
        {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: container, start: 'top 62%', end: 'bottom 62%', scrub: 0.6 },
        },
      )
      const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-journey-node]'))
      nodes.forEach((node) => {
        node.dataset.reached = 'false'
        ScrollTrigger.create({
          trigger: node,
          start: 'center 62%',
          onEnter: () => (node.dataset.reached = 'true'),
          onLeaveBack: () => (node.dataset.reached = 'false'),
        })
      })
      return () => nodes.forEach((node) => (node.dataset.reached = 'true'))
    },
    geometry.d,
  )

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      width={geometry.width}
      height={geometry.height}
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      className="pointer-events-none absolute top-0 left-0 overflow-visible"
      fill="none"
    >
      {/* The route ahead, faint and dashed */}
      <path d={geometry.d} className="stroke-border-strong/40" strokeWidth="1.5" strokeDasharray="3 7" />
      {/* The drawn part. pathLength 1000 (not 1): GSAP rounds px values while tweening */}
      <path
        data-line
        d={geometry.d}
        pathLength={1000}
        strokeDasharray="1000"
        className="stroke-primary"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
