import { useProgress } from '@react-three/drei'
import { useEffect, useState } from 'react'

export default function LoadingScreen() {
  const { progress, active } = useProgress()
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (!active && progress >= 100) {
      const timer = setTimeout(() => setVisible(false), 450)
      return () => clearTimeout(timer)
    }
  }, [active, progress])

  if (!visible) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg)] transition-opacity duration-500 ${
        !active && progress >= 100 ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-64 space-y-4">
        <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
          <span>Initializing Specimen</span>
          <span className="text-[var(--accent-text)]">{Math.round(progress)}%</span>
        </div>
        <div className="h-[2px] w-full bg-[var(--line)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[var(--text-dim)] uppercase text-center">
          G-04 // Containment Hangar
        </p>
      </div>
    </div>
  )
}
