import { Canvas, type CanvasProps } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

let webglCache: boolean | null = null
export const hasWebGL = () => {
  if (webglCache !== null) return webglCache
  try {
    const c = document.createElement('canvas')
    webglCache = !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl')
  } catch {
    webglCache = false
  }
  return webglCache
}

export const isLowPower = () =>
  typeof navigator !== 'undefined' && ((navigator.hardwareConcurrency ?? 8) <= 4 || window.matchMedia('(max-width: 768px)').matches)

export function ShimmerLoader({ label = 'Polishing the scene' }: { label?: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
      <div className="shimmer h-28 w-20 rounded-2xl opacity-80" />
      <p className="eyebrow text-stone/70">{label}…</p>
    </div>
  )
}

/**
 * Mounts the WebGL canvas only once it nears the viewport and pauses the render loop while off-screen.
 * Falls back to static content on devices without WebGL.
 */
export function LazyCanvas({ children, fallback, className, loaderLabel, ...props }: { children: ReactNode; fallback: ReactNode; className?: string; loaderLabel?: string } & Omit<CanvasProps, 'children'>) {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const supported = typeof window !== 'undefined' && hasWebGL()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.isIntersecting) setMounted(true)
      },
      { rootMargin: '250px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={cn(className ?? 'relative h-full w-full')}>
      {!supported ? (
        fallback
      ) : (
        <>
          {!ready && <ShimmerLoader label={loaderLabel} />}
          {mounted && (
            <Canvas
              frameloop={visible ? 'always' : 'never'}
              dpr={[1, isLowPower() ? 1.5 : 2]}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              onCreated={() => setTimeout(() => setReady(true), 120)}
              style={{ opacity: ready ? 1 : 0, transition: 'opacity 1.2s cubic-bezier(.22,1,.36,1)' }}
              {...props}
            >
              <Suspense fallback={null}>{children}</Suspense>
            </Canvas>
          )}
        </>
      )}
    </div>
  )
}
