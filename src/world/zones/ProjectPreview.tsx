import { Float, RoundedBox, Text, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, MathUtils, SRGBColorSpace, type Group, type Mesh } from 'three'
import type { Project } from '../../content/types'
import { SCREEN_HEIGHT, SCREEN_WIDTH, type ScreenPlacement } from '../layout'
import { useWorld } from '../store'
import { CYAN, DISPLAY_FONT, GLOW, LIME, MONO_FONT, PINK } from '../theme'

function Artwork({ src }: { src: string }) {
  const texture = useTexture(src)
  texture.colorSpace = SRGBColorSpace
  return (
    <mesh position={[0, 0, .055]}>
      <planeGeometry args={[SCREEN_WIDTH - .12, SCREEN_HEIGHT - .12]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

/** Ring that replaces the surge screen's chart while the lab is open, filling with the estimated probability. */
function SurgeGauge() {
  const probability = useWorld((s) => s.surgeProbability)
  const ring = useRef<Mesh>(null)
  const color = useMemo(() => new Color(), [])
  useFrame((state, delta) => {
    if (!ring.current || probability === null) return
    const pulse = 1 + Math.sin(state.clock.elapsedTime * (2 + probability * 6)) * 0.06 * probability
    ring.current.scale.setScalar(MathUtils.damp(ring.current.scale.x, pulse, 8, Math.min(delta, 0.1)))
  })
  if (probability === null) return null
  color.set(CYAN).lerp(new Color(PINK), probability).multiplyScalar(GLOW)
  return (
    <group position={[0, 0, 0.08]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.55, 0.015, 8, 64]} />
        <meshBasicMaterial color="#334155" toneMapped={false} />
      </mesh>
      <mesh ref={ring} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.55, 0.06, 12, 96, Math.PI * 2 * probability]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <Text font={DISPLAY_FONT} fontSize={0.34} color="white" anchorX="center" anchorY="middle">
        {`${Math.round(probability * 100)}%`}
      </Text>
      <Text font={MONO_FONT} fontSize={0.09} color={LIME} anchorX="center" anchorY="top" position={[0, -0.66, 0]}>
        surge lab · live
      </Text>
    </group>
  )
}

interface PreviewProps {
  project: Project
  placement: ScreenPlacement
  reduced: boolean
}

/** The selected print follows the pointer while its case study stays readable. */
export function ProjectPreview({ project, placement, reduced }: PreviewProps) {
  const tilt = useRef<Group>(null)
  const src = project.cover ?? project.charts?.[0]?.src
  useFrame(({ pointer }, delta) => {
    if (!tilt.current || reduced) return
    const rotation = tilt.current.rotation
    rotation.y = MathUtils.damp(rotation.y, (pointer.x - .4) * .14, 6, delta)
    rotation.x = MathUtils.damp(rotation.x, -pointer.y * .12, 6, delta)
  })
  return (
    <group position={placement.position} rotation={[0, placement.rotationY, 0]}>
      <Float speed={reduced ? 0 : 1.4} rotationIntensity={.08} floatIntensity={.35}>
        <group ref={tilt}>
          <RoundedBox args={[SCREEN_WIDTH, SCREEN_HEIGHT, .09]} radius={.04} smoothness={4}>
            <meshPhysicalMaterial color="#292a2f" roughness={.28} metalness={.7} />
          </RoundedBox>
          {project.lab === 'surge' ? <SurgeGauge /> : src && <Artwork src={src} />}
        </group>
      </Float>
    </group>
  )
}
