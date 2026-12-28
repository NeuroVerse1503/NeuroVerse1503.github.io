import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, SoftShadows } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { reg, sub, slug, SUBS, ROOMS, SDE_URL, SDE_TOPICS, hallOf, doorsOf, roomKey, parentOf, targets, createStore } from './notes.js'
import { Outside, Room, layoutOutside, layoutRoom } from './scenes.jsx'
import MusicBox from './music.jsx'

const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const mobile = typeof innerWidth === 'number' && innerWidth < 700

function CamRig({ cam, sceneKey }) {
  const { camera, controls } = useThree()
  useEffect(() => {
    if (!controls) return
    const q = new URLSearchParams(location.search), qc = q.get('cam'), qt = q.get('look')
    const ph = cam.phone && innerWidth < 600 ? cam.phone : 1; camera.position.set(...(qc ? qc.split(',').map(Number) : cam.pos.map((v, i) => cam.target[i] + (v - cam.target[i]) * ph))); controls.target.set(...(qt ? qt.split(',').map(Number) : cam.target))
    controls.minDistance = cam.min; controls.maxDistance = cam.max; controls.minPolarAngle = cam.minP; controls.maxPolarAngle = cam.maxP
    controls.autoRotate = !!cam.auto && !reduce && !new URLSearchParams(location.search).get('cam'); controls.autoRotateSpeed = 0.4
    controls.update()
  }, [sceneKey, controls])
  useEffect(() => { const f = () => { camera.fov = innerWidth < 600 ? 66 : 52; camera.updateProjectionMatrix() }; f(); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [camera])
  return null
}

// projects label anchors to the screen each frame and keeps them from overlapping
function Projector({ labelsRef, specs }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    const els = labelsRef.current, vis = []
    specs.forEach((s, i) => {
      const el = els[i]; if (!el) return
      v.set(...s.pos); const d = camera.position.distanceTo(v); v.project(camera)
      if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2) { if (!el.hidden) el.hidden = true; return }
      // a name on the ground hides while the hut stands between it and the camera
      if (s.ground) { const cx = camera.position.x, cz = camera.position.z, dx = s.pos[0] - cx, dz = s.pos[2] - cz, t = Math.min(0.85, Math.max(0, -(cx * dx + cz * dz) / (dx * dx + dz * dz)))
        if (Math.hypot(cx + dx * t, cz + dz * t) < 2.4) { if (!el.hidden) el.hidden = true; return } }
      if (el.hidden) el.hidden = false
      const w = el.offsetWidth, h = el.offsetHeight
      vis.push({ el, d, w, h, door: s.cls === 'door', fixed: !!s.ground && s.cls === 'door', x: (v.x * 0.5 + 0.5) * size.width - w / 2, y: (-v.y * 0.5 + 0.5) * size.height - (s.ground ? h : h / 2) })
    })
    vis.sort((a, b) => (b.door - a.door) || a.d - b.d)
    const placed = []
    for (const l of vis) {
      // a door name on the ground stays exactly where it stands; other names step aside for it
      if (!l.fixed) for (let n = 0; n < 8; n++) { const hit = placed.find(p => l.x < p.x + p.w + 4 && l.x + l.w + 4 > p.x && l.y < p.y + p.h + 4 && l.y + l.h + 4 > p.y); if (!hit) break; l.y = hit.y + hit.h + 6 }
      placed.push(l)
      l.el.style.transform = `translate(${l.x | 0}px,${l.y | 0}px)`; l.el.style.opacity = l.d > 9 ? '.6' : '1'; l.el.style.zIndex = String(1000 - Math.round(l.d * 10))
    }
  })
  return null
}

export default function App() {
  const [data, setData] = useState({ notes: {}, marks: {}, ready: false, mode: 'none', error: '' })
  const [room, setRoom] = useState(null)
  const [open, setOpen] = useState(null)
  const [quest, setQuest] = useState(false)
  const [editing, setEditing] = useState(null)
  const [fade, setFade] = useState(false)
  const [msg, setMsg] = useState('')
  const [dlg, setDlg] = useState(null) // 'setup' | 'unlock'
  const [dlgMsg, setDlgMsg] = useState('')
  const [, force] = useState(0)
  const pending = useRef(null)
  const storeRef = useRef(null)
  const labelEls = useRef([])

  const requestUnlock = useCallback(() => new Promise((ok, no) => { pending.current = { ok, no }; setDlgMsg(''); setDlg(storeRef.current.api.hasAuth() ? 'unlock' : 'setup') }), [])
  useEffect(() => { storeRef.current = createStore({ onChange: setData, requestUnlock }); force(x => x + 1) }, [])
  const api = storeRef.current && storeRef.current.api

  const layout = useMemo(() => room ? layoutRoom(room, data.marks) : layoutOutside(data.marks), [room, data.marks])
  const T = useMemo(() => targets(data.marks), [data.marks])
  const count = k => Object.values(data.notes).filter(n => n.target === k).length

  const go = to => { setQuest(false); if (reduce) { setRoom(to); setOpen(null); return } setFade(true); setTimeout(() => { setRoom(to); setOpen(null); setEditing(null); setFade(false) }, 320) }
  const pick = d => { if (d.door) go(d.door); else if (d.quest) { setOpen(null); setQuest(true) } else if (d.k) { setQuest(false); setOpen(d.k); setEditing(null) } }

  const r = room ? reg(room) : null, i = ROOMS.indexOf(room), p = room ? parentOf(room) : null
  const sdr = room && hallOf(room)
  const hint = !room ? 'The hut is AI, the stone house is System design and the timber house is DSA. Tap a glowing door to step inside, or a lantern for its notes.'
    : room === 'sd' ? 'Pick a numbered door to go in.'
    : room === 'dsa' ? 'Pick a numbered door. Tap the practice board on the left wall for the SDE sheet.'
    : room === 'ds' ? 'One crystal for each data structure. Tap a crystal for its notes.'
    : room === 'algo' ? 'One spell book for each kind of algorithm. Tap a book for its notes.'
    : room === 'pat' ? 'The rune stones on the back wall are the patterns. Tap a rune for its notes.'
    : room === 'lld' ? 'Potions: green creational, blue structural, purple behavioural. Build examples are on the back bookcase.'
    : room === 'hld' ? 'Tap an object for its notes. Add new ones from Notes as you learn.'
    : room === 'sdb' ? 'Tap an object for its notes. The SOLID tablets stand in the middle.'
    : sub(room) ? 'A side room off Machine learning. Tap an object for its notes.'
    : room === 'ml' ? 'Turn left or right to see the four small side doors, or tap a room below.'
    : ROOMS[i + 1] ? 'Drag to look around. Tap an object for its notes, or the glowing door to go deeper.' : 'This is the innermost room. Tap an object for its notes.'
  const nNotes = Object.values(data.notes).filter(n => !String(n.target).startsWith('quest:')).length, nMarks = Object.keys(data.marks).length
  const status = msg || data.error || (data.ready ? `${nNotes} note${nNotes === 1 ? '' : 's'}` + (nMarks ? ` and ${nMarks} object${nMarks === 1 ? '' : 's'} of your own` : '') + ' so far.' : 'Loading your notes…')

  const t = open ? T[open] : null
  const list = open ? Object.entries(data.notes).filter(([, n]) => n.target === open).sort((a, b) => (a[1].at || 0) - (b[1].at || 0)) : []
  const can = !!api && data.ready
  const run = async (fn) => { try { setMsg(''); await fn() } catch (e) { setMsg((e && e.message) || 'That did not save. Please try again.') } }

  const [noteText, setNoteText] = useState(''), [lmName, setLmName] = useState(''), [editText, setEditText] = useState('')
  const [f, setF] = useState({ repo: '', tok: '', pw1: '', pw2: '', pw: '' })
  const closeDlg = () => { setDlg(null); setF({ repo: '', tok: '', pw1: '', pw2: '', pw: '' }); if (pending.current) { pending.current.no(new Error('Not saved: editing is locked.')); pending.current = null } }
  const dlgDone = () => { const pd = pending.current; pending.current = null; setDlg(null); setF({ repo: '', tok: '', pw1: '', pw2: '', pw: '' }); if (pd) pd.ok() }

  return <>
    <div id="stage">
      <Canvas shadows dpr={mobile ? [1, 1.5] : [1, 2]} camera={{ fov: 52, near: 0.05, far: 300, position: [8, 3.6, 10.5] }}
        gl={{ antialias: !mobile, powerPreference: 'high-performance' }} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.25; gl.shadowMap.type = THREE.PCFSoftShadowMap }}>
        <SoftShadows size={18} samples={mobile ? 8 : 14} focus={0.6} />
        <OrbitControls makeDefault enablePan={false} enableDamping dampingFactor={0.08} />
        <CamRig cam={layout.cam} sceneKey={room || 'out'} />
        {room ? <Room key={room} layout={layout} onPick={pick} count={count} /> : <Outside layout={layout} onPick={pick} />}
        <Projector labelsRef={labelEls} specs={layout.labels} />
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.35} luminanceThreshold={0.9} luminanceSmoothing={0.2} />
          <Vignette eskil={false} offset={0.25} darkness={0.6} />
        </EffectComposer>
      </Canvas>
    </div>
    <div id="labels">{layout.labels.map((l, idx) => <button key={(room || 'out') + l.id} ref={el => labelEls.current[idx] = el} hidden className={'lb ' + (l.cls || '')} style={{ '--c': l.col }} onClick={() => pick(l)}>
      {l.text}{l.k && count(l.k) ? <b aria-label={count(l.k) + ' notes'}>{count(l.k)}</b> : null}</button>)}</div>
    <div id="fade" style={{ opacity: fade ? 1 : 0 }} />
    <header>
      <div className="top">
        {room && <button onClick={() => go(p)}>{p ? 'Back to ' + reg(p).name : sdr ? 'Out of the house' : 'Out of the hut'}</button>}
        <h1>{r ? r.place : 'Neuroverse'}</h1>
        <button onClick={() => { setOpen(room ? roomKey(room) : 'ai'); setEditing(null) }}>Notes</button>
        {data.mode === 'github' && api && <button onClick={() => { setDlgMsg(''); setDlg(api.hasAuth() && !api.unlocked() ? 'unlock' : 'setup') }}>{api.unlocked() ? 'Editing on' : 'Edit access'}</button>}
      </div>
      <p id="status">{status}</p>
    </header>
    <MusicBox />
    {sdr && <div id="doors">{doorsOf(room).filter(x => x !== room).map(x => <button key={x} style={{ '--c': reg(x).col }} onClick={() => go(x)}>{reg(x).num + '  ' + reg(x).name}</button>)}</div>}
    {room === 'ml' && <div id="doors">{SUBS.map(x => <button key={x.id} style={{ '--c': x.col }} onClick={() => go(x.id)}>{x.name}</button>)}<button style={{ '--c': reg('dl').col }} onClick={() => go('dl')}>Into Deep learning</button></div>}
    <p id="hint">{hint}{!room && <small>Models: Book Shelf by local.yany, Cauldron: The Witch's House by ReinoFeanor, Candle Holder and Pot of Coals by Eric Chadwick (CC BY 4.0); Lantern by Microsoft and skies from Poly Haven (CC0).</small>}</p>

    <aside id="sheet" className={t || quest ? 'open' : ''} aria-hidden={!t && !quest}>
      {quest && !t && (() => { const done = k => Object.entries(data.notes).find(([, n]) => n.target === 'quest:' + k), nd = SDE_TOPICS.filter(([n]) => done(slug(n))).length
        return <>
        <div className="shead"><div><h2>Practice: SDE sheet</h2><p className="where">Striver's 180 problem sheet on takeuforward, by topic. Tap a topic to open the sheet, and tick it when you finish it. You have finished {nd} of {SDE_TOPICS.length} topics.</p></div><button className="x" aria-label="Close" onClick={() => setQuest(false)}>×</button></div>
        <ul className="quest">{SDE_TOPICS.map(([n, c]) => { const k = slug(n), d = done(k)
          return <li key={k} className={d ? 'done' : ''}><button className="tick" aria-pressed={!!d} aria-label={(d ? 'Untick ' : 'Tick ') + n} disabled={!can} onClick={() => run(() => d ? api.delNote(d[0]) : api.addNote('quest:' + k, 'done'))}>{d ? '✓' : ''}</button>
            <a href={SDE_URL} target="_blank" rel="noopener noreferrer">{n}</a><span>{c} {c === 1 ? 'problem' : 'problems'}</span></li> })}</ul>
        <p className="where">The sheet opens at its start, because takeuforward has no link to one topic.</p>
      </> })()}
      {t && <>
        <div className="shead"><div><h2>{t.title}</h2><p className="where">{t.where}</p></div><button className="x" aria-label="Close" onClick={() => setOpen(null)}>×</button></div>
        <ul className="notes">{!list.length ? <p className="empty">No notes here yet.</p> : list.map(([id, n]) => editing === id
          ? <li key={id}><textarea aria-label="Edit note" value={editText} onChange={e => setEditText(e.target.value)} /><div className="nmeta"><button className="sm pri" disabled={!can} onClick={() => run(async () => { if (!editText.trim()) return; await api.editNote(id, editText.trim()); setEditing(null) })}>Save</button><button className="sm" onClick={() => setEditing(null)}>Cancel</button></div></li>
          : <li key={id}><div className="ntext">{n.text}</div><div className="nmeta">{n.starter && <span className="tag">starter</span>}<span>{n.at ? new Date(n.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</span><button className="sm" disabled={!can} onClick={() => { setEditing(id); setEditText(n.text) }}>Edit</button><button className="sm" disabled={!can} onClick={() => run(() => api.delNote(id))}>Delete</button></div></li>)}</ul>
        <form onSubmit={e => { e.preventDefault(); const tx = noteText.trim(); if (!tx) return; run(async () => { await api.addNote(open, tx); setNoteText('') }) }}>
          <label htmlFor="noteText"><h3>Add a note</h3></label><textarea id="noteText" value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="What did you learn?" /><div><button className="pri" type="submit" disabled={!can}>Save note</button></div></form>
        {t.isRoom && <form onSubmit={e => { e.preventDefault(); const nm = lmName.trim(); if (!nm) return; run(async () => { await api.addMark(t.region, nm); setLmName('') }) }}>
          <label htmlFor="lmName"><h3>{t.region === 'ai' ? 'Add a lantern outside the hut' : 'Add an object to the ' + reg(t.region).place}</h3></label><input id="lmName" value={lmName} onChange={e => setLmName(e.target.value)} placeholder="For example: Attention" /><div><button type="submit" disabled={!can}>Add object</button></div></form>}
        {t.mine && <button className="sm" disabled={!can} onClick={() => run(async () => { await api.delMark(t.mine); setOpen(null) })}>Remove this object</button>}
      </>}
    </aside>

    {dlg && api && <div className="dlg" role="dialog" aria-modal="true" onClick={e => { if (e.target.className === 'dlg') closeDlg() }}><div className="box">
      <div className="shead"><h2>Edit access</h2><button className="x" aria-label="Close" onClick={closeDlg}>×</button></div>
      {dlg === 'setup' ? <>
        <p className="where">Your notes live in notes.json in your GitHub repo. To save from this page, paste a fine-grained token that can only read and write that one repo. It is locked with your password and kept only in this browser.</p>
        <form onSubmit={async e => { e.preventDefault(); const repo = (f.repo || api.repo()).trim()
          if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return setDlgMsg('Write the repo as owner/name.')
          if (!f.tok.trim()) return setDlgMsg('Paste your token first.')
          if (f.pw1.length < 8) return setDlgMsg('Use a password of at least 8 characters.')
          if (f.pw1 !== f.pw2) return setDlgMsg('The two passwords are different.')
          try { await api.setup(repo, f.tok.trim(), f.pw1); dlgDone() } catch (err) { setDlgMsg(err.message || 'Could not save the token in this browser.') } }}>
          <label htmlFor="repo"><h3>Repo (owner/name)</h3></label><input id="repo" autoComplete="off" value={f.repo || api.repo()} onChange={e => setF({ ...f, repo: e.target.value })} />
          <label htmlFor="tok"><h3>GitHub token</h3></label><input id="tok" type="password" autoComplete="off" placeholder="github_pat_…" value={f.tok} onChange={e => setF({ ...f, tok: e.target.value })} />
          <label htmlFor="pw1"><h3>Password to lock it</h3></label><input id="pw1" type="password" autoComplete="new-password" value={f.pw1} onChange={e => setF({ ...f, pw1: e.target.value })} />
          <label htmlFor="pw2"><h3>Same password again</h3></label><input id="pw2" type="password" autoComplete="new-password" value={f.pw2} onChange={e => setF({ ...f, pw2: e.target.value })} />
          <div><button className="pri" type="submit">Save and lock</button></div></form>
      </> : <>
        <p className="where">Enter your password to save changes.</p>
        <form onSubmit={async e => { e.preventDefault(); try { await api.unlock(f.pw); dlgDone() } catch (err) { setDlgMsg('That password did not unlock it.') } }}>
          <label htmlFor="pw"><h3>Password</h3></label><input id="pw" type="password" autoComplete="current-password" value={f.pw} onChange={e => setF({ ...f, pw: e.target.value })} /><div><button className="pri" type="submit">Unlock</button></div></form>
        <p className="where"><button className="sm" type="button" onClick={() => { api.forget(); setDlg('setup'); force(x => x + 1) }}>Remove the saved token from this browser</button></p>
      </>}
      <p className="where" role="status">{dlgMsg}</p>
    </div></div>}
  </>
}
