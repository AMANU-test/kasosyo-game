import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb, RotateCcw, Volume2, X } from 'lucide-react'
import { LangToggle } from '../components/ui'
import { useT, type CopyKey } from '../state'
import { JourneySteps } from './Challenge'
import { Tour, useGuide } from './Hakbang'
import type { SceneState } from './runnerScene'

// One gate pair per money choice. Gates are the same colour, so the right answer isn't given away,
// except the shiny "×2 GUARANTEED" gate, which is the scam lesson.
type Gate = { q: CopyKey; a: CopyKey; b: CopyKey; fa: CopyKey; fb: CopyKey; good: 'a' | 'b'; scam?: 'a' }
const GATES: Gate[] = [
  { q: 'run.q1', a: 'run.g1a', b: 'run.g1b', fa: 'run.f1a', fb: 'run.f1b', good: 'a' },
  { q: 'run.q2', a: 'run.g2a', b: 'run.g2b', fa: 'run.f2a', fb: 'run.f2b', good: 'b' },
  { q: 'run.q3', a: 'run.g3a', b: 'run.g3b', fa: 'run.f3a', fb: 'run.f3b', good: 'b', scam: 'a' },
  { q: 'run.q4', a: 'run.g4a', b: 'run.g4b', fa: 'run.f4a', fb: 'run.f4b', good: 'a' },
  { q: 'run.q5', a: 'run.g5a', b: 'run.g5b', fa: 'run.f5a', fb: 'run.f5b', good: 'a' },
]
const TRAVEL = 3.4 // seconds for a gate to reach the runners
const GAP = 4.2 // seconds between gate pairs
const START = 5

/** "Takbo, Bea!": the playable ad. A gate runner where each gate pair is one money choice. */
export default function Runner() {
  const { t } = useT()
  const guide = useGuide('scam')
  const [phase, setPhase] = useState<'intro' | 'run' | 'end'>('intro')
  const [now, setNow] = useState(0)
  const [x, setX] = useState(0) // -1 (left) .. 1 (right)
  const [count, setCount] = useState(START)
  const [feedback, setFeedback] = useState<{ text: string; good: boolean; delta: string; until: number } | null>(null)
  const done = useRef<number[]>([])
  const box = useRef<HTMLDivElement>(null)
  const xRef = useRef(0)
  xRef.current = x

  // game clock
  useEffect(() => {
    if (phase !== 'run') return
    // time-based, so a throttled frame never changes the game's pace
    const t0 = performance.now()
    const id = window.setInterval(() => setNow((performance.now() - t0) / 1000), 33)
    return () => window.clearInterval(id)
  }, [phase])

  // resolve a gate pair when it reaches the runners
  useEffect(() => {
    if (phase !== 'run') return
    GATES.forEach((g, i) => {
      const p = (now - 0.6 - i * GAP) / TRAVEL
      if (p >= 1 && !done.current.includes(i)) {
        done.current.push(i)
        const side = xRef.current < 0 ? 'a' : 'b'
        const good = side === g.good
        setCount(c => {
          const next = g.scam === side ? Math.max(1, Math.floor(c / 2)) : good ? c + 3 : Math.max(1, c - 2)
          setFeedback({ text: t(side === 'a' ? g.fa : g.fb), good, delta: g.scam === side ? '÷2' : good ? '+3' : '−2', until: now + 2.2 })
          return next
        })
      }
    })
    if (now > 0.6 + (GATES.length - 1) * GAP + TRAVEL + 2.3) setPhase('end') // same as END below
  }, [now, phase, t])

  const steer = (clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    setX(Math.max(-1, Math.min(1, ((clientX - r.left) / r.width) * 2 - 1)))
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') setX(-0.6); if (e.key === 'ArrowRight') setX(0.6) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const start = () => { done.current = []; setCount(START); setFeedback(null); setX(0); setNow(0); setPhase('run') }
  const active = GATES.map((g, i) => ({ g, i, p: (now - 0.6 - i * GAP) / TRAVEL })).filter(o => o.p > -0.05 && o.p < 1)
  const asking = active.find(o => o.p > 0.05)
  const showFb = feedback && now < feedback.until

  // the 3D scene reads the latest game state every frame
  const stage = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const sceneState = useRef<SceneState>({ now: 0, running: false, x: 0, count: START, gates: [] })
  sceneState.current = { now, running: phase === 'run', x, count, gates: active.map(({ g, i, p }) => ({ i, p, a: t(g.a), b: t(g.b), scam: g.scam })) }
  useEffect(() => {
    // three.js loads only on this screen, so the rest of the site stays light
    let stop: (() => void) | undefined, gone = false
    import('./runnerScene').then(({ createRunnerScene }) => {
      if (gone || !stage.current) return
      stop = createRunnerScene(stage.current, () => sceneState.current, (bx, by) => {
        if (bubble.current) bubble.current.style.transform = `translate(${bx}px, ${by}px) translate(-50%, -100%)`
      })
    })
    return () => { gone = true; stop?.() }
  }, [])

  const END = 0.6 + (GATES.length - 1) * GAP + TRAVEL + 2.3
  const left = Math.max(0, Math.ceil(END - now))
  const icon = `${import.meta.env.BASE_URL}photos/mark-usapang.png`
  const install = 'grid min-h-10 place-items-center rounded-md bg-[#1a73e8] px-4 text-[13px] font-extrabold tracking-wide text-white'

  // looks like a standard playable ad: full-bleed game, countdown and close up top, install bar below, end card that fades in
  return (
    <div data-tour-frame className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-black text-ink">
      <style>{`@keyframes runFloat{0%{opacity:0;transform:translate(-50%,0)}15%{opacity:1}100%{opacity:0;transform:translate(-50%,-44px)}}.run-float{animation:runFloat 1.4s ease-out forwards}@keyframes adFade{from{opacity:0}to{opacity:1}}.ad-fade{animation:adFade .8s ease-out both}@keyframes adUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}.ad-up{animation:adUp .6s .35s ease-out both}`}</style>
      {guide.open && phase === 'intro' && <Tour onDone={guide.done} steps={[{ at: 'lane', text: t('guide.scam1') }, { at: 'startbtn', text: t('guide.scam2') }]} />}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#10263f] px-3 py-2">
        <JourneySteps at={1} />
        <LangToggle />
      </div>

      <div
        ref={box}
        data-tour="lane"
        className="relative min-h-[600px] flex-1 touch-none select-none overflow-hidden"
        onPointerDown={e => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); steer(e.clientX) }}
        onPointerMove={e => { if (e.buttons || e.pointerType === 'touch') steer(e.clientX) }}
      >
        <div ref={stage} className="absolute inset-0" />

        {/* ad chrome: sound, countdown, close */}
        <span className="absolute left-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-black/35 text-white"><Volume2 size={16} /></span>
        <div className="absolute right-2.5 top-2.5 z-20 flex items-center gap-1.5">
          {phase === 'run' && <span className="rounded-full bg-black/45 px-3 py-1 text-[12px] font-semibold text-white">{t('run.secs').replace('{s}', String(left))}</span>}
          <Link to="/learn" aria-label={t('run.close')} className="grid size-8 place-items-center rounded-full bg-black/45 text-white"><X size={17} strokeWidth={2.5} /></Link>
        </div>

        {/* counter and gate progress */}
        <div className="absolute left-2.5 top-12 flex items-center gap-1.5 rounded-full border-2 border-black bg-[#10263f] px-3 py-1 text-[13px] font-extrabold text-white shadow-[0_2px_0_#000]">
          <Lightbulb size={15} strokeWidth={3} className="text-[#ffcf02]" />{t('run.meter')}: <span className="text-[#ffcf02]">{count}</span>
        </div>
        {phase === 'run' && (
          <div className="absolute right-3 top-[54px] flex gap-1">
            {GATES.map((_, i) => <span key={i} className={`size-2.5 rounded-full border-2 border-black ${i < done.current.length ? 'bg-[#ffcf02]' : 'bg-white/70'}`} />)}
          </div>
        )}

        {/* count above Bea's head, placed by the scene */}
        <div ref={bubble} className="pointer-events-none absolute left-0 top-0">
          <span className="grid size-9 place-items-center rounded-full border-[3px] border-black bg-[#ffcf02] text-[15px] font-extrabold shadow-[0_2px_0_#000]">{count}</span>
          {showFb && <span key={feedback.until} className={`run-float absolute left-1/2 -top-7 font-display text-[22px] font-extrabold ${feedback.good ? 'text-[#1f9d3a]' : 'text-[#d8341f]'}`} style={{ WebkitTextStroke: '1px #fff' }}>{feedback.delta}</span>}
        </div>

        {/* question in the middle */}
        {asking && phase === 'run' && !showFb && (
          <div className="absolute inset-x-4 top-[88px] rounded-xl bg-[#10263f]/90 px-3 py-2 text-center text-[17px] font-extrabold leading-snug text-white">{t(asking.g.q)}</div>
        )}
        {showFb && phase === 'run' && (
          <div className={`absolute inset-x-4 top-[88px] rounded-xl px-3 py-2 text-center text-[15px] font-bold leading-snug ${feedback.good ? 'bg-[#e6f4e7] text-[#1f5f27]' : 'bg-[#fde8e5] text-[#9c2b17]'}`}>
            <span className="mr-1 font-display text-[20px] font-extrabold">{feedback.delta}</span> {feedback.text}
          </div>
        )}

        {phase === 'intro' && (
          <div className="absolute inset-0 grid place-items-center bg-[#10263f]/55 p-6 text-center text-white">
            <div>
              <p className="font-display text-[34px] font-extrabold">{t('run.title')}</p>
              <p className="mt-1 text-[15px]">{t('run.sub')}</p>
              <p className="mt-2 text-[13px] text-white/80">{t('run.how')}</p>
              <button data-tour="startbtn" onClick={start} className="pixel mt-4 min-h-12 bg-[#ffb31a] px-8 text-[17px] font-extrabold text-[#14294a]">{t('run.start')}</button>
            </div>
          </div>
        )}

        {/* install bar, always on while the ad plays */}
        {phase !== 'end' && (
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 bg-white px-3 py-2.5">
            <img src={icon} alt="" className="size-10 shrink-0 rounded-lg border border-line object-contain" />
            <div className="min-w-0 flex-1"><p className="text-[14px] font-bold leading-tight">Usapang Pera</p><p className="truncate text-[11.5px] text-muted">{t('run.free')}</p></div>
            <Link to="/learn" className={install}>{t('run.install')}</Link>
            <span className="absolute bottom-0.5 left-1 rounded-sm border border-line px-1 text-[9px] font-bold text-muted">Ad</span>
          </div>
        )}

        {/* end card: the game fades, then the install prompt */}
        {phase === 'end' && (
          <div className="ad-fade absolute inset-0 z-10 grid place-items-center bg-[#0b1a2c]/80 p-6 backdrop-blur-[2px]">
            <div className="ad-up grid w-full justify-items-center gap-2 rounded-2xl bg-white px-5 pb-5 pt-6 text-center shadow-2xl">
              <img src={icon} alt="" className="size-20 rounded-2xl border border-line object-contain" />
              <p className="mt-1 text-[20px] font-extrabold leading-tight">Usapang Pera</p>
              <p className="text-[12.5px] text-muted">{t('run.free')}</p>
              <p className="mt-2 rounded-full bg-[#fff6d6] px-3 py-1 text-[13px] font-extrabold"><Lightbulb size={14} strokeWidth={3} className="mr-1 inline text-[#e0a800]" />{t('run.meter')}: {count}</p>
              <p className="mt-1 text-[15px] font-bold leading-snug">{t('run.rule')}</p>
              <p className="text-[13px] leading-snug text-muted">{t('run.end_sub')}</p>
              <Link to="/learn" className={`${install} mt-3 min-h-12 w-full text-[15px]`}>{t('run.install')}</Link>
              <button onClick={start} className="mt-1 flex min-h-10 items-center gap-1.5 text-[13px] font-bold text-muted"><RotateCcw size={14} /> {t('run.again')}</button>
            </div>
          </div>
        )}
      </div>
      <p className="bg-[#f0f2f5] px-4 py-2 text-center text-[11.5px] text-muted">{t('run.note')}</p>
    </div>
  )
}
