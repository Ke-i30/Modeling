import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import GodzillaScene from './components/GodzillaScene'
import LoadingScreen from './components/LoadingScreen'
import OverlayUI from './components/OverlayUI'

export default function App() {
  const scrollProgressRef = useRef(0)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [interactiveMode, setInteractiveMode] = useState(false)
  const [cameraPreset, setCameraPreset] = useState('inspect')

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      const handleNativeScroll = () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight
        const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0
        scrollProgressRef.current = progress
        setScrollProgress(progress)
      }
      handleNativeScroll()
      window.addEventListener('scroll', handleNativeScroll, { passive: true })
      return () => window.removeEventListener('scroll', handleNativeScroll)
    }

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
    })

    let lastQuantized = -1
    lenis.on('scroll', ({ progress }) => {
      scrollProgressRef.current = progress
      // Only trigger React state update at 1% steps for HUD telemetry
      const quantized = Math.round(progress * 100)
      if (quantized !== lastQuantized) {
        lastQuantized = quantized
        setScrollProgress(progress)
      }
    })

    let rafId
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return (
    <div className="relative min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] film-grain overflow-x-clip">
      <LoadingScreen />
      <GodzillaScene
        scrollProgressRef={scrollProgressRef}
        interactiveMode={interactiveMode}
        cameraPreset={cameraPreset}
      />
      <OverlayUI
        scrollProgress={scrollProgress}
        interactiveMode={interactiveMode}
        setInteractiveMode={setInteractiveMode}
        cameraPreset={cameraPreset}
        setCameraPreset={setCameraPreset}
      />
    </div>
  )
}
