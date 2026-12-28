import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Stars, Billboard, useGLTF, Environment } from '@react-three/drei'
import * as THREE from 'three'
import { reg, SUBS, ROOMS, LLD_GROUPS, LLD_EXAMPLES, itemsOf } from './notes.js'
import { Shape, Glow } from './shapes.jsx'
import * as TX from './textures.js'

const tap = (fn, data) => e => { e.stopPropagation(); if (e.delta > 8) return; fn(data) }

/* ---------------- layouts (shared by scene and labels) ---------------- */
export function layoutOutside(marks) {
  const its = itemsOf('ai', marks)
  const lanterns = its.map((it, i) => { const a = its.length === 1 ? Math.PI : 1.1 + i * (4.08 / (its.length - 1)); return { ...it, i, pos: [Math.sin(a) * 4.6, 0, Math.cos(a) * 4.6 - 0.2] } })
  // no buttons outside: the hut wears its nameplate, each lantern a wooden signpost, and you tap the thing itself
  const labels = []
  return { lanterns, labels, cam: { pos: [3.5, 6.5, 18.5], target: [-0.6, 1.6, -1.5], phone: 1.3, min: 4, max: 34, minP: 0.35, maxP: 1.48, auto: true } }
}
// the System design house stands apart from the hut, to the right of it and further back, facing the path
const house = (pos, rotY) => ({ pos, rotY, door: [pos[0] + Math.sin(rotY) * 1.45, 0, pos[2] + Math.cos(rotY) * 1.45], front: [pos[0] + Math.sin(rotY) * 2.05, pos[2] + Math.cos(rotY) * 2.05] })
const HOUSE = house([10.5, 0, -8.5], -0.55)
// the DSA house stands on the other side of the hut, past the willow
const HOUSE2 = house([-13, 0, 2.5], 1.0)
// three numbered doors on the back wall of its entrance hall
const HALL_DOORS = [-3.6, 0, 3.6]
// LLD room: potions on the side-wall shelves by group, build examples on a bookcase on the back wall
const EX_COLS = [-3.45, -1.15, 1.15, 3.45], EX_ROWS = [2.55, 1.85, 1.15, 0.45]
function lldPos(it, W, D, shelfY) {
  const lw = -(W / 2 - 0.4), rw = W / 2 - 0.4, z = (i, n, sp) => 0.5 + (i - (n - 1) / 2) * sp
  const [cre, str, beh] = LLD_GROUPS.map(g => g.items)
  let i
  if ((i = cre.indexOf(it.name)) >= 0) return [lw, shelfY[1] + 0.04, z(i, cre.length, 1.6), -1]
  if ((i = str.indexOf(it.name)) >= 0) return [lw, shelfY[0] + 0.04, z(i, str.length, 1.3), -1]
  if ((i = beh.indexOf(it.name)) >= 0) return i < 6 ? [rw, shelfY[0] + 0.04, z(i, 6, 1.4), 1] : [rw, shelfY[1] + 0.04, z(i - 6, 6, 1.4), 1]
  if (it.name === 'Anti-patterns') return [rw, shelfY[1] + 0.04, z(5, 6, 1.4), 1]
  if ((i = LLD_EXAMPLES.indexOf(it.name)) >= 0) return [EX_COLS[i % 4], EX_ROWS[Math.floor(i / 4)] + 0.03, -D / 2 + 0.42, 0]
  return null
}
// the Pre Requisite rack in the Machine learning room: under the window (x 3.8 on the back wall), below the sill
const RACK = { pos: [3.8, 0, -6.5], rotY: 0, gap: 0.42, ledge: 0.5 }
export function layoutRoom(id, marks) {
  const r = reg(id), small = !!r.parent && !r.house, next = small || !ROOMS.includes(id) ? null : ROOMS[ROOMS.indexOf(id) + 1], isML = id === 'ml'
  const W = small ? 8 : 12, D = small ? 9 : 14, H = small ? 4.6 : 6
  const shelfY = small ? [0.9, 2.1] : [1.1, 2.6]
  const zs = isML ? [3.6, 5.1] : small ? [-2.4, -0.4, 1.6] : [-3.8, -1.3, 1.2, 3.7]
  const slots = []; shelfY.forEach(y => zs.forEach(z => [-1, 1].forEach(s => slots.push([s * (W / 2 - 0.4), y + 0.04, z, s]))))
  ;[[-2.6, 0, D / 2 - 0.8, 0], [2.6, 0, D / 2 - 0.8, 0], [-1.4, 0, D / 2 - 0.8, 0], [1.4, 0, D / 2 - 0.8, 0]].forEach(p => slots.push(p))
  let si = 0, bi = 0, ex = 0
  const objects = itemsOf(id, marks).map((it, i) => {
    if (it.kind === 'cauldron') return { ...it, pos: [0, 0, 1.2], rotY: 0, i }
    if (it.kind === 'tablets') return { ...it, pos: [0, 0, -1.6], rotY: 0, i }
    if (it.kind === 'rune' && !it.mine) { const n = ex++; return { ...it, pos: [[-3, 0, 3][n % 3], [2.35, 0.75][Math.floor(n / 3) % 2], -D / 2 + 0.22], rotY: 0, i } }
    if (id === 'lld' && !it.mine) { const q = lldPos(it, W, D, shelfY); if (q) return { ...it, pos: [q[0], q[1], q[2]], rotY: q[3] ? -q[3] * Math.PI / 2 : 0, i, ex: q[3] === 0 } }
    if (it.kind === 'bigbook') { const lx = (bi++ ? 1 : -1) * RACK.gap, c = Math.cos(RACK.rotY), sn = Math.sin(RACK.rotY); return { ...it, pos: [RACK.pos[0] + lx * c, RACK.ledge, RACK.pos[2] - lx * sn], rotY: RACK.rotY, i } }
    const p = slots[si % slots.length]; si++
    return { ...it, pos: [p[0], p[1], p[2]], rotY: p[3] ? -p[3] * Math.PI / 2 : 0, i }
  })
  const sideDoors = isML ? SUBS.map((sr, i) => { const s = i % 2 ? 1 : -1, z = i < 2 ? -3.4 : 0.6; return { to: sr.id, s, z, col: sr.col, name: sr.name } }) : []
  // names inside rooms are wooden tags on the objects and doors themselves, not floating buttons
  const labels = []
  const cam = small ? { pos: [0, 1.8, 3.3], target: [0, 1.6, 0], min: 0.5, max: 3.4, minP: 0.55, maxP: 2.25 } : { pos: [0, 2.2, 5.2], target: [0, 2, 0], min: 0.6, max: 5.4, minP: 0.55, maxP: 2.25 }
  return { id, r, small, next, isML, W, D, H, shelfY, objects, sideDoors, labels, cam }
}


/* ---------------- real 3D models (GLB files in public/models) ---------------- */
// Light set-ups: an HDRI photo of a real sky lights every surface.
// 3D files live in /assets. GitHub's web upload gave them these names.
const A = {
  lantern: './assets/upload-d147cc089fccd08e.glb',   // Lantern, Microsoft (CC0)
  candle: './assets/upload-e01a479f0938b742.glb',    // Glass Hurricane Candle Holder, Eric Chadwick / Wayfair (CC BY 4.0)
  coals: './assets/upload-b1afaf79da6bd230.glb',     // Pot of Coals, Eric Chadwick (CC BY 4.0)
  bookshelf: './assets/upload-87be4b29ed0bb4e6.glb', // Book Shelf, local.yany (CC BY 4.0)
  cauldron: './assets/upload-ca255a37d159f535.glb',  // Cauldron: The Witch's House, ReinoFeanor (CC BY 4.0)
  nightSky: './assets/upload-7cb323507e6164e9.hdr',  // Dikhololo Night, Poly Haven (CC0)
  roomLight: './assets/upload-727f62a337d3b896.hdr', // Forest Slope, Poly Haven (CC0)
}
export const HDRI = { outside: A.nightSky, inside: A.roomLight }
// Loads a model, turns on shadows and scales it to `height` metres, standing on the ground.
function Model({ url, height = 1, ...props }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => {
    const c = scene.clone(true)
    c.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
    const box = new THREE.Box3().setFromObject(c), k = height / (box.max.y - box.min.y || 1)
    c.scale.setScalar(k); c.position.y = -box.min.y * k
    return c
  }, [scene, height])
  return <group {...props}><primitive object={obj} /></group>
}
// A real lantern on a post, with a warm flickering light.
function Lantern({ i = 0 }) {
  const l = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime; if (l.current) l.current.intensity = 4 * (1 + 0.12 * Math.sin(t * 8 + i) * Math.sin(t * 3.1)) })
  return <group>
    <Model url={A.lantern} height={2.1} />
    <pointLight ref={l} color="#ffb060" intensity={4} distance={6} decay={2} position={[0, 1.75, 0.15]} />
  </group>
}

/* ---------------- drifting glow points (fireflies, embers, dust) ---------------- */
export function Fireflies({ count = 60, area = [10, 3, 10], y = 1.5, color = '#dfff8a', size = 0.15, speed = 0.4, rise = 0 }) {
  const ref = useRef()
  const { pos, seed } = useMemo(() => { const r = rng(count * 7 + 3), p = new Float32Array(count * 3), sd = []; for (let i = 0; i < count; i++) { sd.push([(r() - 0.5) * area[0], (r() - 0.5) * area[1], (r() - 0.5) * area[2], r() * 6.28]) } return { pos: p, seed: sd } }, [count, area[0], area[1], area[2]])
  const tex = TX.glow()
  useFrame(({ clock }) => { const t = clock.elapsedTime * speed, a = ref.current; if (!a) return; const arr = a.geometry.attributes.position.array
    seed.forEach(([x, yy, z, ph], i) => { arr[i * 3] = x + Math.sin(t + ph) * 0.4; arr[i * 3 + 1] = y + (rise ? ((yy / area[1] + 0.5 + t * rise * 0.2 + ph) % 1 - 0.5) * area[1] : yy + Math.sin(t * 1.3 + ph * 2) * 0.25); arr[i * 3 + 2] = z + Math.cos(t * 0.8 + ph) * 0.4 })
    a.geometry.attributes.position.needsUpdate = true; a.material.opacity = 0.75 + 0.25 * Math.sin(clock.elapsedTime * 2.1) })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" count={count} array={pos} itemSize={3} /></bufferGeometry>
    <pointsMaterial map={tex} color={color} size={size} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></points>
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
      const a = r() * 6.283, rad = 10 + Math.pow(r(), 0.7) * 36, s0 = 0.7 + r() * 1.0, x = Math.cos(a) * rad, z = Math.sin(a) * rad, ry = r() * 6, s = Math.hypot(x - HOUSE.pos[0], z - HOUSE.pos[2]) < 6 || Math.hypot(x - HOUSE2.pos[0], z - HOUSE2.pos[2]) < 6 || (z > 7 && Math.abs(x) < 11) ? 0.0001 : s0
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
  const refs = useRef([]), tex = TX.glow()
  useFrame(({ clock }) => { const t = clock.elapsedTime; refs.current.forEach((m, i) => { if (!m) return; const k = (t * 0.12 + i / 10) % 1; m.position.set(-1.0 + k * 1.1 + Math.sin(t + i) * 0.1, 5.1 + k * 3.4, -0.75 - k * 0.5); const sc = 0.6 + k * 2.4; m.scale.set(sc, sc, 1); m.material.opacity = 0.16 * Math.sin(Math.PI * Math.min(1, k * 1.3)) }) })
  return <group>{Array.from({ length: 10 }, (_, i) => <sprite key={i} ref={el => refs.current[i] = el}><spriteMaterial map={tex} color="#9aa2aa" transparent opacity={0.12} depthWrite={false} /></sprite>)}</group>
}

/* ---------- storybook cottage parts ---------- */
function prismGeo(w, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g
}
// a gable: triangular wall (caps) plus two overhanging slate roof slabs
function Gable({ w, h, d, wallMap, wallColor = '#e8a060', roofMap, over = 0.2, thick = 0.1 }) {
  const geo = useMemo(() => prismGeo(w, h, d), [w, h, d])
  const L = Math.hypot(w / 2, h), th = Math.atan2(h, w / 2)
  const slab = s => { const n = [s * h / L, (w / 2) / L], dn = [s * (w / 2) / L, -h / L]
    return <mesh key={s} castShadow receiveShadow position={[s * w / 4 + n[0] * thick / 2 + dn[0] * over / 2, h / 2 + n[1] * thick / 2 + dn[1] * over / 2, 0]} rotation={[0, 0, -s * th]}>
      <boxGeometry args={[L + over, thick, d + over * 1.4]} /><meshStandardMaterial map={roofMap} color="#9c9590" roughness={0.85} /></mesh> }
  return <group>
    <mesh castShadow receiveShadow geometry={geo}>
      <meshStandardMaterial attach="material-0" map={wallMap} color={wallColor} roughness={0.9} />
      <meshStandardMaterial attach="material-1" color="#2a2420" roughness={1} />
    </mesh>
    {slab(1)}{slab(-1)}
  </group>
}
function archShape(w, h, inset = 0) {
  const s = new THREE.Shape(), r = w / 2 - inset, x0 = -w / 2 + inset, x1 = w / 2 - inset
  s.moveTo(x0, inset); s.lineTo(x1, inset); s.lineTo(x1, h - w / 2); s.absarc(0, h - w / 2, r, 0, Math.PI, false); s.lineTo(x0, inset); return s
}
function rectShape(w, h, inset = 0) { const s = new THREE.Shape(); s.moveTo(-w / 2 + inset, inset); s.lineTo(w / 2 - inset, inset); s.lineTo(w / 2 - inset, h - inset); s.lineTo(-w / 2 + inset, h - inset); s.closePath(); return s }
const winMats = []
function Win({ w = 0.5, h = 0.75, arch = false, bars = [1, 2], frame = '#b8612a', position, rotation }) {
  const { outer, inner } = useMemo(() => ({ outer: new THREE.ShapeGeometry(arch ? archShape(w + 0.12, h + 0.06) : rectShape(w + 0.12, h + 0.06), 16), inner: new THREE.ShapeGeometry(arch ? archShape(w, h, 0) : rectShape(w, h), 16) }), [w, h, arch])
  const vb = bars[0], hb = bars[1], top = arch ? h - w / 2 : h
  return <group position={position} rotation={rotation}>
    <mesh geometry={outer} position={[0, -0.03, 0.005]}><meshStandardMaterial color={frame} roughness={0.7} /></mesh>
    <mesh geometry={inner} position={[0, 0, 0.012]}><meshStandardMaterial ref={el => { if (el && !winMats.includes(el)) winMats.push(el) }} color="#ffc977" emissive="#ff9a3a" emissiveIntensity={2.2} toneMapped={false} /></mesh>
    {Array.from({ length: vb }, (_, i) => <mesh key={'v' + i} position={[-w / 2 + (i + 1) * w / (vb + 1), h / 2, 0.02]}><boxGeometry args={[0.03, h, 0.02]} /><meshStandardMaterial color={frame} /></mesh>)}
    {Array.from({ length: hb }, (_, i) => <mesh key={'h' + i} position={[0, (i + 1) * top / (hb + 1), 0.02]}><boxGeometry args={[w, 0.03, 0.02]} /><meshStandardMaterial color={frame} /></mesh>)}
    <mesh castShadow position={[0, -0.06, 0.05]}><boxGeometry args={[w + 0.22, 0.06, 0.12]} /><meshStandardMaterial color="#6a3a1c" /></mesh>
  </group>
}
function WindowGlow() {
  useFrame(({ clock }) => { const t = clock.elapsedTime, f = 0.88 + 0.12 * Math.sin(t * 7.3) * Math.sin(t * 3.1); winMats.forEach(m => m.emissiveIntensity = 2.2 * f) })
  return null
}
function TowerRoof({ r = 1.3, h = 3.5, bend = 0.4, map }) {
  const geo = useMemo(() => {
    const pts = [new THREE.Vector2(r * 1.1, -0.12)]
    for (let i = 0; i <= 28; i++) { const t = i / 28; pts.push(new THREE.Vector2(Math.max(0.004, r * Math.pow(1 - t, 1.6) * (1 + 0.1 * Math.sin(t * Math.PI))), t * h)) }
    const g = new THREE.LatheGeometry(pts, 40), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const t = Math.max(0, p.getY(i) / h); p.setX(i, p.getX(i) + bend * t * t * t) }
    g.computeVertexNormals(); return g
  }, [r, h, bend])
  return <mesh castShadow receiveShadow geometry={geo}><meshStandardMaterial map={map} color="#a09890" roughness={0.85} side={THREE.DoubleSide} /></mesh>
}
function Roots() {
  const curves = useMemo(() => [
    [[-0.62, 0, 0.18], [-0.78, 0.7, 0.32], [-0.55, 1.6, 0.22], [-0.2, 2.15, 0.3], [0.35, 2.3, 0.22], [0.75, 1.9, 0.28]],
    [[0.66, 0, 0.2], [0.82, 0.9, 0.34], [0.6, 1.8, 0.24], [0.1, 2.3, 0.32], [-0.45, 2.2, 0.24]],
    [[-0.9, 0, 0.1], [-1.0, 1.0, 0.2], [-0.85, 2.1, 0.12], [-0.5, 2.7, 0.18]],
    [[0.95, 0, 0.12], [1.05, 0.6, 0.26], [0.9, 1.3, 0.18]],
  ].map(c => new THREE.CatmullRomCurve3(c.map(v => new THREE.Vector3(...v)))), [])
  const bark = TX.bark([1, 3])
  return <group>{curves.map((c, i) => <mesh key={i} castShadow><tubeGeometry args={[c, 40, i < 2 ? 0.09 : 0.06, 8]} /><meshStandardMaterial map={bark} color="#6a4a32" roughness={1} /></mesh>)}</group>
}
function Door({ onPick }) {
  const glass = useRef(), light = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime, f = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3); if (glass.current) glass.current.emissiveIntensity = 2.6 * f; if (light.current) light.current.intensity = 9 * f })
  const g = useMemo(() => ({ surround: new THREE.ShapeGeometry(archShape(1.5, 2.45), 20), frame: new THREE.ShapeGeometry(archShape(1.0, 1.95), 20), leaf: new THREE.ShapeGeometry(archShape(0.86, 1.86), 20) }), [])
  const wood = TX.planks([0.6, 1], true), stone = TX.cobbles([1.2, 1.6])
  return <group position={[0.15, 0, 1.3]} onClick={tap(onPick, { door: 'ml' })}>
    <mesh geometry={g.surround} position={[0, 0, 0.02]}><meshStandardMaterial map={stone} roughness={1} /></mesh>
    <mesh geometry={g.frame} position={[0, 0, 0.05]}><meshStandardMaterial color="#2a1a10" /></mesh>
    <mesh geometry={g.leaf} position={[0, 0.02, 0.08]}><meshStandardMaterial map={wood} color="#e08a40" roughness={0.75} emissive="#a04a10" emissiveIntensity={0.35} /></mesh>
    <mesh position={[0, 1.42, 0.09]}><planeGeometry args={[0.46, 0.34]} /><meshStandardMaterial ref={glass} color="#ffd690" emissive="#ffa040" emissiveIntensity={2.6} toneMapped={false} /></mesh>
    {[-0.08, 0.08].map(x => <mesh key={x} position={[x, 1.42, 0.1]}><boxGeometry args={[0.025, 0.34, 0.02]} /><meshStandardMaterial color="#5a3018" /></mesh>)}
    <mesh position={[0, 1.42, 0.1]}><boxGeometry args={[0.46, 0.025, 0.02]} /><meshStandardMaterial color="#5a3018" /></mesh>
    <mesh position={[0.3, 0.9, 0.12]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#c9a24a" metalness={0.9} roughness={0.3} /></mesh>
    <mesh receiveShadow position={[0, 0.05, 0.4]}><boxGeometry args={[1.3, 0.1, 0.55]} /><meshStandardMaterial map={TX.stones([1, 0.5])} color="#a59a8c" roughness={1} /></mesh>
    <group position={[0, 0, 0.05]}><Roots /></group>
    <pointLight ref={light} color="#ffa64d" intensity={9} distance={8} decay={2} position={[0, 1.6, 1.0]} />
  </group>
}
function rngp(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
function StoneWall() {
  const mesh = useMemo(() => {
    const r = rngp(11), d = new THREE.Object3D(), c = new THREE.Color(), pal = ['#a8957a', '#8f8c85', '#85715a', '#b3a283', '#77746c', '#bba98a', '#9a8a70']
    const a = [-3.7, 0.75], b = [-3.3, 3.0], e = [-0.8, 2.85]
    const P = t => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]] }
    const items = [], rows = [0.11, 0.3, 0.49, 0.67]
    rows.forEach((y, row) => { let t = (row % 2) * 0.03; while (t < 1) { const s = 0.75 + r() * 0.5; items.push([P(t), y, row, s]); t += 0.052 * s } })
    // flat cap stones on top
    for (let t = 0.01; t < 1; t += 0.06) items.push([P(t), 0.84, 4, 1.1 + r() * 0.3])
    const m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16, 1), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), items.length)
    items.forEach(([p, y, row, s], i) => { const q = P(Math.min(1, 0.001)), ang = 0
      d.position.set(p[0] + (r() - 0.5) * 0.04, y, p[1] + (r() - 0.5) * 0.04); d.rotation.set((r() - 0.5) * 0.4, r() * 6.28, (r() - 0.5) * 0.4)
      d.scale.set(1.15 * s, row === 4 ? 0.45 : 0.62 + r() * 0.15, 1.05 * s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); c.set(pal[Math.floor(r() * pal.length)]); c.offsetHSL(0, 0, (r() - 0.5) * 0.06); m.setColorAt(i, c) })
    m.castShadow = true; m.receiveShadow = true; return m
  }, [])
  return <primitive object={mesh} />
}
function Flagstones({ a = [0.15, 1.85], b = [0.5, 4.6], e = [2.6, 8.5], seed = 23 }) {
  const mesh = useMemo(() => {
    const r = rngp(seed), d = new THREE.Object3D(), c = new THREE.Color(), pal = ['#8e8a84', '#a09a90', '#7d7a74', '#9a8e7c', '#b0a898']
    const P = t => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]] }
    const items = []; for (let t = 0; t <= 1.001; t += 0.055) { const p = P(t), q = P(Math.min(1, t + 0.01)), dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; const wdt = 0.6 + t * 0.5; for (let k = -1; k <= 1; k++) items.push([p[0] + nx * k * wdt * 0.6 + (r() - 0.5) * 0.15, p[1] + nz * k * wdt * 0.6 + (r() - 0.5) * 0.15]) }
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.07, 7), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), items.length)
    items.forEach(([x, z], i) => { d.position.set(x, 0.035, z); d.rotation.set(0, r() * 6, 0); d.scale.set(0.22 + r() * 0.12, 1, 0.18 + r() * 0.1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); c.set(pal[Math.floor(r() * pal.length)]); m.setColorAt(i, c) })
    m.receiveShadow = true; return m
  }, [seed])
  return <primitive object={mesh} />
}
function Ivy({ spots }) {
  const mesh = useMemo(() => {
    const r = rngp(5), d = new THREE.Object3D(), c = new THREE.Color(), pts = []
    spots.forEach(([a, b, n, rad]) => { for (let i = 0; i < n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * rad, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * rad, a[2] + (b[2] - a[2]) * t + (r() - 0.3) * rad * 0.5]) } })
    const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), pts.length)
    pts.forEach((p, i) => { d.position.set(...p); d.rotation.set(r() * 3, r() * 3, r() * 3); d.scale.setScalar(0.7 + r() * 0.9); d.updateMatrix(); m.setMatrixAt(i, d.matrix); c.setHSL(0.27 + r() * 0.06, 0.45, 0.16 + r() * 0.1); m.setColorAt(i, c) })
    m.castShadow = true; return m
  }, [spots])
  return <primitive object={mesh} />
}

function AiPlate() { const t = TX.sign('Artificial intelligence'); return <meshStandardMaterial map={t} color={t ? '#ffffff' : '#5a3a22'} /> }
function Hut({ onPick }) {
  const sh = TX.orangeShingles([3, 2.6]), shU = TX.orangeShingles([1.3, 1.3]), shSmall = TX.orangeShingles([1.6, 1.2])
  const sl = TX.slate([1.2, 1.2]), slCone = TX.slate([7, 4]), cob = TX.cobbles([5, 3.6]), cobLow = TX.cobbles([2.2, 0.5])
  const planksO = TX.planks([1.4, 1.2], true)
  const T = [1.85, 0.5], TR = 1.0, TH = 4.4
  const onTower = (phi, y, rr = TR) => ({ position: [T[0] + Math.sin(phi) * (rr + 0.01), y, T[1] + Math.cos(phi) * (rr + 0.01)], rotation: [0, phi, 0] })
  return <group>
    <group onClick={tap(onPick, { k: 'ai' })}>
      {/* main body and its steep slate roof */}
      <mesh castShadow receiveShadow position={[0, 1.25, 0]}><boxGeometry args={[2.6, 2.5, 2.6]} /><meshStandardMaterial map={sh} color="#f0a868" roughness={0.9} /></mesh>
      <group position={[0, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}><Gable w={2.6} h={2.2} d={2.6} wallMap={shU} roofMap={sl} /></group>
      {/* tall pointed front gable */}
      <mesh castShadow receiveShadow position={[-0.5, 3.35, 0.8]}><boxGeometry args={[1.3, 1.9, 1.1]} /><meshStandardMaterial map={shSmall} color="#f0a868" roughness={0.9} /></mesh>
      <group position={[-0.5, 4.3, 0.8]}><Gable w={1.3} h={2.0} d={1.1} wallMap={shU} roofMap={sl} over={0.16} /></group>
      <mesh castShadow position={[-0.48, 6.45, 1.28]} rotation={[0.15, 0, -0.08]}><coneGeometry args={[0.2, 0.75, 6]} /><meshStandardMaterial map={sl} color="#8a8480" roughness={0.9} /></mesh>
      <Win w={0.48} h={0.7} bars={[1, 2]} position={[-0.5, 3.0, 1.36]} />
      {/* left wing: planked ground floor, shingled upper floor with an arched double window */}
      <mesh castShadow receiveShadow position={[-2.15, 1.05, 0.15]}><boxGeometry args={[1.8, 2.1, 2.2]} /><meshStandardMaterial map={planksO} color="#d98a4c" roughness={0.9} /></mesh>
      <mesh castShadow position={[-2.15, 2.15, 1.3]} rotation={[0.5, 0, 0]}><boxGeometry args={[2.05, 0.07, 0.6]} /><meshStandardMaterial map={sl} color="#9c9590" /></mesh>
      <mesh castShadow receiveShadow position={[-2.15, 2.85, 0.1]}><boxGeometry args={[1.55, 1.4, 1.9]} /><meshStandardMaterial map={shSmall} color="#f0a868" roughness={0.9} /></mesh>
      <group position={[-2.15, 3.55, 0.1]}><Gable w={1.55} h={0.75} d={1.9} wallMap={shU} roofMap={sl} over={0.22} /></group>
      <mesh castShadow position={[-2.15, 3.62, 1.12]} rotation={[0, 0, 0]}><torusGeometry args={[0.55, 0.07, 8, 20, Math.PI]} /><meshStandardMaterial color="#2a2420" /></mesh>
      <Win w={0.85} h={0.75} arch bars={[1, 2]} position={[-2.15, 2.55, 1.06]} />
      <Win w={0.42} h={0.62} bars={[1, 1]} position={[-2.65, 0.9, 1.26]} />
      <Win w={0.42} h={0.62} bars={[1, 1]} position={[-1.7, 0.9, 1.26]} />
      {/* round cobblestone tower with a tall crooked cone roof */}
      <mesh castShadow receiveShadow position={[T[0], TH / 2, T[1]]}><cylinderGeometry args={[TR, TR * 1.04, TH, 40]} /><meshStandardMaterial map={cob} bumpMap={cob} bumpScale={0.05} roughness={1} /></mesh>
      <mesh castShadow receiveShadow position={[T[0], 0.22, T[1]]}><cylinderGeometry args={[TR * 1.1, TR * 1.14, 0.44, 40]} /><meshStandardMaterial map={cobLow} roughness={1} /></mesh>
      <group position={[T[0], TH, T[1]]}><TowerRoof r={1.32} h={3.5} bend={0.45} map={slCone} /></group>
      <Win w={0.42} h={0.72} arch bars={[1, 2]} {...onTower(0.25, 3.0)} />
      <Win w={0.6} h={1.1} arch bars={[1, 3]} {...onTower(0.55, 0.62)} />
      <mesh castShadow position={onTower(0.55, 1.34, TR + 0.04).position} rotation={[0, 0.55, 0]}><torusGeometry args={[0.42, 0.1, 8, 20, Math.PI]} /><meshStandardMaterial map={cobLow} color="#b0a088" roughness={1} /></mesh>
      {/* chimney at the back, for the smoke */}
      <mesh castShadow position={[-1.0, 4.2, -0.75]} rotation={[0, 0, 0.05]}><boxGeometry args={[0.45, 1.6, 0.45]} /><meshStandardMaterial map={TX.stones([1, 2])} roughness={1} /></mesh>
      <Ivy spots={[[[-1.2, 0.1, 1.33], [-1.15, 2.6, 1.4], 26, 0.35], [[-1.05, 2.55, 1.4], [-0.6, 4.2, 1.42], 22, 0.3], [[0.85, 0.1, 1.4], [0.95, 1.6, 1.45], 16, 0.3], [[0.4, 2.55, 1.45], [1.0, 2.7, 1.5], 12, 0.25]]} />
    </group>
    <Door onPick={onPick} />
    {/* hanging nameplate over the door, like the other two houses */}
    <group position={[0.15, 0, 1.7]} onClick={tap(onPick, { door: 'ml' })}>
      <mesh position={[0, 2.9, 0]}><boxGeometry args={[2.0, 0.05, 0.05]} /><meshStandardMaterial color="#2a2a30" metalness={0.7} roughness={0.4} /></mesh>
      {[-0.7, 0.7].map(x => <mesh key={x} position={[x, 2.88, -0.2]}><boxGeometry args={[0.04, 0.04, 0.42]} /><meshStandardMaterial color="#2a2a30" metalness={0.7} roughness={0.4} /></mesh>)}
      <mesh castShadow position={[0, 2.62, 0]}><boxGeometry args={[1.84, 0.48, 0.05]} /><meshStandardMaterial color="#3a2414" /></mesh>
      <mesh position={[0, 2.62, 0.03]}><planeGeometry args={[1.76, 0.44]} /><AiPlate /></mesh>
    </group>
    <StoneWall />
    <Flagstones />
    <WindowGlow />
    <Smoke />
  </group>
}

// The System design house: a stone workshop with a slate roof, a glowing door, a gear on the gable and a hanging sign.
function SDHouse({ onPick, h = HOUSE, door = 'sd', title = 'System design', dsa = false }) {
  const stone = dsa ? TX.planks([2, 2]) : TX.cobbles([2.6, 2.2]), stoneS = TX.cobbles([1.4, 1.4]), sl = dsa ? TX.orangeShingles([1.6, 1.4]) : TX.slate([1.2, 1.2]), wood = TX.planks([0.6, 1], true), board = TX.sign(title)
  const glowC = dsa ? '#ffc47a' : '#bfe8ff', glowE = dsa ? '#ff9a3a' : '#5ab8ff', frame = dsa ? '#8a4a24' : '#5a7a96'
  const glass = useRef(), light = useRef(), gear = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime, f = 0.85 + 0.15 * Math.sin(t * 8) * Math.sin(t * 4.7)
    if (glass.current) glass.current.emissiveIntensity = 2.4 * f; if (light.current) light.current.intensity = 8 * f; if (gear.current) gear.current.rotation.z = t * 0.25 })
  const g = useMemo(() => ({ surround: new THREE.ShapeGeometry(archShape(1.4, 2.35), 20), frame: new THREE.ShapeGeometry(archShape(0.98, 1.95), 20), leaf: new THREE.ShapeGeometry(archShape(0.84, 1.86), 20) }), [])
  return <group position={h.pos} rotation={[0, h.rotY, 0]} onClick={tap(onPick, { door })}>
    {/* main stone body and steep slate roof, gable to the front */}
    <mesh castShadow receiveShadow position={[0, 1.35, 0]}><boxGeometry args={[3.4, 2.7, 2.8]} /><meshStandardMaterial map={stone} bumpMap={stone} bumpScale={0.05} color={dsa ? "#e0a070" : "#d8d0c2"} roughness={1} /></mesh>
    <group position={[0, 2.7, 0]}><Gable w={3.4} h={1.9} d={2.8} wallMap={dsa ? stone : stoneS} wallColor={dsa ? "#e8a868" : "#cfc6b6"} roofMap={sl} over={0.22} /></group>
    {/* workshop wing on the right with a lean-to roof */}
    <mesh castShadow receiveShadow position={[2.35, 0.95, -0.2]}><boxGeometry args={[1.5, 1.9, 2.2]} /><meshStandardMaterial map={stoneS} color="#c9c0b0" roughness={1} /></mesh>
    <mesh castShadow position={[2.4, 2.05, -0.2]} rotation={[0, 0, -0.32]}><boxGeometry args={[1.8, 0.08, 2.5]} /><meshStandardMaterial map={sl} color="#9c9590" /></mesh>
    <Win w={0.5} h={0.6} bars={[1, 1]} frame={frame} position={[2.35, 0.75, 0.92]} />
    {/* chimney */}
    <mesh castShadow position={[-1.1, 4.1, -0.7]}><boxGeometry args={[0.5, 1.7, 0.5]} /><meshStandardMaterial map={TX.stones([1, 2])} roughness={1} /></mesh>
    {/* windows either side of the door, and a round one in the gable */}
    <Win w={0.55} h={0.8} bars={[1, 2]} frame={frame} position={[-1.05, 1.15, 1.41]} />
    <Win w={0.55} h={0.8} bars={[1, 2]} frame={frame} position={[1.05, 1.15, 1.41]} />
    {/* a glowing binary tree on the DSA gable, a turning gear on the System design one */}
    {dsa ? <group position={[0, 3.3, 1.43]}>
      {[[0, 0.36], [-0.32, -0.04], [0.32, -0.04], [-0.48, -0.42], [-0.16, -0.42], [0.16, -0.42], [0.48, -0.42]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.02]}><sphereGeometry args={[0.075, 14, 10]} /><meshStandardMaterial color="#ffd58a" emissive="#ffa040" emissiveIntensity={2} toneMapped={false} /></mesh>)}
      {[[0, 0.36, -0.32, -0.04], [0, 0.36, 0.32, -0.04], [-0.32, -0.04, -0.48, -0.42], [-0.32, -0.04, -0.16, -0.42], [0.32, -0.04, 0.16, -0.42], [0.32, -0.04, 0.48, -0.42]].map(([a, b, c, d], i) => <mesh key={i} position={[(a + c) / 2, (b + d) / 2, 0]} rotation={[0, 0, Math.atan2(d - b, c - a)]}><boxGeometry args={[Math.hypot(c - a, d - b), 0.025, 0.02]} /><meshStandardMaterial color="#ffd58a" emissive="#c06a20" emissiveIntensity={1} /></mesh>)}
    </group> : <group ref={gear} position={[0, 3.35, 1.43]}>
      <mesh><torusGeometry args={[0.34, 0.07, 10, 28]} /><meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.35} emissive="#5a3a10" emissiveIntensity={0.5} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 0.44, Math.sin(i * Math.PI / 4) * 0.44, 0]} rotation={[0, 0, i * Math.PI / 4]}><boxGeometry args={[0.14, 0.12, 0.1]} /><meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.35} /></mesh>)}
      <mesh><circleGeometry args={[0.26, 24]} /><meshStandardMaterial color="#7fc8ff" emissive="#4aa0e0" emissiveIntensity={1.6} toneMapped={false} /></mesh>
    </group>}
    {/* arched glowing door */}
    <group position={[0, 0, 1.41]}>
      <mesh geometry={g.surround} position={[0, 0, 0.01]}><meshStandardMaterial map={stoneS} color="#a8a094" roughness={1} /></mesh>
      <mesh geometry={g.frame} position={[0, 0, 0.03]}><meshStandardMaterial color="#1e1610" /></mesh>
      <mesh geometry={g.leaf} position={[0, 0.02, 0.05]}><meshStandardMaterial map={wood} color={dsa ? "#e08a40" : "#8fb6d6"} roughness={0.75} emissive={dsa ? "#a04a10" : "#1a4a70"} emissiveIntensity={0.4} /></mesh>
      <mesh position={[0, 1.4, 0.06]}><planeGeometry args={[0.44, 0.32]} /><meshStandardMaterial ref={glass} color={glowC} emissive={glowE} emissiveIntensity={2.4} toneMapped={false} /></mesh>
      <mesh position={[0.28, 0.9, 0.09]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#c9a24a" metalness={0.9} roughness={0.3} /></mesh>
      <mesh receiveShadow position={[0, 0.05, 0.35]}><boxGeometry args={[1.3, 0.1, 0.5]} /><meshStandardMaterial map={TX.stones([1, 0.5])} color="#a59a8c" roughness={1} /></mesh>
      <pointLight ref={light} color={dsa ? "#ffb060" : "#8fd0ff"} intensity={8} distance={8} decay={2} position={[0, 1.6, 1.0]} />
    </group>
    {/* hanging sign on an iron bracket by the door */}
    <mesh position={[0, 2.45, 1.62]}><boxGeometry args={[1.7, 0.05, 0.05]} /><meshStandardMaterial color="#2a2a30" metalness={0.7} roughness={0.4} /></mesh>
    <group position={[0, 2.18, 1.62]}>
      <mesh castShadow><boxGeometry args={[1.5, 0.4, 0.05]} /><meshStandardMaterial color="#3a2414" /></mesh>
      <mesh position={[0, 0, 0.03]}><planeGeometry args={[1.44, 0.36]} /><meshStandardMaterial map={board} color={board ? '#ffffff' : '#5a3a22'} /></mesh>
    </group>
  </group>
}

export function Outside({ layout, onPick }) {
  const g = TX.grass([18, 18])
  return <group>
    <color attach="background" args={['#07121a']} />
    <fogExp2 attach="fog" args={['#0b1a1e', 0.032]} />
    <Environment files={HDRI.outside} environmentIntensity={0.6} />
    <hemisphereLight args={['#8fa8d0', '#1a1a12', 0.35]} />
    <directionalLight color="#b8c8ff" intensity={0.55} position={[10, 6, 14]} />
    <directionalLight castShadow color="#a9c0ff" intensity={1.5} position={[-8, 16, 4]} shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0004} />
    <mesh position={[-34, 30, -55]}><sphereGeometry args={[2.2, 24, 16]} /><meshBasicMaterial color="#f6f0c8" fog={false} toneMapped={false} /></mesh>
    <Stars radius={90} depth={20} count={1500} factor={3} fade speed={0.6} />
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[70, 64]} /><meshStandardMaterial map={g} color={g ? '#ffffff' : '#1c2f1f'} roughness={1} /></mesh>
    <Forest />
    <Willow />
    <Hut onPick={onPick} />
    <SDHouse onPick={onPick} />
    <SDHouse onPick={onPick} h={HOUSE2} door="dsa" title="DSA" dsa />
    <Flagstones a={[2.4, 2.3]} b={[7.6, 0.4]} e={HOUSE.front} seed={41} />
    <Flagstones a={[-0.9, 3.5]} b={[-6.5, 6.2]} e={HOUSE2.front} seed={57} />
    {layout.lanterns.map(l => <group key={l.k} position={l.pos} onClick={tap(onPick, { k: l.k })}><Lantern i={l.i || 0} /><Signpost text={l.name} col={l.mine ? '#ffffff' : reg('ai').col} out={[l.pos[0], l.pos[2]]} /></group>)}
    <Fireflies count={70} area={[18, 3, 18]} y={1.6} color="#dfff8a" size={0.16} />
  </group>
}

/* ---------------- inside rooms ---------------- */
// A low wooden rack under the ML room's window for the big prerequisite books. It stays below the sill so
// the window is fully visible, and its "Pre Requisite" sign is a plaque on the front.
function Rack() {
  const wood = TX.planks([1, 1], true), board = TX.sign('Pre Requisite')
  const m = <meshStandardMaterial map={wood} color="#8a6040" roughness={0.85} />
  return <group position={RACK.pos} rotation={[0, RACK.rotY, 0]}>
    {[-0.98, 0.98].map(x => <mesh key={x} castShadow receiveShadow position={[x, 0.7, -0.05]}><boxGeometry args={[0.1, 1.4, 0.12]} />{m}</mesh>)}
    <mesh castShadow receiveShadow position={[0, 0.95, -0.17]} rotation={[-0.1, 0, 0]}><boxGeometry args={[1.86, 0.8, 0.05]} />{m}</mesh>
    <mesh castShadow receiveShadow position={[0, RACK.ledge - 0.03, 0.02]}><boxGeometry args={[1.86, 0.06, 0.42]} />{m}</mesh>
    <mesh castShadow position={[0, RACK.ledge + 0.03, 0.21]}><boxGeometry args={[1.86, 0.06, 0.04]} />{m}</mesh>
    <mesh castShadow receiveShadow position={[0, 0.06, 0]}><boxGeometry args={[2.1, 0.12, 0.6]} />{m}</mesh>
    <mesh castShadow position={[0, 0.29, 0.25]}><boxGeometry args={[1.36, 0.36, 0.04]} /><meshStandardMaterial color="#3a2414" roughness={0.9} /></mesh>
    <mesh position={[0, 0.29, 0.272]}><planeGeometry args={[1.28, 0.32]} /><meshStandardMaterial map={board} color={board ? '#ffffff' : '#5a3a22'} roughness={0.8} /></mesh>
    <pointLight color="#ffd9a0" intensity={3} distance={3.5} decay={2} position={[0, 1.2, 1.0]} />
  </group>
}
const COVERS = { Python: ['#2f5f8f', '#ffd75a', '#ffd75a'], SQL: ['#7a2f2a', '#f3e2b8', '#e0a040'] }
// A big book standing on the rack's ledge, leaning back, cover facing out.
function BigBook({ title, col, phase }) {
  const [bg, fg, band] = COVERS[title] || ['#3a4a2a', '#f3e2b8', '#c9a050'], cover = TX.bookCover(title, bg, fg, band)
  const W = 0.74, H = 0.98, T = 0.17
  return <group rotation={[-0.1, 0, 0]}>
    <mesh castShadow receiveShadow position={[0, H / 2, -0.02]}><boxGeometry args={[W, H, T]} /><meshStandardMaterial color={bg} roughness={0.7} /></mesh>
    <mesh castShadow position={[0.012, H / 2, -0.02]}><boxGeometry args={[W - 0.03, H - 0.04, T - 0.03]} /><meshStandardMaterial color="#efe6cf" roughness={0.95} /></mesh>
    <mesh position={[0, H / 2, T / 2 - 0.02 + 0.002]}><planeGeometry args={[W, H]} /><meshStandardMaterial map={cover} color={cover ? '#ffffff' : bg} roughness={0.65} /></mesh>
    <mesh position={[0, H + 0.04, -0.02]}><boxGeometry args={[0.16, 0.02, 0.06]} /><Glow color={col} phase={phase} /></mesh>
  </group>
}

function Fire({ x, z }) {
  const fl = useRef(), fs = useRef([])
  const flame = TX.flame()
  useFrame(({ clock }) => { const t = clock.elapsedTime; if (fl.current) fl.current.intensity = 22 + 6 * Math.sin(t * 10) + 4 * Math.sin(t * 23.7); fs.current.forEach((f, i) => { if (f) f.scale.set(1 + 0.08 * Math.sin(t * 13 + i), 1 + 0.25 * Math.sin(t * 9 + i * 1.7) + 0.1 * Math.sin(t * 23 + i), 1) }) })
  return <group position={[x, 0, z]}>
    {[[-0.18, 0.85, 0.5], [0.18, 0.7, 0.45], [0, 1.0, 0.6]].map(([ox, h, w], i) => <Billboard key={i} position={[ox, 0.25 + h / 2, 0.6]} lockX lockZ>
      <mesh ref={el => fs.current[i] = el}><planeGeometry args={[w, h]} /><meshBasicMaterial map={flame} color={flame ? '#ffffff' : '#ff8a2a'} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
    </Billboard>)}
    <Model url={A.coals} height={0.45} position={[0, 0.02, 0.6]} />
    <pointLight ref={fl} castShadow color="#ff8a3d" intensity={22} distance={14} decay={2} position={[0, 0.9, 1.3]} shadow-mapSize={[512, 512]} shadow-bias={-0.002} />
    <group position={[0, 0.9, 0.6]}><Fireflies count={24} area={[0.6, 1.4, 0.3]} y={0.2} color="#ffb060" size={0.06} speed={1.2} rise={1} /></group>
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
  const l = useRef()
  useFrame(({ clock }) => { const t = clock.elapsedTime; if (l.current) l.current.intensity = 2.2 * (1 + 0.2 * Math.sin(t * 14 + i * 2) + 0.08 * Math.sin(t * 31 + i)) })
  return <group position={pos}>
    <Model url={A.candle} height={0.45} />
    <pointLight ref={l} color="#ffc070" intensity={2.2} distance={4} decay={2} position={[0, 0.4, 0]} />
  </group>
}

// A small carved signpost staked in the ground beside a lantern, a little further out and to its side.
// The board turns about its stake to face you, so the name stays readable from any side.
function Signpost({ text, col, out }) {
  const l = Math.hypot(out[0], out[1]) || 1, ox = out[0] / l, oz = out[1] / l, px = ox * 0.55 - oz * 0.55, pz = oz * 0.55 + ox * 0.55
  const t = TX.tag(text, col), [tw, th] = TX.tagSize(text), s = 0.3, w = tw / 128 * s, h = th / 128 * s, wood = TX.planks([0.3, 1], true)
  // the stake stops at the board's bottom edge, so it never covers the name
  const y = 0.85, stake = y - (h + 0.06) / 2
  return <group position={[px, 0, pz]}>
    <mesh castShadow position={[0, stake / 2, 0]}><boxGeometry args={[0.05, stake, 0.05]} /><meshStandardMaterial map={wood} color="#7a5232" roughness={1} /></mesh>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.1, 10]} /><meshStandardMaterial color="#2c2418" roughness={1} /></mesh>
    <Billboard position={[0, y, 0]} lockX lockZ>
      <mesh castShadow position={[0, 0, -0.03]}><boxGeometry args={[w + 0.06, h + 0.06, 0.04]} /><meshStandardMaterial map={wood} color="#5a3a22" roughness={0.95} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={t} color={t ? '#ffffff' : '#5a3a22'} roughness={0.85} emissive="#ffffff" emissiveMap={t} emissiveIntensity={0.25} /></mesh>
    </Billboard>
  </group>
}

// a wooden name tag; tapping it does what tapping its object does
function NameTag({ text, col, position, rotation = [-0.25, 0, 0], size = 0.3 }) {
  const t = TX.tag(text, col), [tw, th] = TX.tagSize(text), w = tw / 128 * size, hh = th / 128 * size
  return <group position={position} rotation={rotation}>
    <mesh position={[0, -hh / 2 + size / 2, 0]}><planeGeometry args={[w, hh]} /><meshStandardMaterial map={t} color={t ? '#ffffff' : '#5a3a22'} roughness={0.85} emissive="#ffffff" emissiveMap={t} emissiveIntensity={0.18} /></mesh>
  </group>
}
// where each kind of object wears its tag, in the object's own frame (its front faces +z)
const tagAt = (o, isML) => o.kind === 'cauldron' ? [0, 0.18, 0.95] : o.kind === 'tablets' ? [0, 0.18, 0.62] : o.kind === 'rune' ? [0, -0.2, 0.2]
  : o.ex ? [0, -0.18, 0.25] : o.pos[1] < 0.2 ? [0, 0.2, 0.45] : [0, -0.2, 0.24]
const label = (text, n) => n ? text + '  (' + n + ')' : text

// Entrance hall of the System design house: three numbered doors on the back wall and a sign above them.
function HallDoors({ id, W, D, onPick }) {
  const board = TX.sign(reg(id).name)
  return <group>
    {reg(id).doors.map((rid, n) => { const x = HALL_DOORS[n], c = reg(rid).col, num = TX.numeral(reg(rid).num)
      return <group key={rid} onClick={tap(onPick, { door: rid })}>
        <mesh castShadow position={[x, 1.6, -D / 2 + 0.1]}><boxGeometry args={[2, 3.2, 0.2]} /><meshStandardMaterial color="#2a1b12" /></mesh>
        <mesh position={[x, 1.5, -D / 2 + 0.21]}><boxGeometry args={[1.7, 2.9, 0.05]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.35} roughness={0.6} /></mesh>
        <mesh position={[x, 3.0, -D / 2 + 0.25]}><planeGeometry args={[0.42, 0.42]} /><meshStandardMaterial map={num} color={num ? '#ffffff' : '#5a3a22'} /></mesh>
        <NameTag text={reg(rid).name} col={c} position={[x, 3.5, -D / 2 + 0.25]} rotation={[0, 0, 0]} size={0.34} />
        <pointLight color={c} intensity={5} distance={6} decay={2} position={[x, 1.6, -D / 2 + 1.2]} />
      </group> })}
    {id === 'dsa' ? <QuestBoard W={W} onPick={onPick} /> : <>
    <mesh position={[0, 4.55, -D / 2 + 0.06]}><boxGeometry args={[3.3, 0.8, 0.06]} /><meshStandardMaterial color="#3a2414" /></mesh>
    <mesh position={[0, 4.55, -D / 2 + 0.1]}><planeGeometry args={[3.2, 0.8]} /><meshStandardMaterial map={board} color={board ? '#ffffff' : '#5a3a22'} /></mesh></>}
  </group>
}
// the practice quest board on the left wall of the DSA hall: its name across the top, parchment notes pinned below it; tapping it opens the topic list
function QuestBoard({ W, onPick }) {
  const z = 0
  return <group position={[-W / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} onClick={tap(onPick, { quest: true })}>
    <mesh castShadow position={[0, 4.55, z + 0.08]}><boxGeometry args={[7.2, 1.9, 0.1]} /><meshStandardMaterial color="#3a2414" /></mesh>
    <mesh position={[0, 4.5, z + 0.14]}><planeGeometry args={[6.9, 1.6]} /><meshStandardMaterial color="#9a6e44" roughness={1} /></mesh>
    {Array.from({ length: 17 }, (_, i) => { const c = i % 9, rr = Math.floor(i / 9), x = -3.0 + c * 0.75 + rr * 0.37, y = 4.55 - rr * 0.6
      return <group key={i} position={[x, y, z + 0.16]} rotation={[0, 0, ((i * 37) % 9 - 4) * 0.025]}>
        <mesh><planeGeometry args={[0.56, 0.46]} /><meshStandardMaterial color="#efe2bf" roughness={0.95} /></mesh>
        <mesh position={[0, 0.17, 0.01]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#c0392b" /></mesh>
        {[0.04, -0.06, -0.15].map(yy => <mesh key={yy} position={[0, yy, 0.005]}><planeGeometry args={[0.38, 0.025]} /><meshBasicMaterial color="#7a6040" /></mesh>)}
      </group> })}
    <NameTag text="Practice board: SDE sheet" col="#c0392b" position={[0, 5.05, z + 0.2]} rotation={[0, 0, 0]} size={0.3} />
    <pointLight color="#ffd9a0" intensity={4} distance={6} decay={2} position={[0, 4.4, z + 1.6]} />
  </group>
}
// LLD room: group signs over the potion shelves and the build-examples bookcase on the back wall.
function LldWalls({ W, D, shelfY }) {
  const wood = TX.planks([2, 1], true), bz = -D / 2
  const m = <meshStandardMaterial map={wood} color="#7a5638" roughness={0.9} />
  const sign = (text, x, y, z, ry, w = 1.4) => { const t = TX.sign(text); return <group key={text} position={[x, y, z]} rotation={[0, ry, 0]}>
    <mesh><boxGeometry args={[w + 0.06, w / 4 + 0.06, 0.04]} /><meshStandardMaterial color="#2a180c" /></mesh>
    <mesh position={[0, 0, 0.025]}><planeGeometry args={[w, w / 4]} /><meshStandardMaterial map={t} color={t ? '#ffffff' : '#5a3a22'} /></mesh></group> }
  const lx = -W / 2 + 0.03, rx = W / 2 - 0.03
  return <group>
    {sign('Creational', lx, shelfY[1] + 1.2, 0.5, Math.PI / 2)}
    {sign('Structural', lx, shelfY[0] + 1.1, 0.5, Math.PI / 2, 1.1)}
    {sign('Behavioural', rx, shelfY[1] + 1.2, 0.5, -Math.PI / 2)}
    {/* bookcase for the build examples */}
    <mesh receiveShadow position={[0, 1.6, bz + 0.08]}><boxGeometry args={[9.4, 3.2, 0.06]} />{m}</mesh>
    {[-4.7, -2.3, 0, 2.3, 4.7].map(x => <mesh key={x} castShadow receiveShadow position={[x, 1.6, bz + 0.35]}><boxGeometry args={[0.1, 3.2, 0.55]} />{m}</mesh>)}
    {EX_ROWS.map(y => <mesh key={y} castShadow receiveShadow position={[0, y, bz + 0.38]}><boxGeometry args={[9.4, 0.06, 0.55]} />{m}</mesh>)}
    <mesh castShadow position={[0, 3.2, bz + 0.38]}><boxGeometry args={[9.6, 0.1, 0.6]} />{m}</mesh>
    {sign('Build examples', 0, 3.75, bz + 0.12, 0, 2.6)}
  </group>
}

// the Patterns room's back wall: a raised panel of dark stone that holds the rune stones
function RuneWall({ D }) {
  const st = TX.stones([3, 1.4]), z = -D / 2
  return <group>
    <mesh receiveShadow position={[0, 2.25, z + 0.08]}><boxGeometry args={[9.2, 3.9, 0.14]} /><meshStandardMaterial map={st} color="#7a7a80" roughness={1} /></mesh>
    {(() => { const t = TX.sign('Patterns'); return <mesh position={[0, 4.6, z + 0.17]}><planeGeometry args={[2.4, 0.6]} /><meshStandardMaterial map={t} color={t ? '#ffffff' : '#5a3a22'} /></mesh> })()}
  </group>
}

export function Room({ layout, onPick, count = () => 0 }) {
  const { id, r, small, next, isML, W, D, H, shelfY, objects, sideDoors } = layout
  const sd = !!r.house, hall = !!r.doors, lld = id === 'lld', pat = id === 'pat', fire = !hall && !lld && !pat
  const wall = sd ? TX.stones([4, 2]) : TX.planks([3, 2]), floor = TX.stones([W / 3, D / 3]), brick = TX.stones([1, 1]), sky = TX.skyView()
  const bz = -D / 2, fx = small ? -1.7 : -3.8, wx = small ? 1.9 : 3.8
  const cx = W / 2 - 1.4, cz = D / 2 - 2.6
  const shZ = isML ? 4.4 : small ? 0 : 0.5, shL = isML ? 2.8 : small ? D - 3.5 : D - 4.6
  const books = small ? [] : [-1, 1].map(s => [s * (W / 2 - 0.5), 0, -D / 2 + 1.45, s])
  const jars = useMemo(() => { if (lld) return []; const jc = ['#7dffb0', '#ffb46b', '#8fd0ff', '#e0c070', '#b48fff', '#9a7a5a'], o = []; [-1, 1].forEach(s => shelfY.forEach((y, yi) => { for (let k = 0; k < (isML ? 3 : 7); k++) o.push({ p: [s * (W / 2 - 0.12), y + 0.13, (isML ? 3.2 : small ? -D / 2 + 2.2 : -D / 2 + 2.9) + k * (isML ? 0.9 : 1.45) + 0.5], h: 0.18 + (k % 3) * 0.06, c: jc[(k + yi * 2 + (s > 0 ? 3 : 0)) % jc.length] }) })); return o }, [W, D, isML, shelfY, lld])
  const heart = useRef()
  useFrame(({ clock }) => { if (heart.current) heart.current.rotation.y = clock.elapsedTime / 2.6 })
  return <group>
    <color attach="background" args={['#0b1420']} />
    <Environment files={HDRI.inside} environmentIntensity={0.12} />
    <hemisphereLight args={['#ffe2c0', '#1a100a', 0.2]} />
    <pointLight color="#ffc98a" intensity={8} distance={22} decay={2} position={[0, H - 1.2, 1]} />
    {/* walls, floor, beams */}
    <mesh receiveShadow position={[0, H / 2, 0]}><boxGeometry args={[W, H, D]} /><meshStandardMaterial map={wall} bumpMap={wall} bumpScale={0.04} color={new THREE.Color(r.wall).lerp(new THREE.Color('#ffffff'), 0.5)} roughness={0.92} side={THREE.BackSide} /></mesh>
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><planeGeometry args={[W - 0.02, D - 0.02]} /><meshStandardMaterial map={floor} bumpMap={floor} bumpScale={0.05} color="#c9b8a8" roughness={0.95} /></mesh>
    {Array.from({ length: Math.floor((D - 4) / 2.5) + 1 }, (_, i) => <mesh key={i} castShadow position={[0, H - 0.15, -D / 2 + 2 + i * 2.5]}><boxGeometry args={[W, 0.28, 0.32]} /><meshStandardMaterial map={wall} color="#5a3f2a" roughness={1} /></mesh>)}
    {fire && <>
    {/* fireplace */}
    <mesh castShadow receiveShadow position={[fx, 1.15, bz + 0.4]}><boxGeometry args={[2.3, 2.3, 0.8]} /><meshStandardMaterial map={brick} bumpMap={brick} bumpScale={0.05} color="#d8cfc4" roughness={1} /></mesh>
    <mesh position={[fx, 0.62, bz + 0.81]}><boxGeometry args={[1.25, 1.15, 0.02]} /><meshBasicMaterial color="#120804" /></mesh>
    <mesh castShadow position={[fx, 2.36, bz + 0.5]}><boxGeometry args={[2.7, 0.16, 1]} /><meshStandardMaterial map={wall} color="#4a301e" roughness={0.9} /></mesh>
    <mesh castShadow position={[fx, 2.44 + (H - 2.44) / 2, bz + 0.3]}><boxGeometry args={[1.1, H - 2.44, 0.6]} /><meshStandardMaterial map={brick} color="#cfc4b8" roughness={1} /></mesh>
    <mesh receiveShadow position={[fx, 0.06, bz + 0.95]}><boxGeometry args={[2.6, 0.12, 1.3]} /><meshStandardMaterial map={brick} color="#bfb4a8" roughness={1} /></mesh>
    {['#7dffb0', '#ffb46b', '#8fd0ff', '#ff8fd0', '#d8ff7a'].map((c, i) => <mesh key={c} position={[fx - 1 + i * 0.5, 2.6, bz + 0.55]}><cylinderGeometry args={[0.08, 0.1, 0.3, 10]} /><Glow color={c} phase={i} strength={1.4} opacity={0.85} /></mesh>)}
    <Fire x={fx} z={bz} />
    {isML && <Cat x={fx + 1.1} z={bz + 1.5} />}
    {isML && <Rack />}
    {/* window with moonlight */}
    <mesh position={[wx, 2.5, bz + 0.03]}><planeGeometry args={[1.9, 1.6]} /><meshBasicMaterial map={sky} color={sky ? '#ffffff' : '#1d4a55'} toneMapped={false} /></mesh>
    {[0.8, 0, -0.8].map(oy => <mesh key={oy} castShadow position={[wx, 2.5 + oy, bz + 0.06]}><boxGeometry args={[2.1, 0.12, 0.1]} /><meshStandardMaterial color="#3b2616" /></mesh>)}
    {[-1, 0, 1].map(o => <mesh key={o} castShadow position={[wx + o * 0.98, 2.5, bz + 0.06]}><boxGeometry args={[0.12, 1.72, 0.1]} /><meshStandardMaterial color="#3b2616" /></mesh>)}
    <mesh castShadow position={[wx, 1.62, bz + 0.22]}><boxGeometry args={[2.3, 0.1, 0.45]} /><meshStandardMaterial map={wall} color="#4a301e" /></mesh>
    <spotLight color="#8fc2e6" intensity={14} distance={9} angle={0.6} penumbra={0.8} decay={2} position={[wx, 2.6, bz + 0.2]} target-position={[wx * 0.4, 0, bz + 4]} />
    </>}
    {hall && <HallDoors id={id} W={W} D={D} onPick={onPick} />}
    {pat && <RuneWall D={D} />}
    {lld && <LldWalls W={W} D={D} shelfY={shelfY} />}
    {sd && !fire && <pointLight color="#ffd9a0" intensity={10} distance={14} decay={2} position={[0, 3.2, bz + 3]} />}
    <Fireflies count={60} area={[W - 1, H - 1, D - 1]} y={H / 2} color="#ffe6b0" size={0.04} speed={0.15} />
    <Herbs W={W} D={D} H={H} small={small} />
    {jars.map((j, i) => <mesh key={i} position={j.p}><cylinderGeometry args={[0.06, 0.07, j.h, 8]} /><meshStandardMaterial color={j.c} emissive={j.c} emissiveIntensity={0.35} transparent opacity={0.85} roughness={0.2} /></mesh>)}
    {[-1, 1].flatMap(s => shelfY.map(y => <mesh key={s + '' + y} castShadow receiveShadow position={[s * (W / 2 - 0.3), y, shZ]}><boxGeometry args={[0.55, 0.08, shL]} /><meshStandardMaterial map={wall} color="#7a5638" roughness={0.9} /></mesh>))}
    {(fire ? [[fx - 0.95, 2.44, bz + 0.55], [fx + 0.95, 2.44, bz + 0.55], [wx - 0.8, 1.67, bz + 0.25], [wx + 0.8, 1.67, bz + 0.25]] : lld ? [[-4.3, 3.25, bz + 0.45], [4.3, 3.25, bz + 0.45]] : [[-1.8, 3.4, bz + 0.3], [1.8, 3.4, bz + 0.3]]).map((p, i) => <Candle key={i} i={i} pos={p} />)}
    {books.map(([x, y, z, s]) => <Model key={s} url={A.bookshelf} height={2.3} position={[x, y, z]} rotation={[0, -s * Math.PI / 2, 0]} />)}
    {/* side doors (Machine learning room) */}
    {sideDoors.map(d => <group key={d.to} onClick={tap(onPick, { door: d.to })}>
      <mesh castShadow position={[d.s * (W / 2 - 0.1), 1.25, d.z]}><boxGeometry args={[0.2, 2.5, 1.5]} /><meshStandardMaterial color="#2a1b12" /></mesh>
      <mesh position={[d.s * (W / 2 - 0.2), 1.15, d.z]}><boxGeometry args={[0.1, 2.2, 1.2]} /><meshStandardMaterial color={d.col} emissive={d.col} emissiveIntensity={0.3} roughness={0.6} /></mesh>
      <NameTag text={d.name} col={d.col} position={[d.s * (W / 2 - 0.26), 2.72, d.z]} rotation={[0, -d.s * Math.PI / 2, 0]} size={0.3} />
    </group>)}
    {/* door onward, or the heart */}
    {next && <group onClick={tap(onPick, { door: next })}>
      <mesh castShadow position={[0, 1.6, -D / 2 + 0.1]}><boxGeometry args={[2, 3.2, 0.2]} /><meshStandardMaterial color="#2a1b12" /></mesh>
      <mesh position={[0, 1.5, -D / 2 + 0.21]}><boxGeometry args={[1.7, 2.9, 0.05]} /><meshStandardMaterial color={reg(next).col} emissive={reg(next).col} emissiveIntensity={0.35} roughness={0.6} /></mesh>
      <pointLight color={reg(next).col} intensity={6} distance={7} decay={2} position={[0, 1.6, -D / 2 + 1.2]} />
      <NameTag text={'Into ' + reg(next).name} col={reg(next).col} position={[0, 3.5, -D / 2 + 0.25]} rotation={[0, 0, 0]} size={0.36} />
    </group>}
    {id === 'agent' && <group ref={heart} position={[0, 2.6, -3.5]} onClick={tap(onPick, { k: id })}>
      <mesh castShadow><icosahedronGeometry args={[0.9, 2]} /><Glow color={r.col} strength={2} /></mesh>
      <mesh><torusGeometry args={[1.4, 0.04, 8, 48]} /><meshStandardMaterial color="#ffd27a" emissive="#b38a2e" emissiveIntensity={0.4} metalness={0.8} roughness={0.35} /></mesh>
      <pointLight color={r.col} intensity={10} distance={9} decay={2} />
    </group>}
    {id === 'agent' && <group onClick={tap(onPick, { k: id })}><NameTag text={label('The heart of agentic AI', count(id))} col={r.col} position={[0, 1.15, -2.2]} rotation={[0, 0, 0]} size={0.24} /></group>}
    {/* the learning objects */}
    {objects.map(o => <group key={o.k} position={o.pos} rotation={[0, o.rotY, 0]} onClick={tap(onPick, { k: o.k })}>
      {o.kind === 'cauldron' ? <Model url={A.cauldron} height={1.05} /> : o.kind === 'bigbook' ? <BigBook title={o.name} col={r.col} phase={o.i} /> : <Shape kind={o.kind} col={o.mine ? '#ffffff' : o.col || r.col} phase={o.i} />}
      {o.kind === 'bigbook' ? (count(o.k) ? <NameTag text={count(o.k) + ' notes'} col={r.col} position={[0, -0.12, 0.25]} size={0.13} /> : null) : <NameTag text={label(o.name, count(o.k))} col={o.mine ? '#ffffff' : o.col || r.col} position={tagAt(o, isML)} size={0.3} />}
    </group>)}
  </group>
}

useGLTF.preload(A.lantern); useGLTF.preload(A.candle); useGLTF.preload(A.coals); useGLTF.preload(A.cauldron); useGLTF.preload(A.bookshelf)
