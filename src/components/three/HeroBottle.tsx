import { ContactShadows, Float, RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Shade } from '../../data/salonData'
import { StudioEnv } from './StudioEnv'
import { drawBottleLabel, makeCanvasTexture, whenFontsReady } from './textures'

const isLight = (hex: string) => new THREE.Color(hex).getHSL({ h: 0, s: 0, l: 0 }).l > 0.55

function useLabel(name: string, city: string, shade: Shade) {
  const ink = isLight(shade.color) || shade.metalness > 0.8 ? '#2A2220' : '#EBD5A2'
  const { canvas, tex } = useMemo(() => makeCanvasTexture(1024, 640), [])
  useEffect(() => {
    let alive = true
    drawBottleLabel(canvas, name, city, ink)
    tex.needsUpdate = true
    whenFontsReady().then(() => {
      if (!alive) return
      drawBottleLabel(canvas, name, city, ink)
      tex.needsUpdate = true
    })
    return () => {
      alive = false
    }
  }, [canvas, tex, name, city, ink])
  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

function Bottle({ shade, name, city }: { shade: Shade; name: string; city: string }) {
  const group = useRef<THREE.Group>(null)
  const liquid = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: shade.color,
        metalness: shade.metalness,
        roughness: shade.roughness,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        ior: 1.5,
        iridescence: shade.iridescence,
        iridescenceIOR: 1.45,
        sheen: shade.sheen,
        sheenColor: new THREE.Color('#ffd6dc'),
        sheenRoughness: 0.4,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        metalness: 0,
        roughness: 0.02,
        transmission: 1,
        thickness: 0.55,
        ior: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        specularIntensity: 1,
        envMapIntensity: 1.3,
        transparent: true,
      }),
    [],
  )
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#CDA45E', metalness: 1, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 }), [])
  const cap = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#141212', metalness: 0.1, roughness: 0.62, sheen: 0.3, sheenColor: new THREE.Color('#444') }), [])
  const label = useLabel(name, city, shade)

  useEffect(
    () => () => {
      liquid.dispose()
      glass.dispose()
      gold.dispose()
      cap.dispose()
    },
    [liquid, glass, gold, cap],
  )

  const target = useMemo(() => new THREE.Color(), [])
  const { pointer } = useThree()

  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.002, dt) // frame-rate independent easing
    target.set(shade.color)
    liquid.color.lerp(target, k)
    liquid.metalness += (shade.metalness - liquid.metalness) * k
    liquid.roughness += (shade.roughness - liquid.roughness) * k
    liquid.iridescence += (shade.iridescence - liquid.iridescence) * k
    liquid.sheen += (shade.sheen - liquid.sheen) * k
    if (group.current) {
      group.current.rotation.y += (pointer.x * 0.55 - group.current.rotation.y) * k * 0.6
      group.current.rotation.x += (-pointer.y * 0.18 - group.current.rotation.x) * k * 0.6
    }
  })

  return (
    <group ref={group}>
      {/* glass body with weighted crystal base */}
      <RoundedBox args={[1.5, 1.72, 1.0]} radius={0.2} smoothness={8} material={glass} castShadow />
      {/* liquid sits above the thick base */}
      <RoundedBox args={[1.28, 1.22, 0.78]} radius={0.14} smoothness={6} position={[0, 0.14, 0]} material={liquid} />
      {/* label */}
      <mesh position={[0, 0.1, 0.505]}>
        <planeGeometry args={[1.22, 0.76]} />
        <meshBasicMaterial map={label} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* neck */}
      <mesh position={[0, 0.95, 0]} material={glass}>
        <cylinderGeometry args={[0.26, 0.32, 0.2, 48]} />
      </mesh>
      {/* gold collar */}
      <mesh position={[0, 1.1, 0]} material={gold}>
        <cylinderGeometry args={[0.34, 0.34, 0.14, 64]} />
      </mesh>
      <mesh position={[0, 1.17, 0]} rotation-x={Math.PI / 2} material={gold}>
        <torusGeometry args={[0.335, 0.012, 12, 64]} />
      </mesh>
      {/* matte black cap */}
      <mesh position={[0, 1.7, 0]} material={cap}>
        <cylinderGeometry args={[0.27, 0.31, 1.06, 64]} />
      </mesh>
      <mesh position={[0, 2.23, 0]} material={cap}>
        <sphereGeometry args={[0.27, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  )
}

/** Glossy liquid swatch puddle that shares the live shade. */
function Swatch({ shade }: { shade: Shade }) {
  const mat = useRef<THREE.MeshPhysicalMaterial>(null)
  const target = useMemo(() => new THREE.Color(), [])
  useFrame((_, dt) => {
    if (!mat.current) return
    const k = 1 - Math.pow(0.002, dt)
    target.set(shade.color)
    mat.current.color.lerp(target, k)
    mat.current.metalness += (shade.metalness - mat.current.metalness) * k
    mat.current.roughness += (shade.roughness - mat.current.roughness) * k
    mat.current.iridescence += (shade.iridescence - mat.current.iridescence) * k
  })
  return (
    <group position={[1.35, -1.08, 0.5]} rotation-y={-0.4}>
      <mesh scale={[1, 0.09, 0.62]}>
        <sphereGeometry args={[0.6, 64, 32]} />
        <meshPhysicalMaterial ref={mat} color={shade.color} clearcoat={1} clearcoatRoughness={0.05} ior={1.5} roughness={0.1} iridescenceIOR={1.45} />
      </mesh>
      <mesh position={[0.62, 0, 0.18]} scale={[1, 0.08, 0.8]}>
        <sphereGeometry args={[0.16, 32, 16]} />
        <meshPhysicalMaterial color={shade.color} clearcoat={1} roughness={0.1} metalness={shade.metalness} />
      </mesh>
    </group>
  )
}

export function HeroBottleScene({ shade, name, city }: { shade: Shade; name: string; city: string }) {
  const { size } = useThree()
  const narrow = size.width < 520
  return (
    <>
      <StudioEnv />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} color="#fff3e0" />
      <directionalLight position={[-4, 2, -2]} intensity={0.6} color="#f4d4d8" />
      <group position={[narrow ? -0.25 : -0.15, -0.55, 0]} scale={narrow ? 0.9 : 1}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.55} floatingRange={[-0.06, 0.08]}>
          <Bottle shade={shade} name={name} city={city} />
        </Float>
        <Swatch shade={shade} />
        <ContactShadows position={[0, -1.15, 0]} opacity={0.32} scale={7} blur={2.6} far={3} color="#3a2a22" />
      </group>
    </>
  )
}
