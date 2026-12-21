import { Environment, Lightformer } from '@react-three/drei'

/** Fully local studio HDRI built from light-formers (no network fetch). */
export function StudioEnv({ warm = true, intensity = 1 }: { warm?: boolean; intensity?: number }) {
  const key = warm ? '#FFF4E6' : '#FFFFFF'
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#1a1817']} />
      <Lightformer form="rect" intensity={3 * intensity} color={key} position={[0, 4, -6]} scale={[10, 2, 1]} />
      <Lightformer form="rect" intensity={2.2 * intensity} color={key} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="rect" intensity={1.6 * intensity} color="#F6D9DC" position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="ring" intensity={2.5 * intensity} color="#F3E2C0" position={[2, 3, 4]} scale={2.2} />
      <Lightformer form="rect" intensity={1.2 * intensity} color="#ffffff" position={[0, -3, 3]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
      <Lightformer form="circle" intensity={4 * intensity} color="#ffffff" position={[-2, 5, 3]} scale={1.2} />
    </Environment>
  )
}
