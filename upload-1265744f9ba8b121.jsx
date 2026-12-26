import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// glowing material whose brightness breathes; toneMapped off so bloom picks it up
export function Glow({ color, strength = 1.6, speed = 1.6, phase = 0, opacity = 1, ...rest }) {
  const m = useRef()
  useFrame(({ clock }) => { if (m.current) m.current.emissiveIntensity = strength * (0.8 + 0.25 * Math.sin(clock.elapsedTime * speed + phase)) })
  return <meshStandardMaterial ref={m} color={color} emissive={color} emissiveIntensity={strength} toneMapped={false} roughness={0.3} transparent={opacity < 1} opacity={opacity} {...rest} />
}
const Glass = ({ color = '#cfe8ee', opacity = 0.35 }) => <meshPhysicalMaterial color={color} roughness={0.05} metalness={0} transmission={0} transparent opacity={opacity} />
const Wood = ({ color = '#6b4a2e' }) => <meshStandardMaterial color={color} roughness={0.85} />
const Metal = ({ color = '#3a3a44' }) => <meshStandardMaterial color={color} roughness={0.4} metalness={0.7} />

export function Shape({ kind, col, phase = 0 }) {
  switch (kind) {
    case 'book': return <group>
      {['#6e2a2a', '#2a466e', '#5e5226'].map((h, i) => <mesh key={i} castShadow position={[0, 0.065 + i * 0.13, 0]} rotation={[0, (i - 1) * 0.2, 0]}><boxGeometry args={[0.52, 0.12, 0.38]} /><meshStandardMaterial color={h} roughness={0.7} /></mesh>)}
      <mesh position={[0, 0.4, 0]}><boxGeometry args={[0.2, 0.02, 0.2]} /><Glow color={col} phase={phase} /></mesh></group>
    case 'crystal': return <group>
      <mesh castShadow position={[0, 0.38, 0]} scale={[1, 1.5, 1]}><octahedronGeometry args={[0.26]} /><Glow color={col} phase={phase} strength={2} opacity={0.9} /></mesh>
      <mesh castShadow position={[0, 0.04, 0]}><cylinderGeometry args={[0.2, 0.24, 0.08, 10]} /><Metal /></mesh></group>
    case 'potion': return <group>
      <mesh castShadow position={[0, 0.23, 0]}><sphereGeometry args={[0.23, 24, 16]} /><Glow color={col} phase={phase} opacity={0.85} strength={1.4} /></mesh>
      <mesh position={[0, 0.52, 0]}><cylinderGeometry args={[0.07, 0.08, 0.2, 12]} /><Glass /></mesh>
      <mesh position={[0, 0.66, 0]}><cylinderGeometry args={[0.06, 0.06, 0.08, 8]} /><Wood color="#8a5a34" /></mesh></group>
    case 'scroll': return <group>
      {[0, 1].map(i => <mesh key={i} castShadow position={[0, 0.08 + i * 0.16, i * 0.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.62, 16]} /><meshStandardMaterial color={i ? '#e8d9b0' : '#d2bd88'} roughness={0.9} /></mesh>)}
      <mesh position={[0, 0.24, 0.05]}><torusGeometry args={[0.085, 0.018, 8, 20]} /><Glow color={col} phase={phase} /></mesh></group>
    case 'orb': return <group>
      <mesh castShadow position={[0, 0.37, 0]}><sphereGeometry args={[0.26, 32, 20]} /><Glow color={col} phase={phase} strength={1.8} opacity={0.92} /></mesh>
      <mesh castShadow position={[0, 0.06, 0]}><cylinderGeometry args={[0.12, 0.18, 0.12, 12]} /><Metal color="#5a4a30" /></mesh></group>
    case 'jar': return <group>
      <mesh castShadow position={[0, 0.23, 0]}><cylinderGeometry args={[0.2, 0.18, 0.46, 20]} /><Glow color={col} phase={phase} opacity={0.8} strength={1.2} /></mesh>
      <mesh position={[0, 0.49, 0]}><cylinderGeometry args={[0.22, 0.22, 0.06, 20]} /><Wood /></mesh></group>
    case 'hourglass': return <group>
      <mesh position={[0, 0.47, 0]}><coneGeometry args={[0.2, 0.3, 16]} /><Glow color={col} phase={phase} opacity={0.85} /></mesh>
      <mesh position={[0, 0.17, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.2, 0.3, 16]} /><Glow color={col} phase={phase} opacity={0.85} /></mesh>
      {[0.02, 0.64].map(y => <mesh key={y} castShadow position={[0, y, 0]}><boxGeometry args={[0.48, 0.04, 0.48]} /><Wood /></mesh>)}</group>
    case 'mirror': return <group>
      <mesh castShadow position={[0, 0.42, 0]}><torusGeometry args={[0.3, 0.045, 10, 32]} /><Metal color="#b8954a" /></mesh>
      <mesh position={[0, 0.42, 0]}><circleGeometry args={[0.29, 32]} /><Glow color={col} phase={phase} strength={0.9} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.3, 0.06, 0.2]} /><Wood /></mesh></group>
    case 'wand': return <group>
      <mesh castShadow position={[0, 0.3, 0]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.025, 0.04, 0.7, 8]} /><Wood color="#5a3a22" /></mesh>
      <mesh position={[-0.17, 0.62, 0]}><sphereGeometry args={[0.07, 12, 10]} /><Glow color={col} phase={phase} strength={3} /></mesh>
      <mesh position={[0, 0.025, 0]}><boxGeometry args={[0.4, 0.05, 0.25]} /><Metal /></mesh></group>
    case 'cauldron': return <Cauldron col={col} />
    default: return null
  }
}

function Cauldron() {
  const liq = useRef(), light = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime; if (liq.current) liq.current.emissiveIntensity = 1.6 + 0.4 * Math.sin(t * 2.3); if (light.current) light.current.intensity = 6 + 2 * Math.sin(t * 2.3) })
  return <group>
    <mesh castShadow receiveShadow position={[0, 0.8, 0]}><sphereGeometry args={[0.75, 32, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#1c1c22" roughness={0.5} metalness={0.8} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.75, 0.07, 10, 36]} /><Metal color="#2a2a33" /></mesh>
    <mesh position={[0, 0.74, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.7, 32]} /><meshStandardMaterial ref={liq} color="#7dff9a" emissive="#4dff7a" emissiveIntensity={1.6} toneMapped={false} /></mesh>
    {[-0.45, 0.45].map(x => <mesh key={x} position={[x, 0.08, 0]}><cylinderGeometry args={[0.06, 0.06, 0.2, 8]} /><Metal /></mesh>)}
    <pointLight ref={light} color="#7dff9a" intensity={6} distance={5} decay={2} position={[0, 1.4, 0]} />
  </group>
}

export function Lantern({ col }) {
  const l = useRef(), m = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime, f = 1 + 0.12 * Math.sin(t * 8 + col.length) * Math.sin(t * 3.1); if (l.current) l.current.intensity = 5 * f; if (m.current) m.current.emissiveIntensity = 2.2 * f })
  return <group>
    <mesh castShadow position={[0, 0.7, 0]}><cylinderGeometry args={[0.05, 0.07, 1.4, 8]} /><Wood color="#3b2a1d" /></mesh>
    <mesh position={[0, 1.6, 0]}><boxGeometry args={[0.3, 0.36, 0.3]} /><meshStandardMaterial ref={m} color={col} emissive={col} emissiveIntensity={2.2} toneMapped={false} transparent opacity={0.92} /></mesh>
    <mesh castShadow position={[0, 1.86, 0]}><coneGeometry args={[0.26, 0.2, 4]} /><Metal color="#2a2230" /></mesh>
    <pointLight ref={l} color={col} intensity={5} distance={6} decay={2} position={[0, 1.6, 0.05]} />
  </group>
}
