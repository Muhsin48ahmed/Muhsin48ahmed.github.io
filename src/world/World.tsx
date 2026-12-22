import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, lazy, useEffect, useMemo, type RefObject } from 'react'
import { StaticBackdrop } from '../components/StaticBackdrop'
import type { Portfolio } from '../content/types'
import { useEventually } from '../hooks/useEventually'
import { CameraRig } from './CameraRig'
import { zoneStops } from './helpers'
import { initialTier, readDeviceHints, useQuality } from './quality'
import { LightOrbs } from './zones/LightOrbs'
import { cameraKeyframes, projectFocusPose, screenPlacements } from './layout'
import { useWorld } from './store'
import { CYAN, INK, PINK, VIOLET } from './theme'
import { DataCity } from './zones/DataCity'
import { ProjectPreview } from './zones/ProjectPreview'

// Physics (Rapier WASM) is the heaviest dependency and only the About zone needs it.
const SkillOrbs = lazy(() => import('./zones/SkillOrbs').then((m) => ({ default: m.SkillOrbs })))

/** Load the physics engine this long after the page is shown, unless the visitor reaches About first. */
const PHYSICS_IDLE_MS = 2500

const FOG_NEAR = 14
const FOG_FAR = 44

interface WorldProps {
  progress: RefObject<number>
  portfolio: Portfolio
  isReducedMotion: boolean
}

/** Applies the quality tier's pixel ratio and steps the tier up or down from the measured frame rate. */
function QualityController() {
  const setDpr = useThree((s) => s.setDpr)
  const maxDpr = useQuality((s) => s.settings.maxDpr)
  const decline = useQuality((s) => s.decline)
  const incline = useQuality((s) => s.incline)
  useEffect(() => setDpr(Math.min(window.devicePixelRatio || 1, maxDpr)), [setDpr, maxDpr])
  return <PerformanceMonitor onDecline={decline} onIncline={incline} onFallback={decline} flipflops={3} />
}

/** Fires once everything inside the Suspense boundary (models, fonts, physics) is ready. */
function SignalLoaded() {
  const markLoaded = useWorld((s) => s.markLoaded)
  useEffect(markLoaded, [markLoaded])
  return null
}

export default function World({ progress, portfolio, isReducedMotion }: WorldProps) {
  const startQuality = useQuality((s) => s.start)
  const hasPhysics = useQuality((s) => s.settings.physics)
  useEffect(() => startQuality(initialTier(readDeviceHints())), [startQuality])
  const { journey, projects, skillGroups } = portfolio
  const stops = useMemo(() => zoneStops(journey.length), [journey.length])
  const focused = useWorld((s) => s.focusedProject)
  const isLoaded = useWorld((s) => s.isLoaded)
  const isNearAbout = useWorld((s) => s.activeStop >= stops.about)
  const canLoadPhysics = useEventually(isNearAbout, isLoaded ? PHYSICS_IDLE_MS : undefined)
  const keyframes = useMemo(() => cameraKeyframes(journey.length), [journey.length])
  const placements = useMemo(() => screenPlacements(projects.length), [projects.length])
  const focusPoses = useMemo(() => placements.map(projectFocusPose), [placements])

  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10">
      <Canvas
        camera={{ fov: 45, near: 0.1, far: 120, position: keyframes[0]!.eye as [number, number, number] }}
        dpr={1}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        // Text sits above the canvas, so listen on the body to keep pointer interaction working.
        eventSource={document.body}
        eventPrefix="client"
        fallback={<StaticBackdrop />}
      >
        <color attach="background" args={[INK]} />
        <fog attach="fog" args={[INK, FOG_NEAR, FOG_FAR]} />
        <ambientLight intensity={1.2} />
        <directionalLight position={[6, 10, 8]} intensity={1.4} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 5, 5]} scale={[10, 3, 1]} color={VIOLET} />
          <Lightformer form="rect" intensity={2} position={[-6, 0, 3]} scale={[3, 8, 1]} color={CYAN} />
          <Lightformer form="ring" intensity={2} position={[5, -2, 4]} scale={4} color={PINK} />
        </Environment>

        <QualityController />
        <CameraRig progress={progress} keyframes={keyframes} focusPoses={focusPoses} isReducedMotion={isReducedMotion} />

        <SignalLoaded />
        {/* Floating orbs stand in until the physics engine loads; both start from the same layout. */}
        <Suspense fallback={<LightOrbs stop={stops.about} skillGroups={skillGroups} />}>
          {hasPhysics && canLoadPhysics ? (
            <SkillOrbs stop={stops.about} skillGroups={skillGroups} />
          ) : (
            <LightOrbs stop={stops.about} skillGroups={skillGroups} />
          )}
        </Suspense>
        <Suspense fallback={null}>
          <DataCity stops={stops.journey} journey={journey} />
        </Suspense>
        <Suspense fallback={null}>
          {focused !== null && (
            <ProjectPreview project={projects[focused]!} placement={placements[focused]!} reduced={isReducedMotion} />
          )}
        </Suspense>
      </Canvas>
    </div>
  )
}
