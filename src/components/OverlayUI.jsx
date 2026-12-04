import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'

const NAV_ITEMS = [
  { id: 'hero', label: '01 Overview' },
  { id: 'profile', label: '02 Morphology' },
  { id: 'dorsal', label: '03 Dorsal' },
  { id: 'incident', label: '04 Log' },
  { id: 'inspect', label: '05 Inspect' },
]

const SPECIMEN_METRICS = [
  { label: 'Height', value: '118.5 m' },
  { label: 'Tail Length', value: '333.0 m' },
  { label: 'Mass', value: '92,000 t' },
  { label: 'Core Temp', value: '3,200 °C' },
]

const EVOLUTION_FORMS = [
  { form: 'Form I', name: 'Marine', desc: 'Aquatic stage in Tokyo Bay.' },
  { form: 'Form II', name: 'Kamata-kun', desc: 'Amphibious crawler with gill slits.' },
  { form: 'Form III', name: 'Shinagawa-kun', desc: 'Bipedal shift; rapid thermal cooling.' },
  { form: 'Form IV', name: 'Kamakura-san', desc: '118.5m apex form with photon array.' },
]

const INCIDENT_LOG = [
  { time: '08:30', loc: 'Tokyo Bay Aqua-Line', event: 'Steam eruption and tunnel breach.' },
  { time: '10:15', loc: 'Kamata District', event: 'First landfall; rapid cellular adaptation.' },
  { time: '14:40', loc: 'Shinagawa', event: 'Bipedal stance; core overheat.' },
  { time: '21:10', loc: 'Tokyo Station', event: 'Dorsal and oral thermal discharge.' },
]

const SWEEP_CHARS = '第四形態・鎌倉さん'.split('')

function SweepLetter({ char, index, isLeft }) {
  return (
    <motion.span
      initial={false}
      animate={{
        x: isLeft ? 'calc(-100vw + 3.5rem)' : '0vw',
      }}
      transition={{
        type: 'spring',
        stiffness: 150,
        damping: 22,
        delay: index * 0.04,
      }}
      className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--text-muted)] will-change-transform"
    >
      {char}
    </motion.span>
  )
}

function EdgePullDrawer({ isMobile, side = 'left', label, isOpen, onToggle, children }) {
  if (!isMobile) {
    return <>{children}</>
  }

  const isRight = side === 'right'

  const handleDragEnd = (_, info) => {
    if (!isOpen) {
      if ((!isRight && info.offset.x > 32) || (isRight && info.offset.x < -32)) {
        onToggle(true)
      }
    } else {
      if ((!isRight && info.offset.x < -32) || (isRight && info.offset.x > 32)) {
        onToggle(false)
      }
    }
  }

  return (
    <div className={`relative flex flex-col ${isRight ? 'items-end' : 'items-start'}`}>
      {/* Draggable Edge Handle (No button box) */}
      <motion.div
        drag="x"
        dragConstraints={{ left: isRight ? -48 : 0, right: isRight ? 0 : 48 }}
        dragElastic={0.2}
        dragSnapToOrigin
        onDragEnd={handleDragEnd}
        onClick={() => onToggle(!isOpen)}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={`${isOpen ? 'Collapse' : 'Pull to reveal'} ${label}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggle(!isOpen)
          }
        }}
        className={`group flex items-center gap-2.5 py-2 cursor-grab active:cursor-grabbing select-none touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)] ${
          isRight ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <span className="h-[1px] w-7 bg-[var(--accent)] transition-all duration-200 group-hover:w-10" />
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)] group-hover:text-[var(--text)] transition-colors">
          {isOpen ? (isRight ? 'Push ›' : '‹ Push') : isRight ? `‹ Pull ${label}` : `Pull ${label} ›`}
        </span>
      </motion.div>

      {/* Pre-allocated Mobile Space: Title & handle never jump when text opens */}
      <div className="relative w-full h-[36dvh] mt-2 overflow-hidden">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              drag="x"
              dragConstraints={{ left: isRight ? 0 : -40, right: isRight ? 40 : 0 }}
              dragElastic={0.15}
              dragSnapToOrigin
              onDragEnd={handleDragEnd}
              initial={{ opacity: 0, x: isRight ? 18 : -18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isRight ? 14 : -14 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full max-w-[calc(100vw-2rem)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] touch-pan-y will-change-transform"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

const revealVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function OverlayUI({
  scrollProgress,
  interactiveMode,
  setInteractiveMode,
  cameraPreset,
  setCameraPreset,
}) {
  const prefersReducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 })
  const bgY = useTransform(smoothProgress, [0, 1], ['8%', '-12%'])
  const marqueeLeftX = useTransform(smoothProgress, [0, 1], ['30%', '-45%'])
  const marqueeRightX = useTransform(smoothProgress, [0, 1], ['-40%', '35%'])
  const marqueeThirdX = useTransform(smoothProgress, [0, 1], ['15%', '-35%'])
  const heroTracking = useTransform(smoothProgress, [0, 0.25], ['-0.02em', '0.12em'])
  const rulerY = useTransform(smoothProgress, [0, 1], ['24px', '-24px'])
  const needleY = useTransform(smoothProgress, [0, 1], ['0%', '100%'])
  const activeIndex = Math.min(5, Math.max(1, Math.floor(scrollProgress * 4.99) + 1))
  const hasActivePanel = activeIndex >= 2 && activeIndex <= 4
  const [hasDraggedOrbit, setHasDraggedOrbit] = useState(false)
  const [openSection, setOpenSection] = useState(null)
  const [rulerExpanded, setRulerExpanded] = useState(false)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e) => setIsMobile(e.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Auto-close mobile drawer when scrolling to another section
  useEffect(() => {
    if (isMobile) {
      setOpenSection(null)
    }
  }, [activeIndex, isMobile])

  const setSectionOpen = (id, nextState) => {
    setOpenSection(nextState ? id : null)
  }

  useEffect(() => {
    if (!interactiveMode) {
      setHasDraggedOrbit(false)
      return
    }
    const markDragged = () => setHasDraggedOrbit(true)
    window.addEventListener('pointerdown', markDragged, { once: true })
    window.addEventListener('touchstart', markDragged, { once: true })
    return () => {
      window.removeEventListener('pointerdown', markDragged)
      window.removeEventListener('touchstart', markDragged)
    }
  }, [interactiveMode])

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Subtle Screen Vignette */}
      <div aria-hidden="true" className="fixed inset-0 z-[15] pointer-events-none vignette-overlay" />

      {/* Seamless Fixed Radial Scrims (Zero horizontal/vertical box edges) */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[16] pointer-events-none transition-opacity duration-500 ${
          activeIndex === 2 || activeIndex === 4 || activeIndex === 5 ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 58% 80% at 12% 52%, rgba(5,5,7,0.82) 0%, rgba(5,5,7,0.48) 48%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[16] pointer-events-none transition-opacity duration-500 ${
          activeIndex === 3 ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 58% 80% at 88% 52%, rgba(5,5,7,0.82) 0%, rgba(5,5,7,0.48) 48%, transparent 100%), radial-gradient(ellipse 40% 55% at 96% 42%, rgba(167,139,250,0.12) 0%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[16] pointer-events-none transition-opacity duration-500 ${
          activeIndex === 5 ? 'opacity-100' : 'opacity-100 md:opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 95% 50% at 50% 100%, rgba(5,5,7,0.9) 0%, rgba(5,5,7,0.5) 55%, transparent 100%)',
        }}
      />

      {/* Compact Single-Row Editorial Header (Gradient fade, never blocks model head) */}
      <header
        className="fixed top-0 left-0 right-0 z-30 pointer-events-auto"
        style={{
          background: 'linear-gradient(to bottom, rgba(5,5,7,0.82) 0%, rgba(5,5,7,0.35) 65%, transparent 100%)',
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 md:px-12 md:py-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[var(--text)] uppercase">
              シン・ゴジラ
            </span>
            <span className="hidden sm:inline text-[var(--line)]">/</span>
            <span className="hidden sm:inline font-mono-tech text-[11px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
              Specimen G-04
            </span>
          </div>

          <nav aria-label="Section navigation" className="hidden lg:flex items-center gap-6">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeIndex === idx + 1
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`font-mono-tech text-[11px] uppercase tracking-[0.12em] pb-1 border-b transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)] ${
                    isActive
                      ? 'border-[var(--accent-text)] text-[var(--accent-text)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <span className="lg:hidden font-mono-tech text-[11px] tabular-nums tracking-[0.12em] text-[var(--text-muted)]">
              0{activeIndex}/05
            </span>
            <button
              onClick={() => setInteractiveMode(!interactiveMode)}
              aria-label={interactiveMode ? 'Exit 360 degree orbit mode' : 'Enter 360 degree orbit mode'}
              aria-pressed={interactiveMode}
              className={`font-mono-tech text-[11px] uppercase tracking-[0.14em] px-3 py-1 min-h-[36px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                interactiveMode
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)] hover:bg-[#a60d26]'
                  : 'border-[var(--line)] text-[var(--text-muted)] hover:border-[var(--text)] hover:text-[var(--text)]'
              }`}
            >
              {interactiveMode ? 'Exit 360°' : '360° Orbit'}
            </button>
          </div>
        </div>
      </header>

      {/* Kinetic Typography Motion Graphics (z-0, dimmed further under active panels) */}
      <motion.div
        className={`fixed inset-0 z-0 flex flex-col justify-center gap-4 overflow-hidden pointer-events-none select-none -rotate-3 scale-110 transition-opacity duration-500 ${
          hasActivePanel ? 'opacity-45' : 'opacity-100'
        }`}
        style={{ y: prefersReducedMotion ? 0 : bgY }}
      >
        <motion.span
          style={{ x: prefersReducedMotion ? 0 : marqueeLeftX }}
          className="font-display text-[13vw] font-extrabold uppercase tracking-tighter text-[#ecebee]/[0.15] whitespace-nowrap leading-none"
        >
          シン・ゴジラ — SPECIMEN G-04 — TOKYO BAY —
        </motion.span>
        <motion.span
          style={{
            x: prefersReducedMotion ? 0 : marqueeRightX,
            WebkitTextStroke: '1px rgba(200, 16, 46, 0.25)',
            color: 'transparent',
          }}
          className="font-display text-[11vw] font-extrabold uppercase tracking-tighter whitespace-nowrap leading-none"
        >
          KAMAKURA-SAN — FOURTH FORM — ATOMIC ARRAY —
        </motion.span>
        <motion.span
          style={{ x: prefersReducedMotion ? 0 : marqueeThirdX }}
          className="font-mono-tech text-[2.2vw] uppercase tracking-[0.45em] text-[#ecebee]/[0.16] whitespace-nowrap leading-none"
        >
          BIO-NUCLEAR ORGANISM // 118.5M // 92,000T // 3,200°C //
        </motion.span>
      </motion.div>

      {/* Interactive Fluid Elevation Ruler (Smooth GPU-composited reveal on hover/click) */}
      <div
        onMouseEnter={() => setRulerExpanded(true)}
        onMouseLeave={() => setRulerExpanded(false)}
        onClick={() => setRulerExpanded((prev) => !prev)}
        role="button"
        tabIndex={0}
        aria-expanded={rulerExpanded}
        aria-label="Specimen elevation telemetry"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setRulerExpanded((prev) => !prev)
          }
        }}
        className={`fixed right-4 top-28 z-30 hidden lg:flex items-center gap-3 px-2 py-1.5 cursor-pointer select-none transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
          interactiveMode ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
        }`}
      >
        <AnimatePresence>
          {rulerExpanded && (
            <motion.div
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
              }}
              className="whitespace-nowrap pr-3 text-right pointer-events-none"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 5, letterSpacing: '0.32em' },
                  visible: {
                    opacity: 1,
                    y: 0,
                    letterSpacing: '0.14em',
                    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
                className="font-mono-tech text-[10px] uppercase text-[var(--accent-text)]"
              >
                {NAV_ITEMS[activeIndex - 1]?.label}
              </motion.div>

              <motion.div
                variants={{
                  hidden: { scaleX: 0 },
                  visible: {
                    scaleX: 1,
                    transition: { duration: 0.25, ease: 'easeOut' },
                  },
                }}
                className="my-1.5 ml-auto h-[1px] w-full origin-right bg-[var(--accent)]/70"
              />

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: -5 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
                className="font-mono-tech text-[11px] tabular-nums text-[var(--text)]"
              >
                {(scrollProgress * 118.5).toFixed(1)} M / 118.5 M
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative h-28 w-4 overflow-hidden">
          <motion.div
            style={{ y: prefersReducedMotion ? 0 : rulerY }}
            className="flex flex-col items-end gap-1.5"
          >
            {Array.from({ length: 16 }).map((_, i) => (
              <span
                key={i}
                className={`h-[1px] bg-[var(--line)] ${i % 4 === 0 ? 'w-3' : 'w-1.5'}`}
              />
            ))}
          </motion.div>
          <motion.span
            style={{ top: prefersReducedMotion ? '0%' : needleY }}
            className="absolute right-0 h-[1px] w-4 bg-[var(--accent)]"
          />
        </div>
      </div>

      {/* Vertical Japanese Editorial Stamp (hidden in Orbit mode) */}
      <div
        className={`fixed right-4 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col items-center gap-1.5 pointer-events-none select-none transition-opacity duration-300 ${
          interactiveMode ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {SWEEP_CHARS.map((char, idx) => (
          <SweepLetter key={idx} char={char} index={idx} isLeft={scrollProgress > 0.12} />
        ))}
        <span className="mt-2 h-12 w-[1px] bg-[var(--accent)]/60" />
      </div>

      {/* Orbit Mode Interaction Hint ("Drag to rotate", disappears after first drag) */}
      {interactiveMode && !hasDraggedOrbit && (
        <div
          aria-live="polite"
          className="fixed bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 border border-[var(--line)] bg-[var(--bg)]/85 px-4 py-2 backdrop-blur-sm pointer-events-none select-none transition-opacity duration-300"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4 text-[var(--accent-text)]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
            <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
            <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
            <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
          </svg>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text)]">
            Drag to rotate
          </span>
        </div>
      )}

      {/* Live Camera & Perspective Telemetry HUD with Seamless Multi-Stop Gradient */}
      <div
        className="fixed bottom-0 left-0 right-0 z-30 hidden md:flex items-center gap-5 px-6 pb-5 pt-16 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)] pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(5,5,7,0.92) 0%, rgba(5,5,7,0.65) 40%, rgba(5,5,7,0.2) 75%, transparent 100%)',
        }}
      >
        <span>FOV 38°</span>
        <span className="tabular-nums">DEPTH {(scrollProgress * 100).toFixed(0)}%</span>
        <span className="text-[var(--accent-text)]">
          {interactiveMode ? 'MODE // ORBIT' : 'MODE // CHOREOGRAPHY'}
        </span>
      </div>

      {/* Scrollable Editorial Sections with 3D Perspective */}
      <main
        style={{ perspective: '1200px' }}
        className={`relative z-20 transition-opacity duration-300 ${
          interactiveMode ? 'pointer-events-none opacity-0' : 'pointer-events-none opacity-100'
        }`}
      >
        {/* 01 // HERO */}
        <section
          id="hero"
          className="relative flex min-h-[100dvh] flex-col justify-end px-4 pb-16 pt-28 sm:px-6 md:px-12 md:pb-24"
        >
          {/* Mobile Hero: Sideways Vertical Title + Edge Pull Drawer */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex md:hidden flex-col items-start max-w-sm pointer-events-auto"
          >
            <motion.h1
              style={{
                writingMode: 'vertical-rl',
                letterSpacing: heroTracking,
              }}
              className="rotate-180 font-display text-[2.4rem] font-extrabold uppercase text-[var(--text)] leading-[0.9] select-none"
            >
              Shin Godzilla
            </motion.h1>

            <div className="mt-5 w-full">
              <EdgePullDrawer
                isMobile={true}
                side="left"
                label="Brief"
                isOpen={openSection === 'hero'}
                onToggle={(val) => setSectionOpen('hero', val)}
              >
                <div className="mt-2 space-y-3">
                  <span className="block font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-text)]">
                    Tokyo Bay // 35.6762° N, 139.6503° E
                  </span>
                  <p className="max-w-xs text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--text-muted)]">
                    Fourth-form bio-nuclear organism. Scroll to inspect anatomy and dorsal vents.
                  </p>
                </div>
              </EdgePullDrawer>
            </div>
          </motion.div>

          {/* Desktop Hero: Original Layout */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:block max-w-lg pointer-events-auto"
          >
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[var(--accent)]" />
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Tokyo Bay // 35.6762° N, 139.6503° E
              </span>
            </div>

            <motion.h1
              style={{ letterSpacing: heroTracking, fontSize: 'var(--text-hero-title)' }}
              className="font-display font-extrabold uppercase text-[var(--text)] leading-[0.9]"
            >
              Shin <br />
              Godzilla
            </motion.h1>

            <p className="mt-5 max-w-sm text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--text-muted)]">
              Fourth-form bio-nuclear organism. Scroll to inspect anatomy and dorsal vents.
            </p>

            <button
              onClick={() => scrollToSection('profile')}
              aria-label="Explore specimen archive"
              className="mt-8 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text)] border-b border-[var(--accent)] pb-1 transition-colors hover:text-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
            >
              Explore Archive ↓
            </button>
          </motion.div>
        </section>

        {/* 02 // MORPHOLOGY & EVOLUTION */}
        <section
          id="profile"
          className="relative flex min-h-[100dvh] items-end md:items-center px-5 pb-14 pt-32 sm:px-6 md:py-24 md:px-12"
        >
          <motion.div
            variants={revealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="relative z-10 w-full max-w-md pointer-events-auto"
          >
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-text)]">
              02 / Morphology
            </span>
            <h2
              style={{ fontSize: 'var(--text-section-title)' }}
              className="mt-2 font-display font-bold uppercase tracking-tight text-[var(--text)]"
            >
              Kamakura-San
            </h2>

            <div className="mt-3">
              <EdgePullDrawer
                isMobile={isMobile}
                side="left"
                label="Dossier"
                isOpen={openSection === 'profile'}
                onToggle={(val) => setSectionOpen('profile', val)}
              >
                <div className="mt-2">
                  <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--text-muted)]">
                    Upright, keloid-scarred, powered by an internal fission core.
                  </p>

                  <div className="mt-5 border-t border-[var(--line)]">
                    {SPECIMEN_METRICS.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between border-b border-[var(--line)] py-2"
                      >
                        <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                          {item.label}
                        </span>
                        <span className="font-mono-tech text-sm tabular-nums text-right text-[var(--text)]">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 md:gap-4">
                    {EVOLUTION_FORMS.map((ev) => (
                      <div key={ev.form} className="border-l border-[var(--line)] pl-3">
                        <div className="font-mono-tech text-[11px] tracking-[0.12em] text-[var(--accent-text)] uppercase">
                          {ev.form} — {ev.name}
                        </div>
                        <p className="mt-1 text-[var(--text-body)] text-[var(--text-muted)] leading-[var(--leading-body)]">
                          {ev.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </EdgePullDrawer>
            </div>
          </motion.div>
        </section>

        {/* 03 // DORSAL */}
        <section
          id="dorsal"
          className="relative flex min-h-[100dvh] items-end md:items-center justify-end px-5 pb-14 pt-32 sm:px-6 md:py-24 md:px-12"
        >
          <motion.div
            variants={revealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="relative z-10 w-full max-w-sm text-right md:text-left pointer-events-auto"
          >
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-text)]">
              03 / Thermal
            </span>
            <h2
              style={{ fontSize: 'var(--text-section-title)' }}
              className="mt-2 font-display font-bold uppercase tracking-tight text-[var(--text)]"
            >
              Dorsal Array
            </h2>

            <div className="mt-3">
              <EdgePullDrawer
                isMobile={isMobile}
                side="right"
                label="Telemetry"
                isOpen={openSection === 'dorsal'}
                onToggle={(val) => setSectionOpen('dorsal', val)}
              >
                <div className="mt-2 text-left">
                  <p className="text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--text-muted)]">
                    From that fission core, light gathers along the right dorsal ridge before thermal breath.
                  </p>

                  <div className="mt-5 space-y-3 border-t border-[var(--line)] pt-4">
                    <div className="flex justify-between font-mono-tech text-xs">
                      <span className="text-[var(--text-muted)]">EMISSION SPECTRUM</span>
                      <span className="tabular-nums text-right text-[var(--text)]">405 nm Violet</span>
                    </div>
                    <div className="flex justify-between font-mono-tech text-xs">
                      <span className="text-[var(--text-muted)]">DISCHARGE VENTS</span>
                      <span className="text-right text-[var(--text)]">Dorsal + Tail Tip</span>
                    </div>
                    <div className="flex justify-between font-mono-tech text-xs">
                      <span className="text-[var(--text-muted)]">COOLDOWN STATE</span>
                      <span className="tabular-nums text-right text-[var(--accent-text)]">15 Days Dormant</span>
                    </div>
                  </div>
                </div>
              </EdgePullDrawer>
            </div>
          </motion.div>
        </section>

        {/* 04 // INCIDENT LOG */}
        <section
          id="incident"
          className="relative flex min-h-[100dvh] items-end md:items-center px-5 pt-32 pb-16 sm:px-6 md:py-24 md:px-12"
        >
          <motion.div
            variants={revealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="relative z-10 w-full max-w-md pb-16 pointer-events-auto"
          >
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-text)]">
              04 / Incident Log
            </span>
            <h2
              style={{ fontSize: 'var(--text-section-title)' }}
              className="mt-2 font-display font-bold uppercase tracking-tight text-[var(--text)]"
            >
              Tokyo Landfall
            </h2>

            <div className="mt-3">
              <EdgePullDrawer
                isMobile={isMobile}
                side="left"
                label="Timeline"
                isOpen={openSection === 'incident'}
                onToggle={(val) => setSectionOpen('incident', val)}
              >
                <div className="mt-3 border-t border-[var(--line)]">
                  {INCIDENT_LOG.map((entry) => (
                    <div
                      key={entry.time}
                      className="border-b border-[var(--line)] py-3"
                    >
                      <div className="flex items-center justify-between font-mono-tech text-[12px] uppercase tracking-[0.12em]">
                        <span className="tabular-nums text-[var(--accent-text)]">{entry.time} JST</span>
                        <span className="text-[var(--text-muted)]">{entry.loc}</span>
                      </div>
                      <p className="mt-1 text-[var(--text-body)] leading-[var(--leading-body)] text-[var(--text-muted)]">
                        {entry.event}
                      </p>
                    </div>
                  ))}
                </div>
              </EdgePullDrawer>
            </div>
          </motion.div>
        </section>

        {/* 05 // INSPECT & OMEN */}
        <section
          id="inspect"
          className="relative flex min-h-[100dvh] flex-col justify-between gap-8 px-5 pb-14 pt-32 sm:px-6 md:pb-20 md:pt-28 md:px-12"
        >
          {/* Chilling Narrative Connecting All Previous Sections */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.35 }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.14 } },
            }}
            className="relative z-10 my-auto max-w-sm text-left pointer-events-auto"
          >
            <motion.span
              variants={{
                hidden: { opacity: 0, letterSpacing: '0.35em' },
                visible: {
                  opacity: 1,
                  letterSpacing: '0.14em',
                  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="block font-mono-tech text-[11px] uppercase text-[var(--accent-text)]"
            >
              05 / Culmination — 破壊神
            </motion.span>

            <div className="mt-3 overflow-hidden">
              <motion.h2
                variants={{
                  hidden: { y: '100%', opacity: 0, filter: 'blur(10px)' },
                  visible: {
                    y: '0%',
                    opacity: 1,
                    filter: 'blur(0px)',
                    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
                className="font-omen text-[var(--text)]"
              >
                And So, <br />
                <span className="text-[var(--accent-text)]">Ash Remains</span>
              </motion.h2>
            </div>

            <motion.div
              variants={{
                hidden: { scaleX: 0 },
                visible: {
                  scaleX: 1,
                  transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="mt-4 h-[1px] w-24 origin-left bg-[var(--accent)]"
            />

            <div className="mt-4">
              <EdgePullDrawer
                isMobile={isMobile}
                side="left"
                label="Omen"
                isOpen={openSection === 'inspect'}
                onToggle={(val) => setSectionOpen('inspect', val)}
              >
                <p className="mt-2 font-terror-body">
                  From Tokyo Bay through four evolutions, the fission core awakens and turns the city to ash.
                </p>
              </EdgePullDrawer>
            </div>
          </motion.div>

          {/* Minimalist Branching Footer */}
          <motion.footer
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.25 }}
            className="relative z-10 mx-auto w-full max-w-xl px-4 pb-6 text-center pointer-events-auto"
          >
            <div className="mx-auto w-full max-w-md h-10">
              <svg viewBox="0 0 400 40" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <motion.path
                  d="M200 0 L200 14"
                  stroke="var(--accent)"
                  strokeWidth="1"
                  fill="none"
                  variants={{
                    hidden: { pathLength: 0, opacity: 0 },
                    visible: { pathLength: 1, opacity: 0.85, transition: { duration: 0.4, ease: 'easeOut' } },
                  }}
                />
                <motion.path
                  d="M200 14 C200 28, 60 16, 60 38"
                  stroke="var(--line)"
                  strokeWidth="1"
                  fill="none"
                  variants={{
                    hidden: { pathLength: 0, opacity: 0 },
                    visible: { pathLength: 1, opacity: 1, transition: { duration: 0.55, delay: 0.25 } },
                  }}
                />
                <motion.path
                  d="M200 14 L200 38"
                  stroke="var(--accent)"
                  strokeWidth="1"
                  fill="none"
                  variants={{
                    hidden: { pathLength: 0, opacity: 0 },
                    visible: { pathLength: 1, opacity: 0.9, transition: { duration: 0.45, delay: 0.25 } },
                  }}
                />
                <motion.path
                  d="M200 14 C200 28, 340 16, 340 38"
                  stroke="var(--line)"
                  strokeWidth="1"
                  fill="none"
                  variants={{
                    hidden: { pathLength: 0, opacity: 0 },
                    visible: { pathLength: 1, opacity: 1, transition: { duration: 0.55, delay: 0.25 } },
                  }}
                />
              </svg>
            </div>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 8 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.45, delay: 0.45 } },
              }}
              className="mt-2 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-tech text-[11px] uppercase tracking-[0.14em]"
            >
              <button
                onClick={() => scrollToSection('hero')}
                className="text-[var(--text-muted)] hover:text-[var(--accent-text)] transition-colors min-h-[36px] px-2"
              >
                Top ↑
              </button>

              <div className="flex items-center gap-4">
                {[
                  { id: 'hero', label: 'Hero' },
                  { id: 'profile', label: 'Profile' },
                  { id: 'dorsal', label: 'Dorsal' },
                  { id: 'inspect', label: 'Full' },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      setInteractiveMode(true)
                      setCameraPreset(preset.id)
                    }}
                    className={`min-h-[36px] px-1.5 border-b transition-colors duration-200 ${
                      interactiveMode && cameraPreset === preset.id
                        ? 'border-[var(--accent)] text-[var(--text)]'
                        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <span className="text-[var(--text-dim)]">G-04 // 2016</span>
            </motion.div>
          </motion.footer>
        </section>
      </main>
    </MotionConfig>
  )
}
