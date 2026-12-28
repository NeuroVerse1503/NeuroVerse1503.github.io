import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import * as TX from './textures.js'

// glowing material whose brightness breathes; toneMapped off so bloom picks it up
export function Glow({ color, strength = 0.6, speed = 1.6, phase = 0, opacity = 1, ...rest }) {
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
    case 'badpotion': return <group>
      <mesh castShadow position={[0, 0.23, 0]}><sphereGeometry args={[0.23, 24, 16]} /><meshStandardMaterial color="#141016" roughness={0.25} metalness={0.3} /></mesh>
      {[[0.05, 0.3, 0.6], [-0.08, 0.2, -0.5], [0.12, 0.14, 1.9]].map(([x, y, r], i) => <mesh key={i} position={[x, y, 0.22]} rotation={[0, 0, r]}><boxGeometry args={[0.012, 0.16, 0.01]} /><meshBasicMaterial color="#ff5a5a" toneMapped={false} /></mesh>)}
      <mesh position={[0, 0.52, 0]}><cylinderGeometry args={[0.07, 0.08, 0.2, 12]} /><meshStandardMaterial color="#222" roughness={0.3} /></mesh>
      <mesh position={[0, 0.66, 0]} rotation={[0, 0, 0.4]}><cylinderGeometry args={[0.06, 0.06, 0.08, 8]} /><Wood color="#3a2a1a" /></mesh></group>
    case 'tablets': return <Tablets />
    case 'spellbook': return <group scale={1.35}>
      <mesh castShadow position={[0, 0.16, 0]}><boxGeometry args={[0.36, 0.32, 0.3]} /><Wood color="#4a301e" /></mesh>
      <group position={[0, 0.36, 0]} rotation={[-0.5, 0, 0]}>
        <mesh castShadow><boxGeometry args={[0.5, 0.03, 0.34]} /><Wood color="#3a1e10" /></mesh>
        {[-1, 1].map(sd => <mesh key={sd} position={[sd * 0.115, 0.035, 0]} rotation={[0, 0, -sd * 0.12]}><boxGeometry args={[0.22, 0.03, 0.3]} /><meshStandardMaterial color="#efe2bf" roughness={0.95} /></mesh>)}
        <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.07, 20]} /><Glow color={col} phase={phase} strength={2.2} /></mesh>
      </group></group>
    case 'rune': return <Rune col={col} i={phase} />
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


// five standing stone tablets, one per SOLID letter, in a shallow arc
const SOLID = [['S', 'Single responsibility'], ['O', 'Open closed'], ['L', 'Liskov substitution'], ['I', 'Interface segregation'], ['D', 'Dependency inversion']]
function Tablets() {
  return <group>
    {SOLID.map(([l, w], i) => { const a = (i - 2) * 0.32, tex = TX.tablet(l, w)
      return <group key={l} position={[Math.sin(a) * 2.2, 0, Math.cos(a) * 2.2 - 2.2]} rotation={[0, a, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.12, 0]}><boxGeometry args={[0.8, 0.24, 0.42]} /><meshStandardMaterial color="#6e685e" roughness={1} /></mesh>
        <mesh castShadow receiveShadow position={[0, 0.88, 0]}><boxGeometry args={[0.62, 1.3, 0.14]} /><meshStandardMaterial color="#8d877c" roughness={0.95} /></mesh>
        <mesh position={[0, 0.88, 0.071]}><planeGeometry args={[0.58, 0.87]} /><meshStandardMaterial map={tex} color={tex ? '#ffffff' : '#8d877c'} roughness={0.9} /></mesh>
      </group> })}
    <pointLight color="#ffe0a0" intensity={4} distance={5} decay={2} position={[0, 2.2, 1]} />
  </group>
}

// a rough stone slab with a glowing rune, hung on the Patterns wall
function Rune({ col, i = 0 }) {
  const g = TX.rune(i), m = useRef()
  useFrame(({ clock }) => { if (m.current) m.current.opacity = 0.75 + 0.25 * Math.sin(clock.elapsedTime * 1.4 + i) })
  return <group>
    <mesh castShadow receiveShadow position={[0, 0.5, 0.06]} rotation={[0, 0, ((i * 7) % 5 - 2) * 0.03]}><boxGeometry args={[0.95, 1.0, 0.16]} /><meshStandardMaterial color="#5c5a58" roughness={1} flatShading /></mesh>
    <mesh position={[0, 0.5, 0.15]}><planeGeometry args={[0.72, 0.72]} /><meshBasicMaterial ref={m} map={g} color={col} transparent toneMapped={false} depthWrite={false} /></mesh>
    <pointLight color={col} intensity={1.2} distance={2} decay={2} position={[0, 0.5, 0.6]} />
  </group>
}
