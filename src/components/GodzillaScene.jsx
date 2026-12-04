import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from '@react-three/drei'
import * as THREE from 'three'

const CAMERA_PRESETS = {
  hero: { pos: [0.4, 0.35, 3.6], target: [0.1, 0.15, 0] },
  profile: { pos: [2.8, 0.45, 2.9], target: [-0.4, 0.1, 0] },
  dorsal: { pos: [-2.6, 0.9, -2.2], target: [0, 0.25, 0] },
  inspect: { pos: [0, 0.5, 4.2], target: [0, 0, 0] },
}

function GodzillaModel({ scrollProgressRef, interactiveMode }) {
  const { scene } = useGLTF('/shin_godzilla__profile.glb')
  const groupRef = useRef()

  const { normalizedScene, scaleFactor, centerOffset } = useMemo(() => {
    const clone = scene.clone()
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
        if (child.geometry && !child.geometry.attributes.normal) {
          child.geometry.computeVertexNormals()
        }
        if (child.material) {
          const mat = child.material.clone()
          mat.flatShading = false
          mat.roughness = Math.max(mat.roughness ?? 0.5, 0.78)
          mat.metalness = Math.min(mat.metalness ?? 0.2, 0.12)
          mat.envMapIntensity = 0.65
          mat.needsUpdate = true
          child.material = mat
        }
      }
    })

    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const targetSize = 2.8
    const factor = targetSize / maxDim
    const floorY = -1.4

    return {
      normalizedScene: clone,
      scaleFactor: factor,
      centerOffset: [
        -center.x * factor,
        floorY - box.min.y * factor,
        -center.z * factor,
      ],
    }
  }, [scene])

  const smoothSp = useRef(0)

  useFrame((state, rawDelta) => {
    if (!groupRef.current) return

    const delta = Math.min(rawDelta, 0.05)
    const damp = 1 - Math.exp(-6 * delta)
    if (interactiveMode) {
      // Smoothly center the model when entering 360° Orbit mode
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, 0, damp)
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0, damp)
      return
    }

    smoothSp.current = THREE.MathUtils.lerp(smoothSp.current, scrollProgressRef.current, damp)
    const sp = smoothSp.current

    // Smooth continuous scroll-driven rotation & subtle horizontal framing
    const targetRotY = sp * Math.PI * 1.15 - 0.35
    const targetPosX = Math.sin(sp * Math.PI * 2) * 0.55

    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, damp)
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0, damp)
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetPosX, damp)
  })

  return (
    <group ref={groupRef}>
      <group position={centerOffset} scale={scaleFactor}>
        <primitive object={normalizedScene} />
      </group>
    </group>
  )
}

function CameraRig({ scrollProgressRef, interactiveMode, cameraPreset }) {
  const { camera } = useThree()
  const controlsRef = useRef()
  const targetVec = useMemo(() => new THREE.Vector3(), [])
  const posVec = useMemo(() => new THREE.Vector3(), [])
  const isTransitioning = useRef(false)
  const presetPos = useMemo(() => new THREE.Vector3(), [])
  const presetTarget = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    if (interactiveMode && cameraPreset && CAMERA_PRESETS[cameraPreset]) {
      const preset = CAMERA_PRESETS[cameraPreset]
      presetPos.set(...preset.pos)
      presetTarget.set(...preset.target)
      isTransitioning.current = true
    } else {
      isTransitioning.current = false
    }
  }, [interactiveMode, cameraPreset, presetPos, presetTarget])

  const smoothSp = useRef(0)
  const currentLookAt = useMemo(() => new THREE.Vector3(0.1, 0.15, 0), [])

  const posCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.35, 3.8),
        new THREE.Vector3(2.2, 0.45, 3.2),
        new THREE.Vector3(-1.8, 0.75, 2.7),
        new THREE.Vector3(0, 0.4, 4.0),
      ]),
    []
  )

  const targetCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.15, 0),
        new THREE.Vector3(-0.35, 0.12, 0),
        new THREE.Vector3(0.1, 0.2, 0),
        new THREE.Vector3(0, 0.1, 0),
      ]),
    []
  )

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const damp = 1 - Math.exp(-5.5 * delta)

    if (interactiveMode) {
      if (isTransitioning.current && controlsRef.current) {
        camera.position.lerp(presetPos, damp)
        controlsRef.current.target.lerp(presetTarget, damp)
        controlsRef.current.update()
        if (camera.position.distanceTo(presetPos) < 0.03) {
          isTransitioning.current = false
        }
      }
      return
    }

    smoothSp.current = THREE.MathUtils.lerp(smoothSp.current, scrollProgressRef.current, damp)
    const sp = THREE.MathUtils.clamp(smoothSp.current, 0, 1)

    posCurve.getPointAt(sp, posVec)
    targetCurve.getPointAt(sp, targetVec)

    camera.position.lerp(posVec, damp)
    currentLookAt.lerp(targetVec, damp)
    camera.lookAt(currentLookAt)
  })

  if (!interactiveMode) return null

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      autoRotate
      autoRotateSpeed={0.65}
      minDistance={1.8}
      maxDistance={7}
      maxPolarAngle={Math.PI / 1.7}
      onStart={() => {
        isTransitioning.current = false
      }}
    />
  )
}

function GroundShadow() {
  return (
    <ContactShadows
      position={[0, -1.4, 0]}
      frames={1}
      opacity={0.65}
      scale={9}
      blur={2.8}
      far={4}
      color="#000000"
    />
  )
}

function DynamicLights({ scrollProgressRef }) {
  const ambientRef = useRef()
  const leftFillRef = useRef()
  const rightKeyRef = useRef()
  const dorsalSpotRef = useRef()

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const damp = 1 - Math.exp(-5 * delta)
    const sp = scrollProgressRef.current
    const dorsalFactor = Math.max(0, 1 - Math.abs(sp - 0.5) / 0.2)

    // Dim ambient & left fill during Dorsal so left side falls into shadow while right side catches the light
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        1.45 - dorsalFactor * 0.75,
        damp
      )
    }
    if (leftFillRef.current) {
      leftFillRef.current.intensity = THREE.MathUtils.lerp(
        leftFillRef.current.intensity,
        1.4 - dorsalFactor * 1.25,
        damp
      )
    }
    if (rightKeyRef.current) {
      rightKeyRef.current.intensity = THREE.MathUtils.lerp(
        rightKeyRef.current.intensity,
        2.6 + dorsalFactor * 2.4,
        damp
      )
    }
    if (dorsalSpotRef.current) {
      dorsalSpotRef.current.intensity = THREE.MathUtils.lerp(
        dorsalSpotRef.current.intensity,
        1.5 + dorsalFactor * 9.5,
        damp
      )
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} intensity={1.45} />
      <hemisphereLight args={['#ecebee', '#1a1822', 1.2]} />
      <directionalLight
        ref={rightKeyRef}
        position={[4.5, 5.5, 5]}
        intensity={2.6}
        color="#ecebee"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      <directionalLight ref={leftFillRef} position={[-5, 3, 5]} intensity={1.4} color="#d4d4dc" />
      <spotLight
        ref={dorsalSpotRef}
        position={[5.5, 2.8, 1.5]}
        angle={0.65}
        penumbra={0.9}
        intensity={1.5}
        color="#a78bfa"
      />
      <spotLight
        position={[-4, 3, -4]}
        angle={0.75}
        penumbra={1}
        intensity={4.5}
        color="#7a1030"
      />
      <directionalLight position={[1.5, 2.5, -5]} intensity={2.4} color="#7a1030" />
    </>
  )
}

export default function GodzillaScene({ scrollProgressRef, interactiveMode, cameraPreset }) {
  return (
    <div
      className={`fixed inset-0 z-10 ${
        interactiveMode ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 2]}
        camera={{ position: [0.4, 0.35, 3.6], fov: 38 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.35,
        }}
      >
        <fog attach="fog" args={['#050507', 12, 30]} />
        <DynamicLights scrollProgressRef={scrollProgressRef} />

        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.5}
            color="#ffffff"
            position={[3, 4, 4]}
            scale={[6, 6, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#fda4af"
            position={[-4, 2, -2]}
            scale={[5, 5, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            color="#c084fc"
            position={[0, 5, -3]}
            scale={4}
            target={[0, 0, 0]}
          />
        </Environment>

        <Suspense fallback={null}>
          <GodzillaModel scrollProgressRef={scrollProgressRef} interactiveMode={interactiveMode} />
          <GroundShadow />
        </Suspense>

        <CameraRig
          scrollProgressRef={scrollProgressRef}
          interactiveMode={interactiveMode}
          cameraPreset={cameraPreset}
        />
      </Canvas>
    </div>
  )
}

useGLTF.preload('/shin_godzilla__profile.glb')
