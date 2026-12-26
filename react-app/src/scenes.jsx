import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles, Stars, Billboard } from '@react-three/drei'
import * as THREE from 'three'
import { reg, SUBS, ROOMS, itemsOf } from './data.js'
import { Shape, Lantern, Glow } from './shapes.jsx'
import * as TX from './textures.js'

const tap = (fn, data) => e => { e.stopPropagation(); if (e.delta > 8) return; fn(data) }

/* ---------------- layouts (shared by scene and labels) ---------------- */
export function layoutOutside(marks) {
  const its = itemsOf('ai', marks)
  const lanterns = its.map((it, i) => { const a = its.length === 1 ? Math.PI : 1.1 + i * (4.08 / (its.length - 1)); return { ...it, pos: [Math.sin(a) * 3.9, 0, Math.cos(a) * 3.9 - 0.4] } })
  const labels = [
    { id: 'door', door: 'ml', text: 'Open the door', cls: 'door', col: reg('ml').col, pos: [0, 2.15, 1.45] },
    { id: 'ai', k: 'ai', text: 'Artificial intelligence', col: reg('ai').col, pos: [0, 6.2, 0] },
    ...lanterns.map(l => ({ id: l.k, k: l.k, text: l.name, cls: l.mine ? 'mine' : '', col: reg('ai').col, pos: [l.pos[0], 2.35, l.pos[2]] }))
  ]
  return { lanterns, labels, cam: { pos: [8, 3.6, 10.5], target: [0, 1.9, 0], min: 4, max: 18, minP: 0.35, maxP: 1.48, auto: true } }
}
export function layoutRoom(id, marks) {
  const r = reg(id), small = !!r.parent, next = small ? null : ROOMS[ROOMS.indexOf(id) + 1], isML = id === 'ml'
  const W = small ? 8 : 12, D = small ? 9 : 14, H = small ? 4.6 : 6
  const shelfY = small ? [0.9, 2.1] : [1.1, 2.6]
  const zs = isML ? [3.6, 5.1] : small ? [-2.4, -0.4, 1.6] : [-3.8, -1.3, 1.2, 3.7]
  const slots = []; shelfY.forEach(y => zs.forEach(z => [-1, 1].forEach(s => slots.push([s * (W / 2 - 0.4), y + 0.04, z, s]))))
  ;[[-2.6, 0, D / 2 - 0.8, 0], [2.6, 0, D / 2 - 0.8, 0], [-1.4, 0, D / 2 - 0.8, 0], [1.4, 0, D / 2 - 0.8, 0]].forEach(p => slots.push(p))
  let si = 0
  const objects = itemsOf(id, marks).map((it, i) => {
    if (it.kind === 'cauldron') return { ...it, pos: [0, 0, 1.2], rotY: 0, i }
    const p = slots[si % slots.length]; si++
    return { ...it, pos: [p[0], p[1], p[2]], rotY: p[3] ? -p[3] * Math.PI / 2 : 0, i }
  })
  const sideDoors = isML ? SUBS.map((sr, i) => { const s = i % 2 ? 1 : -1, z = i < 2 ? -3.4 : 0.6; return { to: sr.id, s, z, col: sr.col, name: sr.name } }) : []
  const labels = [
    ...sideDoors.map(d => ({ id: 'd' + d.to, door: d.to, text: d.name, cls: 'door', col: d.col, pos: [d.s * (W / 2 - 0.3), 2.8, d.z] })),
    ...(next ? [{ id: 'next', door: next, text: 'Into ' + reg(next).name, cls: 'door', col: reg(next).col, pos: [0, 3.5, -D / 2 + 0.3] }] : []),
    ...(!next && !small ? [{ id: 'heart', k: id, text: 'The heart of agentic AI', col: r.col, pos: [0, 4.3, -3.5] }] : []),
    ...objects.map(o => ({ id: o.k, k: o.k, text: o.name, cls: o.mine ? 'mine' : '', col: r.col, pos: [o.pos[0], o.pos[1] + (o.kind === 'cauldron' ? 1.6 : 0.95), o.pos[2]] }))
  ]
  const cam = small ? { pos: [0, 1.8, 3.3], target: [0, 1.6, 0], min: 0.5, max: 3.4, minP: 0.55, maxP: 2.25 } : { pos: [0, 2.2, 5.2], target: [0, 2, 0], min: 0.6, max: 5.4, minP: 0.55, maxP: 2.25 }
  return { id, r, small, next, isML, W, D, H, shelfY, objects, sideDoors, labels, cam }
}

/* ---------------- outside: forest, willow, hut ---------------- */
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }

function Forest() {
  const { trunks, crowns, crowns2 } = useMemo(() => {
    const r = rng(7), N = 170, d = new THREE.Object3D(), col = new THREE.Color()
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.26, 2.4, 7), new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 1, map: TX.bark([1, 2]) }), N)
    const cg = new THREE.ConeGeometry(1.5, 3, 8), cm = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true })
    const crowns = new THREE.InstancedMesh(cg, cm, N), crowns2 = new THREE.InstancedMesh(cg, cm, N)
    for (let i = 0; i < N; i++) {
      const a = r() * 6.283, rad = 10 + Math.pow(r(), 0.7) * 36, s = 0.7 + r() * 1.0, x = Math.cos(a) * rad, z = Math.sin(a) * rad, ry = r() * 6
      d.position.set(x, 1.2 * s, z); d.rotation.set(0, ry, 0); d.scale.setScalar(s); d.updateMatrix(); trunks.setMatrixAt(i, d.matrix)
      d.position.set(x, 3.4 * s, z); d.scale.set(s, s, s); d.updateMatrix(); crowns.setMatrixAt(i, d.matrix)
      d.position.set(x, 4.8 * s, z); d.scale.set(s * 0.72, s * 0.8, s * 0.72); d.updateMatrix(); crowns2.setMatrixAt(i, d.matrix)
      col.setHSL(0.31 + r() * 0.07, 0.35 + r() * 0.2, 0.1 + r() * 0.07); crowns.setColorAt(i, col); col.offsetHSL(0, 0, 0.03); crowns2.setColorAt(i, col)
    }
    return { trunks, crowns, crowns2 }
  }, [])
  return <group><primitive object={trunks} /><primitive object={crowns} /><primitive object={crowns2} /></group>
}

function Willow() {
  const strands = useMemo(() => { const r = rng(3), out = []; for (let i = 0; i < 110; i++) { const a = i * 2.399, rad = 0.9 + r() * 2.0; out.push({ x: 0.3 + Math.cos(a) * rad, z: Math.sin(a) * rad, y: 4.6 + r() * 0.5 - rad * 0.12, L: 2.4 + r() * 2.2, rot: a, ph: r() * 6 }) } return out }, [])
  const refs = useRef([])
  const curve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 1.5, 0.1), new THREE.Vector3(-0.1, 3, 0), new THREE.Vector3(0.4, 4.4, 0.1)]), [])
  const leaf = TX.leafCard()
  useFrame(({ clock }) => { const t = clock.elapsedTime; refs.current.forEach((g, i) => { if (!g) return; const s = strands[i]; g.rotation.x = 0.06 * Math.sin(t * 0.9 + s.ph); g.rotation.z = 0.06 * Math.cos(t * 0.7 + s.ph * 1.3) }) })
  const clumps = useMemo(() => { const r = rng(5), o = []; for (let i = 0; i < 26; i++) { const a = r() * 6.28, rad = r() * 2.2; o.push([0.3 + Math.cos(a) * rad, 4.6 + r() * 0.9 - rad * 0.2, Math.sin(a) * rad, 0.7 + r() * 0.6]) } return o }, [])
  return <group position={[-5.4, 0, -3.4]}>
    <mesh castShadow><tubeGeometry args={[curve, 20, 0.42, 10]} /><meshStandardMaterial color="#5a4632" map={TX.bark([2, 3])} roughness={1} /></mesh>
    {clumps.map((c, i) => <mesh key={i} castShadow position={[c[0], c[1], c[2]]} scale={c[3]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={i % 2 ? '#4d7a3e' : '#567f44'} roughness={0.9} flatShading /></mesh>)}
    {strands.map((s, i) => <group key={i} ref={el => refs.current[i] = el} position={[s.x, s.y, s.z]}>
      <mesh castShadow position={[0, -s.L / 2, 0]} rotation={[0, s.rot, 0]}><planeGeometry args={[0.28, s.L]} /><meshStandardMaterial map={leaf} alphaTest={0.4} transparent={!leaf} color={leaf ? '#ffffff' : '#5f8f4a'} side={THREE.DoubleSide} roughness={0.8} /></mesh>
    </group>)}
  </group>
}

function Smoke() {
  const refs = useRef([]), mats = useRef([])
  useFrame(({ clock }) => { const t = clock.elapsedTime; refs.current.forEach((m, i) => { if (!m) return; const k = (t * 0.16 + i / 8) % 1; m.position.set(-1.05 + k * 1.1, 4.9 + k * 3.4, 0.4 - k * 0.5); m.scale.setScalar(0.5 + k * 1.8); mats.current[i].opacity = 0.28 * (1 - k) }) })
  return <group>{Array.from({ length: 8 }, (_, i) => <mesh key={i} ref={el => refs.current[i] = el}><sphereGeometry args={[0.3, 10, 8]} /><meshStandardMaterial ref={el => mats.current[i] = el} color="#8a8f96" transparent opacity={0.25} depthWrite={false} roughness={1} /></mesh>)}</group>
}

function Hut({ onPick }) {
  const win = useRef(), door = useRef(), light = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime, f = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3); if (win.current) win.current.emissiveIntensity = 2.4 * f; if (door.current) door.current.emissiveIntensity = 1.6 * f; if (light.current) light.current.intensity = 10 * f })
  const wall = TX.planks([1, 1], true)
  return <group>
    <group onClick={tap(onPick, { k: 'ai' })}>
      <mesh castShadow receiveShadow position={[0, 1.3, 0]} rotation={[0, 0, 0.05]}><boxGeometry args={[3, 2.6, 2.6]} /><meshStandardMaterial map={wall} color="#b89a7a" roughness={0.95} bumpMap={wall} bumpScale={0.03} /></mesh>
      <mesh castShadow position={[0.1, 3.8, 0]} rotation={[0, Math.PI / 6, -0.16]}><coneGeometry args={[2.5, 2.6, 6]} /><meshStandardMaterial map={TX.shingles([4, 2])} color="#cbb8d6" roughness={0.9} /></mesh>
      <mesh castShadow position={[0.75, 5.25, 0]} rotation={[0, 0, -0.7]}><coneGeometry args={[0.6, 1.3, 6]} /><meshStandardMaterial map={TX.shingles([1, 1])} color="#cbb8d6" roughness={0.9} /></mesh>
      <mesh castShadow position={[-1, 4, 0.4]} rotation={[0, 0, 0.12]}><boxGeometry args={[0.45, 1.4, 0.45]} /><meshStandardMaterial map={TX.stones([1, 2])} roughness={1} /></mesh>
      {[[-0.95, 1.75], [0.95, 1.85]].map(([x, y]) => <group key={x}>
        <mesh position={[x, y, 1.315]}><planeGeometry args={[0.55, 0.55]} /><meshStandardMaterial ref={x < 0 ? win : undefined} color="#ffcf7a" emissive="#ffa53d" emissiveIntensity={2.4} toneMapped={false} /></mesh>
        <mesh position={[x, y, 1.33]}><boxGeometry args={[0.6, 0.05, 0.04]} /><meshStandardMaterial color="#2a1b12" /></mesh>
        <mesh position={[x, y, 1.33]}><boxGeometry args={[0.05, 0.6, 0.04]} /><meshStandardMaterial color="#2a1b12" /></mesh></group>)}
    </group>
    <group onClick={tap(onPick, { door: 'ml' })}>
      <mesh castShadow position={[0, 0.9, 1.32]}><boxGeometry args={[1.05, 1.75, 0.1]} /><meshStandardMaterial color="#2a1b12" /></mesh>
      <mesh position={[0, 0.85, 1.37]}><boxGeometry args={[0.85, 1.55, 0.06]} /><meshStandardMaterial ref={door} color="#f2a65a" emissive="#d9822b" emissiveIntensity={1.6} toneMapped={false} /></mesh>
    </group>
    <pointLight ref={light} color="#ffa64d" intensity={10} distance={9} decay={2} position={[0, 1.3, 2.4]} />
    <Smoke />
  </group>
}

export function Outside({ layout, onPick }) {
  const g = TX.grass([18, 18])
  return <group>
    <color attach="background" args={['#07121a']} />
    <fogExp2 attach="fog" args={['#0b1a1e', 0.045]} />
    <hemisphereLight args={['#6f8fb0', '#0c140c', 0.45]} />
    <directionalLight castShadow color="#a9c0ff" intensity={0.9} position={[-10, 16, -6]} shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0004} />
    <mesh position={[-34, 30, -55]}><sphereGeometry args={[2.2, 24, 16]} /><meshBasicMaterial color="#f6f0c8" fog={false} toneMapped={false} /></mesh>
    <Stars radius={90} depth={20} count={1500} factor={3} fade speed={0.6} />
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[70, 64]} /><meshStandardMaterial map={g} color={g ? '#ffffff' : '#1c2f1f'} roughness={1} /></mesh>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0.35]} position={[1.2, 0.01, 5.4]}><planeGeometry args={[1.3, 8]} /><meshStandardMaterial color="#3d3224" roughness={1} /></mesh>
    <Forest />
    <Willow />
    <Hut onPick={onPick} />
    {layout.lanterns.map(l => <group key={l.k} position={l.pos} onClick={tap(onPick, { k: l.k })}><Lantern col={l.mine ? '#ffffff' : reg('ai').col} /></group>)}
    <Sparkles count={70} scale={[16, 3, 16]} position={[0, 1.6, 0]} size={4} speed={0.3} color="#dfff8a" opacity={0.9} />
  </group>
}

/* ---------------- inside rooms ---------------- */
function Fire({ x, z }) {
  const fl = useRef(), fs = useRef([])
  const flame = TX.flame()
  useFrame(({ clock }) => { const t = clock.elapsedTime; if (fl.current) fl.current.intensity = 22 + 6 * Math.sin(t * 10) + 4 * Math.sin(t * 23.7); fs.current.forEach((f, i) => { if (f) f.scale.set(1 + 0.08 * Math.sin(t * 13 + i), 1 + 0.25 * Math.sin(t * 9 + i * 1.7) + 0.1 * Math.sin(t * 23 + i), 1) }) })
  return <group position={[x, 0, z]}>
    {[[-0.18, 0.85, 0.5], [0.18, 0.7, 0.45], [0, 1.0, 0.6]].map(([ox, h, w], i) => <Billboard key={i} position={[ox, 0.25 + h / 2, 0.6]} lockX lockZ>
      <mesh ref={el => fs.current[i] = el}><planeGeometry args={[w, h]} /><meshBasicMaterial map={flame} color={flame ? '#ffffff' : '#ff8a2a'} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
    </Billboard>)}
    {[-0.25, 0.25].map(o => <mesh key={o} castShadow position={[0, 0.2, 0.55 + o * 0.3]} rotation={[0, o, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.9, 8]} /><meshStandardMaterial color="#3a2414" roughness={1} /></mesh>)}
    <pointLight ref={fl} castShadow color="#ff8a3d" intensity={22} distance={14} decay={2} position={[0, 0.9, 1.3]} shadow-mapSize={[512, 512]} shadow-bias={-0.002} />
    <Sparkles count={24} scale={[0.6, 1.2, 0.3]} position={[0, 0.9, 0.6]} size={3} speed={1.2} color="#ffb060" />
  </group>
}

function Cat({ x, z }) {
  const tail = useRef(), head = useRef(), eyes = useRef(), body = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime; if (tail.current) tail.current.rotation.x = 0.25 * Math.sin(t * 1.4); if (head.current) head.current.rotation.y = 0.18 * Math.sin(t * 0.4); if (eyes.current) eyes.current.visible = (t % 5) > 0.12; if (body.current) body.current.scale.y = 1.25 + 0.03 * Math.sin(t * 2.2) })
  const fur = <meshStandardMaterial color="#0c0c10" roughness={0.6} />
  return <group position={[x, 0.12, z]} rotation={[0, Math.PI + 0.6, 0]}>
    <mesh ref={body} castShadow position={[0, 0.3, 0]} scale={[1, 1.25, 0.85]}><sphereGeometry args={[0.3, 20, 16]} />{fur}</mesh>
    <group ref={head} position={[0, 0.72, 0.05]}>
      <mesh castShadow><sphereGeometry args={[0.19, 20, 16]} />{fur}</mesh>
      {[-0.1, 0.1].map(e => <mesh key={e} position={[e, 0.16, 0]}><coneGeometry args={[0.07, 0.14, 4]} />{fur}</mesh>)}
      <group ref={eyes}>{[-0.07, 0.07].map(e => <mesh key={e} position={[e, 0.03, 0.16]}><sphereGeometry args={[0.03, 8, 6]} /><meshBasicMaterial color="#d8ff6a" toneMapped={false} /></mesh>)}</group>
    </group>
    <group ref={tail} position={[0, 0.12, -0.22]}><mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.32, 0.045, 8, 20, Math.PI * 0.9]} />{fur}</mesh></group>
  </group>
}

function Herbs({ W, D, H, small }) {
  const list = useMemo(() => { const o = []; const n = small ? 7 : 12, cols = Math.max(1, Math.floor((D - 4) / 2.5) + 1); for (let i = 0; i < n; i++) o.push({ x: -W / 2 + 1.2 + ((i * 2.7) % (W - 2.4)), z: -D / 2 + 2 + 2.5 * (i % cols), L: 0.5 + (i % 3) * 0.15, c: ['#6b7a3a', '#7a5a2e', '#5a6e48', '#8a6a3a'][i % 4] }); return o }, [W, D, small])
  const refs = useRef([])
  useFrame(({ clock }) => { const t = clock.elapsedTime; refs.current.forEach((g, i) => { if (g) { g.rotation.z = 0.06 * Math.sin(t * 0.9 + i); g.rotation.x = 0.04 * Math.cos(t * 0.7 + i * 1.3) } }) })
  return <group>{list.map((h, i) => <group key={i} ref={el => refs.current[i] = el} position={[h.x, H - 0.3, h.z]}>
    <mesh position={[0, -h.L / 2, 0]}><cylinderGeometry args={[0.008, 0.008, h.L, 4]} /><meshStandardMaterial color="#c9b48a" /></mesh>
    <mesh castShadow position={[0, -h.L - 0.2, 0]}><coneGeometry args={[0.16, 0.5, 7]} /><meshStandardMaterial color={h.c} roughness={1} flatShading /></mesh>
  </group>)}</group>
}

function Candle({ pos, i }) {
  const f = useRef(), l = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime, k = 1 + 0.25 * Math.sin(t * 14 + i * 2) + 0.1 * Math.sin(t * 31 + i); if (f.current) f.current.scale.set(k * 0.8, k * 1.4, k * 0.8); if (l.current) l.current.intensity = 2.2 * k })
  return <group position={pos}>
    <mesh castShadow><cylinderGeometry args={[0.08, 0.08, 0.35, 10]} /><meshStandardMaterial color="#efe6d2" roughness={0.6} /></mesh>
    <mesh ref={f} position={[0, 0.25, 0]}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} /></mesh>
    <pointLight ref={l} color="#ffc070" intensity={2.2} distance={4} decay={2} position={[0, 0.35, 0]} />
  </group>
}

export function Room({ layout, onPick }) {
  const { id, r, small, next, isML, W, D, H, shelfY, objects, sideDoors } = layout
  const wall = TX.planks([3, 2]), floor = TX.stones([W / 3, D / 3]), brick = TX.stones([1, 1]), sky = TX.skyView()
  const bz = -D / 2, fx = small ? -1.7 : -3.8, wx = small ? 1.9 : 3.8
  const cx = W / 2 - 1.4, cz = D / 2 - 2.6
  const shZ = isML ? 4.4 : 0, shL = isML ? 2.8 : D - 3.5
  const jars = useMemo(() => { const jc = ['#7dffb0', '#ffb46b', '#8fd0ff', '#e0c070', '#b48fff', '#9a7a5a'], o = []; [-1, 1].forEach(s => shelfY.forEach((y, yi) => { for (let k = 0; k < (isML ? 3 : 7); k++) o.push({ p: [s * (W / 2 - 0.12), y + 0.13, (isML ? 3.2 : -D / 2 + 2.2) + k * (isML ? 0.9 : 1.45) + 0.5], h: 0.18 + (k % 3) * 0.06, c: jc[(k + yi * 2 + (s > 0 ? 3 : 0)) % jc.length] }) })); return o }, [W, D, isML, shelfY])
  const heart = useRef()
  useFrame(({ clock }) => { if (heart.current) heart.current.rotation.y = clock.elapsedTime / 2.6 })
  return <group>
    <color attach="background" args={['#0b1420']} />
    <hemisphereLight args={['#ffe2c0', '#1a100a', 0.35]} />
    <pointLight color="#ffc98a" intensity={8} distance={22} decay={2} position={[0, H - 1.2, 1]} />
    {/* walls, floor, beams */}
    <mesh receiveShadow position={[0, H / 2, 0]}><boxGeometry args={[W, H, D]} /><meshStandardMaterial map={wall} bumpMap={wall} bumpScale={0.04} color={new THREE.Color(r.wall).lerp(new THREE.Color('#ffffff'), 0.5)} roughness={0.92} side={THREE.BackSide} /></mesh>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><planeGeometry args={[W - 0.02, D - 0.02]} /><meshStandardMaterial map={floor} bumpMap={floor} bumpScale={0.05} color="#c9b8a8" roughness={0.95} /></mesh>
    {Array.from({ length: Math.floor((D - 4) / 2.5) + 1 }, (_, i) => <mesh key={i} castShadow position={[0, H - 0.15, -D / 2 + 2 + i * 2.5]}><boxGeometry args={[W, 0.28, 0.32]} /><meshStandardMaterial map={wall} color="#5a3f2a" roughness={1} /></mesh>)}
    {/* fireplace */}
    <mesh castShadow receiveShadow position={[fx, 1.15, bz + 0.4]}><boxGeometry args={[2.3, 2.3, 0.8]} /><meshStandardMaterial map={brick} bumpMap={brick} bumpScale={0.05} color="#d8cfc4" roughness={1} /></mesh>
    <mesh position={[fx, 0.62, bz + 0.81]}><boxGeometry args={[1.25, 1.15, 0.02]} /><meshBasicMaterial color="#120804" /></mesh>
    <mesh castShadow position={[fx, 2.36, bz + 0.5]}><boxGeometry args={[2.7, 0.16, 1]} /><meshStandardMaterial map={wall} color="#4a301e" roughness={0.9} /></mesh>
    <mesh castShadow position={[fx, 2.44 + (H - 2.44) / 2, bz + 0.3]}><boxGeometry args={[1.1, H - 2.44, 0.6]} /><meshStandardMaterial map={brick} color="#cfc4b8" roughness={1} /></mesh>
    <mesh receiveShadow position={[fx, 0.06, bz + 0.95]}><boxGeometry args={[2.6, 0.12, 1.3]} /><meshStandardMaterial map={brick} color="#bfb4a8" roughness={1} /></mesh>
    {['#7dffb0', '#ffb46b', '#8fd0ff', '#ff8fd0', '#d8ff7a'].map((c, i) => <mesh key={c} position={[fx - 1 + i * 0.5, 2.6, bz + 0.55]}><cylinderGeometry args={[0.08, 0.1, 0.3, 10]} /><Glow color={c} phase={i} strength={1.4} opacity={0.85} /></mesh>)}
    <Fire x={fx} z={bz} />
    {isML && <Cat x={fx + 1.1} z={bz + 1.5} />}
    {/* window with moonlight */}
    <mesh position={[wx, 2.5, bz + 0.03]}><planeGeometry args={[1.9, 1.6]} /><meshBasicMaterial map={sky} color={sky ? '#ffffff' : '#1d4a55'} toneMapped={false} /></mesh>
    {[0.8, 0, -0.8].map(oy => <mesh key={oy} castShadow position={[wx, 2.5 + oy, bz + 0.06]}><boxGeometry args={[2.1, 0.12, 0.1]} /><meshStandardMaterial color="#3b2616" /></mesh>)}
    {[-1, 0, 1].map(o => <mesh key={o} castShadow position={[wx + o * 0.98, 2.5, bz + 0.06]}><boxGeometry args={[0.12, 1.72, 0.1]} /><meshStandardMaterial color="#3b2616" /></mesh>)}
    <mesh castShadow position={[wx, 1.62, bz + 0.22]}><boxGeometry args={[2.3, 0.1, 0.45]} /><meshStandardMaterial map={wall} color="#4a301e" /></mesh>
    <spotLight color="#8fc2e6" intensity={14} distance={9} angle={0.6} penumbra={0.8} decay={2} position={[wx, 2.6, bz + 0.2]} target-position={[wx * 0.4, 0, bz + 4]} />
    <Sparkles count={60} scale={[W - 1, H - 1, D - 1]} position={[0, H / 2, 0]} size={1.6} speed={0.15} color="#ffe6b0" opacity={0.5} />
    <Herbs W={W} D={D} H={H} small={small} />
    {jars.map((j, i) => <mesh key={i} position={j.p}><cylinderGeometry args={[0.06, 0.07, j.h, 8]} /><meshStandardMaterial color={j.c} emissive={j.c} emissiveIntensity={0.35} transparent opacity={0.85} roughness={0.2} /></mesh>)}
    {[-1, 1].flatMap(s => shelfY.map(y => <mesh key={s + '' + y} castShadow receiveShadow position={[s * (W / 2 - 0.3), y, shZ]}><boxGeometry args={[0.55, 0.08, shL]} /><meshStandardMaterial map={wall} color="#7a5638" roughness={0.9} /></mesh>))}
    {[[-cx, cz], [cx, cz], [-cx, -cz], [cx, -cz]].map(([x, z], i) => <Candle key={i} i={i} pos={[x, H - 1.4, z]} />)}
    {!isML && !small && <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.6]}><circleGeometry args={[2.6, 40]} /><meshStandardMaterial color={r.col} roughness={1} emissive={r.col} emissiveIntensity={0.05} /></mesh>}
    {/* side doors (Machine learning room) */}
    {sideDoors.map(d => <group key={d.to} onClick={tap(onPick, { door: d.to })}>
      <mesh castShadow position={[d.s * (W / 2 - 0.1), 1.25, d.z]}><boxGeometry args={[0.2, 2.5, 1.5]} /><meshStandardMaterial color="#2a1b12" /></mesh>
      <mesh position={[d.s * (W / 2 - 0.2), 1.15, d.z]}><boxGeometry args={[0.1, 2.2, 1.2]} /><meshStandardMaterial color={d.col} emissive={d.col} emissiveIntensity={0.9} toneMapped={false} /></mesh>
    </group>)}
    {/* door onward, or the heart */}
    {next && <group onClick={tap(onPick, { door: next })}>
      <mesh castShadow position={[0, 1.6, -D / 2 + 0.1]}><boxGeometry args={[2, 3.2, 0.2]} /><meshStandardMaterial color="#2a1b12" /></mesh>
      <mesh position={[0, 1.5, -D / 2 + 0.21]}><boxGeometry args={[1.7, 2.9, 0.05]} /><meshStandardMaterial color={reg(next).col} emissive={reg(next).col} emissiveIntensity={1.1} toneMapped={false} /></mesh>
      <pointLight color={reg(next).col} intensity={6} distance={7} decay={2} position={[0, 1.6, -D / 2 + 1.2]} />
    </group>}
    {!next && !small && <group ref={heart} position={[0, 2.6, -3.5]} onClick={tap(onPick, { k: id })}>
      <mesh castShadow><icosahedronGeometry args={[0.9, 2]} /><Glow color={r.col} strength={2} /></mesh>
      <mesh><torusGeometry args={[1.4, 0.04, 8, 48]} /><meshStandardMaterial color="#ffd27a" emissive="#b38a2e" emissiveIntensity={1.5} toneMapped={false} metalness={0.8} /></mesh>
      <pointLight color={r.col} intensity={10} distance={9} decay={2} />
    </group>}
    {/* the learning objects */}
    {objects.map(o => <group key={o.k} position={o.pos} rotation={[0, o.rotY, 0]} onClick={tap(onPick, { k: o.k })}>
      <Shape kind={o.kind} col={o.mine ? '#ffffff' : r.col} phase={o.i} />
    </group>)}
  </group>
}
