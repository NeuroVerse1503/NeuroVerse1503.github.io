import { useEffect, useRef, useState } from 'react'

// "willow" by Taylor Swift, the official music video on her own YouTube channel.
// It plays through YouTube's free IFrame Player API, only after a press. YouTube's
// rules need the player to stay visible (at least 200 x 200), so it sits inside the
// music box whenever the song is loaded. No audio is downloaded or hosted here.
const VIDEO = 'RsEZmictANA'
const WATCH = 'https://www.youtube.com/watch?v=' + VIDEO

let apiPromise = null
function loadApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise((ok, no) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => { if (prev) prev(); ok(window.YT) }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.async = true
    s.onerror = () => no(new Error('blocked'))
    document.head.appendChild(s)
    setTimeout(() => no(new Error('timeout')), 8000)
  }).catch(e => { apiPromise = null; throw e })
  return apiPromise
}

export default function MusicBox() {
  // off -> loading -> on (player shown) ; failed shows a plain YouTube link instead
  const [mode, setMode] = useState('off')
  const [playing, setPlaying] = useState(false)
  const [nudge, setNudge] = useState(false)
  const slot = useRef(null), player = useRef(null), timer = useRef(0), on = useRef(false)

  useEffect(() => () => { clearTimeout(timer.current); try { player.current && player.current.destroy() } catch (e) {} }, [])

  const yt = useRef(null)
  const start = async () => {
    if (player.current) { player.current.playVideo(); return }
    setMode('loading')
    try { yt.current = await loadApi() } catch (e) { setMode('failed'); return }
    setMode('on')
  }
  // the player is made once the music box (and its little screen) is on the page
  useEffect(() => {
    if (mode !== 'on' || player.current || !slot.current) return
    const YT = yt.current, el = document.createElement('div'); slot.current.appendChild(el)
    player.current = new YT.Player(el, {
      width: 200, height: 200, videoId: VIDEO,
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, controls: 1, origin: location.origin },
      events: {
        onReady: e => { timer.current = setTimeout(() => { if (!on.current) setNudge(true) }, 2500); e.target.playVideo() },
        onStateChange: e => { const p = e.data === YT.PlayerState.PLAYING; on.current = p; setPlaying(p); if (p) { clearTimeout(timer.current); setNudge(false) } },
        onError: () => { close(); setMode('failed') },
      },
    })
  }, [mode])
  const toggle = () => { if (!player.current) return; playing ? player.current.pauseVideo() : player.current.playVideo() }
  const close = () => { clearTimeout(timer.current); try { player.current && player.current.destroy() } catch (e) {} player.current = null; on.current = false; setPlaying(false); setNudge(false); setMode('off') }

  if (mode === 'off' || mode === 'loading') return <div id="music">
    <button className="mbox" onClick={start} disabled={mode === 'loading'} aria-label="Play willow by Taylor Swift">
      <span className="lid" aria-hidden="true">♪</span>{mode === 'loading' ? 'Opening…' : 'Play willow'}</button></div>

  if (mode === 'failed') return <div id="music"><div className="mpanel">
    <p className="mt">willow <span>Taylor Swift</span></p>
    <p className="mnote">The music box can't play here. <a href={WATCH} target="_blank" rel="noopener">Listen on YouTube</a></p>
    <button className="sm" onClick={() => setMode('off')}>Close</button></div></div>

  return <div id="music"><div className="mpanel">
    <p className="mt">willow <span>Taylor Swift</span></p>
    <div className="screen" ref={slot} />
    {nudge && <p className="mnote">Tap play on the little screen to start.</p>}
    <div className="mrow">
      <button className="sm pri" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
      <button className="sm" onClick={close}>Stop and close</button>
    </div></div></div>
}
