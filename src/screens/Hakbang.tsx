import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import sizes from '../data/islands.json'
import paths from '../data/town.json'
import { Award, BookOpen, ExternalLink, Footprints, Lock, Check, Compass, HelpCircle, Info, MessageCircle, Mic, Newspaper, Play, ShieldCheck, Store, Tv, UserPlus, X, type LucideIcon } from 'lucide-react'
import { DAYS } from '../data/lms'
import { Link, useNavigate } from 'react-router-dom'
import { Photo, Screen, SEXY, SexyBadge, TopBar, useMessenger } from '../components/ui'
import { doneCount, lessons, nextLesson, thumb, units, type Unit } from '../data/syllabus'
import { Video } from './Course'
import { programs } from './About'
import { stories } from './Dashboard'
import { daysDone, opened, peso, treeStage, useDemo, useT } from '../state'

const tile = { S: 'bg-[#00918f]', E: 'bg-[#8a5882]', X: 'bg-[#e0601f]', Y: 'bg-[#d4161d]' } as const

/**
 * One badge per unit. Its colour sweeps round like a clock as the unit's lessons are finished
 * (starting once it is on screen); the check means the unit quiz is passed.
 */
export function Badges({ onPick }: { onPick?: (u: Unit) => void }) {
  const { state } = useDemo()
  const { tx } = useT()
  const list = useRef<HTMLUListElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setSeen(true) }, { threshold: 1 })
    io.observe(list.current!)
    return () => io.disconnect()
  }, [])
  const Tag = onPick ? 'button' : 'span'
  // Solid square tiles: dark until lessons are done, then the colour fills clockwise.
  const face = (u: Unit, lit = true) =>
    <span aria-label={SEXY[u.letter].word} className={`grid size-11 place-items-center rounded-xl border-[2.5px] border-black font-display text-[20px] font-extrabold text-white ${lit ? tile[u.letter] : 'bg-[#163a5c] shadow-[0_4px_0_rgb(0_0_0/.45)]'}`}>{u.letter}</span>
  return (
    <ul ref={list} className={`grid grid-cols-4 gap-2 ${onPick ? '' : 'mt-3'}`}>
      {units.map((u, i) => {
        const done = u.lessons.filter(l => state.lessonsDone.includes(l.id)).length
        return (
          <li key={u.id} data-tour={onPick ? i + 1 : undefined}>
            <Tag onClick={onPick && (() => onPick(u))} className="flex w-full flex-col items-center gap-1 text-center">
            <span className="relative">
              <span className="block">{face(u, false)}</span>
              <span aria-hidden className="clock absolute inset-0" style={{ '--p': `${seen ? (done / u.lessons.length) * 360 : 0}deg` } as CSSProperties}>
                {face(u)}
              </span>
              {state.unitsPassed.includes(u.id) && <Check size={18} strokeWidth={3.5} className="absolute -bottom-1 -right-1 rounded-full bg-[#2e7d32] p-0.5 text-white" />}
            </span>
            <span className={`text-[11px] font-semibold leading-tight ${onPick ? 'h-[2.4em] text-white [@media(max-height:700px)]:hidden' : 'text-ink'}`}>{tx(u.badge)}</span>
            {!onPick && <span className="text-[11px] text-muted">{done}/{u.lessons.length}</span>}
            </Tag>
          </li>
        )
      })}
    </ul>
  )
}

/** Blocky button, like the island: square corners, dark outline, a solid side underneath. */
const block = 'pixel flex items-center justify-center font-extrabold active:translate-y-0.5'
// a step not done yet (or a programme not joined yet)
const dark = 'bg-[#163a5c]'

type Pop = { k: 'island' | 'learn' | 'join' | 'invest' | 'stories' | 'ask' | 'savings' | 'fees' | 'news' | 'mission' } | { k: 'unit'; u: Unit } | { k: 'about'; id: 'kanegosyo' | 'kasosyo' }

/** The island card: pops up from the middle like a game window, with a red X in the corner. */
function Popup({ title, logo, onClose, children }: { title: string; logo?: string; onClose: () => void; children: ReactNode }) {
  const { t } = useT()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => { if (e.target === ref.current) onClose() }}
      aria-label={title}
      className="popup m-auto w-[calc(100%-28px)] max-w-[400px] overflow-visible bg-transparent p-0 backdrop:bg-[#0a1a2e]/70"
    >
      <div className="pixel relative max-h-[86dvh] overflow-y-auto bg-[#e4eff8] pb-4 text-ink">
        <div className="flex items-center gap-2 border-b-[3px] border-black bg-[#10263f] px-4 py-3 pr-14 text-white">
          {logo && <img src={`${import.meta.env.BASE_URL}photos/${logo}`} alt="" className={`h-7 w-auto ${logo === 'sedpi-logo.png' ? 'brightness-0 invert' : ''}`} />}
          <h2 className="text-[19px] font-extrabold leading-tight">{logo === 'sedpi-logo.png' ? '' : title}</h2>
        </div>
        {children}
      </div>
      <button onClick={onClose} aria-label={t('arena.close')} className={`${block} absolute -right-1.5 -top-2.5 size-11 bg-[#e8402e] text-white`}><X size={24} strokeWidth={3.5} /></button>
    </dialog>
  )
}

/** Round side buttons, like the shortcuts beside a game arena. */
function Side({ icon: Icon, label, onClick, colour, badge, dot, pulse }: { icon: LucideIcon; label: string; onClick: () => void; colour: string; badge?: string | number; dot?: boolean; pulse?: boolean }) {
  return (
    <button onClick={onClick} className="flex w-[58px] flex-col items-center gap-0.5 active:translate-y-0.5">
      <span className={`relative grid size-12 place-items-center rounded-full border-[3px] border-[#ffcf02] text-white shadow-[0_0_0_2.5px_#000,0_4px_0_2px_rgb(0_0_0/.4)] ${colour}`}>
        <Icon size={22} strokeWidth={2.4} />
        {badge !== undefined && <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full border-2 border-black bg-[#e8402e] px-1 text-[11px] font-extrabold">{badge}</span>}
        {dot && <span className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-black bg-[#e8402e]" />}
        {pulse && <span className="absolute inset-0 animate-ping rounded-full border-2 border-[#e8402e]" />}
      </span>
      <span className="pixel whitespace-nowrap bg-[#10263f] px-1.5 text-[10.5px] font-extrabold leading-tight text-white">{label}</span>
    </button>
  )
}

/**
 * Guided tour of an island: dims the screen, spotlights one thing at a time (the island, its four buttons, the main
 * button) and Sir Vince explains it. Targets are marked with data-tour="0".."5".
 */
type Step = { at?: string; text: string; icon?: LucideIcon }

export function Tour({ steps, onDone }: { steps: Step[]; onDone: () => void }) {
  const { t } = useT()
  const [step, setStep] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [frame, setFrame] = useState<DOMRect | null>(null)
  const cur = steps[step]
  useLayoutEffect(() => {
    // steps without a target explain something that happens later (a lesson, a quiz) in the middle of the screen
    const el = cur.at ? document.querySelector(`[data-tour="${cur.at}"]`) : null
    el?.scrollIntoView({ block: 'center' })
    const measure = () => {
      setRect(el?.getBoundingClientRect() ?? null)
      setFrame(document.querySelector('.fit, [data-tour-frame]')?.getBoundingClientRect() ?? null)
    }
    measure()
    // again after the scroll and the page's slide-in (0.32s) settle, so the spotlight lands on the real spot
    const ids = [120, 400].map(ms => window.setTimeout(measure, ms))
    window.addEventListener('resize', measure)
    return () => { ids.forEach(window.clearTimeout); window.removeEventListener('resize', measure) }
  }, [cur])
  const last = step === steps.length - 1
  const next = () => (last ? onDone() : setStep(step + 1))
  if (!frame) return null
  const pad = 6
  const below = rect ? rect.top < 330 : false
  const where = rect ? (below ? { top: rect.bottom + 14 } : { bottom: window.innerHeight - rect.top + 14 }) : { top: frame.top + frame.height * 0.3 }
  const Icon = cur.icon
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t('arena.side_guide')} onClick={next}>
      {rect ? (
        <span className="spot pointer-events-none absolute rounded-xl border-[3px] border-[#ffcf02] shadow-[0_0_0_9999px_rgb(10_26_46/.74)] transition-all duration-300"
          style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} />
      ) : (
        <span className="pointer-events-none absolute inset-0 bg-[#0a1a2e]/74" />
      )}
      <div className="window absolute flex gap-2 px-3" key={step} style={{ left: frame.left, width: frame.width, ...where }}>
        <span className="sprite-still mt-auto block h-[54px] w-[42px] shrink-0" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}town/vince.png)` }} />
        <div className="pixel flex-1 bg-white p-3 text-ink" onClick={e => e.stopPropagation()}>
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#00918f]">Sir Vince · {step + 1}/{steps.length}</p>
          <div className="mt-1 flex items-start gap-2.5">
            {Icon && <span className="grid size-11 shrink-0 place-items-center rounded-xl border-[2.5px] border-black bg-[#274b7f] text-white"><Icon size={22} /></span>}
            <p className="text-[14.5px] font-semibold leading-snug">{cur.text}</p>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <button onClick={onDone} className="min-h-10 text-[13px] font-bold text-muted underline underline-offset-4">{t('arena.skip')}</button>
            <button onClick={next} className={`${block} min-h-10 bg-[#ffb31a] px-4 text-[14px] text-[#14294a]`}>{t(last ? 'arena.done' : 'arena.next')}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

type TileItem = { icon: LucideIcon; label: string; to?: string; run?: () => void; done?: boolean }

/** Four square buttons under each island, the same size and place as the SEXY badges on Usapang Pera. */
function Tiles({ items, colour }: { items: TileItem[]; colour: string }) {
  const nav = useNavigate()
  return (
    <ul className="grid w-full grid-cols-4 gap-2">
      {items.map((it, i) => (
        <li key={it.label} data-tour={i + 1}>
          <button onClick={() => (it.run ? it.run() : nav(it.to!))} className="flex w-full flex-col items-center gap-1 text-center">
            <span className="relative">
              <span className={`grid size-11 place-items-center rounded-xl border-[2.5px] border-black text-white shadow-[0_4px_0_rgb(0_0_0/.45)] ${it.done === false ? dark : colour}`}>
                <it.icon size={21} strokeWidth={2.4} />
              </span>
              {it.done && <Check size={18} strokeWidth={3.5} className="absolute -bottom-1 -right-1 rounded-full bg-[#2e7d32] p-0.5 text-white" />}
            </span>
            <span className="text-[11px] font-semibold leading-tight h-[2.4em] text-white [@media(max-height:700px)]:hidden">{it.label}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

// Island towns: modelled in scripts/islands.py, rendered with the blender-pixel-assets skill (render-islands.sh).
// Each programme has 4 growth stages, as 8-frame strips; sizes come from the renderer.
const TALLEST = Math.max(...Object.values(sizes).map(([, h]) => h))

const places = [
  { id: 'sedpi', name: 'SEDPI', logo: 'sedpi-logo.png' },
  { id: 'usapang', name: 'Usapang Pera', logo: 'mark-usapang.png' },
  { id: 'kanegosyo', name: 'KaNegosyo', logo: 'mark-kanegosyo.png' },
  { id: 'kasosyo', name: 'KaSosyo', logo: 'mark-kasosyo.png' },
] as const

// where an island sits: in focus, further away to the right, furthest away behind, or further away to the left
const spots = [
  'z-10 translate-x-0 translate-y-0 scale-100',
  'translate-x-[46%] -translate-y-[24%] scale-[.34] brightness-90',
  '-translate-y-[44%] scale-[.22] brightness-[.8]',
  '-translate-x-[46%] -translate-y-[24%] scale-[.34] brightness-90',
]

// Townsfolk on every island (pixel-tinyquest sprites, 16-frame walks in 4 facings). Where they walk comes from
// scripts/town-paths.py, which only allows open grass with nothing in front of the figure, per island and stage:
// [x0, y0, x1, y1] feet positions in art pixels from the top-left. Everyone placed has room to walk.
const cast: Record<string, readonly (readonly [string, number])[]> = {
  sedpi: [['vince', 21], ['ana', 19], ['ramon', 21]],
  usapang: [['lina', 19], ['rosa', 19], ['jun', 21]],
  kanegosyo: [['ramon', 21], ['jun', 21], ['rosa', 19]],
  kasosyo: [['ana', 19], ['lina', 19], ['jun', 21]],
}

function Walkers({ name, w, h }: { name: string; w: number; h: number }) {
  const who = cast[name.split('-')[0]] ?? []
  return (paths[name as keyof typeof paths] ?? []).map(([x0, y0, x1, y1], i) => {
    const [sheet, fw] = who[i % who.length]
    const secs = 6 + Math.abs(x1 - x0) / 10 + i
    return (
      // the feet (anchor 10, 24 of a 27 px frame) ride the path; the sheet faces right going out and left coming back
      <span
        key={sheet + i}
        aria-hidden
        className="walker absolute"
        style={{
          width: `${(fw / w) * 100}%`, height: `${(27 / h) * 100}%`, animationDuration: `${secs}s`,
          left: `${((x0 - 10) / w) * 100}%`, top: `${((y0 - 24) / h) * 100}%`,
          ['--x0' as string]: `${((x0 - 10) / w) * 100}%`, ['--y0' as string]: `${((y0 - 24) / h) * 100}%`,
          ['--x1' as string]: `${((x1 - 10) / w) * 100}%`, ['--y1' as string]: `${((y1 - 24) / h) * 100}%`,
        } as CSSProperties}
      >
        <span className="walk block size-full" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}town/${sheet}.png)`, animationDuration: `1s, ${secs}s` }} />
      </span>
    )
  })
}

// sedpi.com pages that explain SEDPI (checked 2026-11-30)
const reading = [
  { title: 'arena.read_about', url: 'https://sedpi.com/en/about-us/' },
  { title: 'arena.read_faq', url: 'https://sedpi.com/en/about-us/sedpi-sri-frequently-asked-questions-faqs/' },
  { title: 'arena.read_nano', url: 'https://sedpi.com/en/empowering-the-marginalized-sedpis-innovative-path-in-nanoenterprise-development/' },
] as const

const STRIPS = 14

function Flag({ logo }: { logo: string }) {
  return (
    <span className="absolute left-[5%] top-[5%] flex aspect-[4/3] w-[95%] [container-type:inline-size]">
      {Array.from({ length: STRIPS }, (_, i) => (
        <span
          key={i}
          className={`wave h-full flex-1 border-y-2 border-black bg-white bg-no-repeat ${i === 0 ? 'border-l-2' : ''} ${i === STRIPS - 1 ? 'rounded-r-[2px] border-r-2' : ''}`}
          style={{
            backgroundImage: `url(${import.meta.env.BASE_URL}photos/${logo})`,
            backgroundSize: `${STRIPS * 78}% 74%`,
            // the logo spans 11%-89% of the cloth; place this strip's slice of it
            backgroundPosition: `calc(${(0.11 * STRIPS - i).toFixed(3)} * ${100 / STRIPS}cqw) center`,
            animationDelay: `${-i * 0.09}s`,
            ['--lift' as string]: `${(i / STRIPS) * 9}%`,
          }}
        />
      ))}
    </span>
  )
}

function Island({ name, logo, locked }: { name: keyof typeof sizes; logo: string; locked?: boolean }) {
  const [w, h] = sizes[name]
  const { t } = useT()
  return (
    // as wide as fits both ways; every strip is the same width, so islands and flags line up
    <span className="float relative block" style={{ width: `min(100cqw, ${(w / TALLEST) * 100}cqh)`, aspectRatio: `${w} / ${h}` }}>
      {/* still locked: the island sits a little in shadow */}
      <span aria-hidden className={`sprite absolute inset-0 ${locked ? 'brightness-[.62] saturate-[.55]' : ''}`} style={{ backgroundImage: `url(${import.meta.env.BASE_URL}islands/${name}.png)` }} />
      {/* a pixel padlock stands in the middle of the grass (art pixels: 226 up from the bottom), with a "why?" tag under it */}
      {locked && (
        <span className="absolute left-1/2 z-10 flex -translate-x-1/2 translate-y-1/2 flex-col items-center gap-1" style={{ bottom: `${(232 / h) * 100}%`, width: `${(64 / w) * 100}%` }}>
          <img src={`${import.meta.env.BASE_URL}islands/lock.svg`} alt="" aria-hidden className="w-full [image-rendering:pixelated] drop-shadow-[0_3px_0_rgb(0_0_0/.35)]" />
          {/* a label, not its own button: tapping the island opens its pop-up, which explains the lock */}
          <span className="pixel whitespace-nowrap bg-[#10263f] px-3.5 py-1.5 text-[15px] font-extrabold text-white">{t('arena.why_locked')}</span>
        </span>
      )}
      {/* the programme's flag, planted on the left corner of the grass (art pixels: x 46, 226 up from the bottom) */}
      <span aria-hidden className="absolute aspect-[70/104]" style={{ left: `${(46 / w) * 100}%`, bottom: `${(226 / h) * 100}%`, width: `${(70 / w) * 100}%` }}>
        <span className="absolute bottom-0 left-0 h-full w-[6%] min-w-[3px] rounded-t-full border border-black bg-[#6b4423]" />
        <span className="absolute -left-[3%] -top-[3%] size-[13%] rounded-full border border-black bg-[#ffcf02]" />
        <Flag logo={logo} />
      </span>
      <Walkers name={name} w={w} h={h} />
    </span>
  )
}

/** Learning level: one level per three lessons, never tied to money. */
export const LEVELS = ['side.lv1', 'side.lv2', 'side.lv3', 'side.lv4', 'side.lv5'] as const
export const levelOf = (lessons: number) => ({ n: Math.min(Math.floor(lessons / 3), 4) + 1, into: (lessons % 3) / 3 })

/** First-time Sir Vince guide for a screen: opens once (after the language question), can be replayed. */
export function useGuide(id: string) {
  const { state, set } = useDemo()
  const [on, setOn] = useState(() => !state.toured.includes(id))
  return {
    open: on && state.langPicked,
    show: () => setOn(true),
    done: () => { setOn(false); if (!state.toured.includes(id)) set(s => ({ toured: [...s.toured, id] })) },
  }
}

export default function Hakbang() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const nav = useNavigate()
  const { set } = useDemo()
  const messenger = useMessenger()
  // which game window is open: the island card, a unit's lessons, or one of the four buttons
  const [pop, setPop] = useState<Pop | null>(null)
  // a first-time visitor lands on the SEDPI island with Sir Vince's guide already open
  const [touring, setTouring] = useState(() => !state.guided)
  const [at, setAt] = useState(0)
  // Learn, Join and Invest always fly to their island; its guide opens only the first time
  const fly = (id: (typeof places)[number]['id']) => {
    setAt(places.findIndex(p => p.id === id))
    if (state.toured.includes(id)) return
    set({ toured: [...state.toured, id] })
    window.setTimeout(() => setTouring(true), 560) // after the islands finish turning, so the spotlight lands right
  }
  const startX = useRef<number | null>(null)
  const swiped = useRef(false)
  const stage = treeStage(state)
  const done = doneCount(state.lessonsDone)
  const lesson = nextLesson(state.lessonsDone)
  const today = DAYS.find(d => !state.lessonsDone.includes(d.lesson))
  const place = places[at]
  const open3 = opened(state)
  const locked = (place.id === 'kanegosyo' || place.id === 'kasosyo') && !open3
  // how far each island has grown: Usapang Pera with lessons, KaNegosyo and KaSosyo with joining and the first JVS
  const grow = { sedpi: 1, usapang: done < 2 ? 1 : done < 8 ? 2 : done < lessons.length ? 3 : 4, kanegosyo: stage, kasosyo: stage } as const
  const turn = (d: number) => setAt(x => (x + d + places.length) % places.length)

  // One action per island. Progress only where there is something real to count.
  const action: { to: string; label: string; sheet?: boolean } = {
    sedpi: { to: '/hamon', label: t('lx.start_hakbang') },
    usapang: { to: `/aralin/${lesson.id}`, label: t('arena.continue') },
    kanegosyo: { to: '/about/kanegosyo', label: t('arena.how') },
    kasosyo: stage >= 3 ? { to: '/invest', label: t('hakbang.plan_first_jvs') } : { to: '/sumali', label: t('lx.kasosyo_cta') },
  }[place.id]
  const video = { sedpi: 'TP02AggWXGo', usapang: units[0].lessons[0].video, kanegosyo: '3tuHx6yZlEM', kasosyo: 'mwtleYBpgZs' }[place.id]
  const open = () => { setPop({ k: 'island' }); if (place.id === 'sedpi') set({ watched: true }) }
  const go = () => (action.sheet ? open() : nav(action.to))
  const steps = [state.watched, state.lessonsDone.length > 1, state.rsvp.length > 0, daysDone(state) >= DAYS.length]
  // KaNegosyo and KaSosyo show learning milestones, not money
  const kn = ['3-1', '3-2', '3-3'].filter(l => state.lessonsDone.includes(l)).length
  const ks = [daysDone(state) >= DAYS.length, state.lessonsDone.includes('4-2'), stage >= 3].filter(Boolean).length
  const lv = levelOf(state.lessonsDone.length)
  const bar = {
    sedpi: { value: steps.filter(Boolean).length / 4, left: t('arena.steps'), right: `${steps.filter(Boolean).length}/4` },
    usapang: { value: daysDone(state) / DAYS.length, left: t('hamon.title'), right: `${daysDone(state)} / ${DAYS.length}` },
    // KaNegosyo and KaSosyo grow in four steps: start, learn, join, invest
    kanegosyo: { value: kn / 3, left: t('side.kn_bar'), right: `${kn}/3` },
    kasosyo: { value: ks / 3, left: t('side.ks_bar'), right: `${ks}/3` },
  }[place.id]
  const tiles: Record<(typeof places)[number]['id'], { colour: string; items: TileItem[] }> = {
    sedpi: { colour: 'bg-[#00918f]', items: [
      { icon: Play, label: t('arena.watch'), run: open, done: steps[0] },
      { icon: BookOpen, label: t('arena.learn'), to: '/learn', done: steps[1] },
      { icon: Tv, label: t('lx.t_talks'), to: '/talks', done: steps[2] },
      { icon: Compass, label: t('lx.t_programs'), run: () => fly('kanegosyo'), done: steps[3] },
    ] },
    usapang: { colour: 'bg-[#274b7f]', items: [
      { icon: Footprints, label: t('lx.t_hakbang'), to: '/hamon', done: daysDone(state) >= DAYS.length },
      { icon: BookOpen, label: t('lx.t_topics'), to: '/learn' },
      { icon: Tv, label: t('lx.t_talks'), to: '/talks' },
      { icon: Award, label: t('lx.t_progress'), to: '/progress' },
    ] },
    kanegosyo: { colour: open3 ? 'bg-[#d4161d]' : dark, items: [
      { icon: Info, label: t('arena.how_short'), run: () => setPop({ k: 'about', id: 'kanegosyo' }) },
      { icon: Store, label: t('arena.stories'), run: () => setPop({ k: 'stories' }) },
      { icon: BookOpen, label: t('lx.t_lesson'), to: '/aralin/3-3', done: state.lessonsDone.includes('3-3') },
      { icon: MessageCircle, label: t('arena.ask'), run: () => setPop({ k: 'ask' }) },
    ] },
    kasosyo: { colour: open3 ? 'bg-[#2e7d32]' : dark, items: [
      { icon: Info, label: t('arena.about'), run: () => setPop({ k: 'about', id: 'kasosyo' }) },
      { icon: ShieldCheck, label: t('lx.t_fees'), run: () => setPop({ k: 'fees' }) },
      { icon: BookOpen, label: t('lx.t_lesson'), to: '/aralin/4-2', done: state.lessonsDone.includes('4-2') },
      { icon: UserPlus, label: t('lx.t_seminar'), run: () => setPop({ k: 'join' }), done: stage >= 3 },
    ] },
  }

  return (
    <Screen className="fit arena-bg">
      <TopBar />

      {/* Four island towns: swipe, use the arrows, or tap one in the distance */}
      <section
        aria-roledescription="carousel"
        className="relative min-h-0 flex-1 touch-pan-y select-none overflow-hidden"
        onPointerDown={e => {
          // swipes that start near the screen's edges move between tabs; the middle turns the islands
          const r = e.currentTarget.getBoundingClientRect()
          if (e.clientX - r.left < r.width * 0.15 || r.right - e.clientX < r.width * 0.15) { startX.current = null; return }
          e.stopPropagation(); startX.current = e.clientX; swiped.current = false
        }}
        onPointerUp={e => {
          const dx = startX.current === null ? 0 : e.clientX - startX.current
          if (Math.abs(dx) > 40) { swiped.current = true; turn(dx < 0 ? 1 : -1) }
          startX.current = null
        }}
        onPointerCancel={() => { startX.current = null }}
      >
        {places.map((p, i) => {
          const spot = (i - at + places.length) % places.length
          return (
            // a tappable picture: the same actions also have real buttons (arrows, the main button)
            <div
              key={p.id}
              data-tour={spot === 0 ? 0 : undefined}
              onClick={() => { if (!swiped.current) { if (spot) setAt(i); else open() } }}
              className={`absolute inset-x-1 bottom-4 top-[7%] flex cursor-pointer origin-center items-end justify-center [container-type:size] transition-transform duration-500 ease-out ${spots[spot]}`}
            >
              <Island name={`${p.id}-${grow[p.id]}` as keyof typeof sizes} logo={p.logo} locked={(p.id === 'kanegosyo' || p.id === 'kasosyo') && !open3} />
            </div>
          )
        })}
        {[-1, 1].map(d => (
          <button key={d} onClick={() => turn(d)} aria-label={t(d < 0 ? 'arena.prev' : 'arena.more')} className={`absolute top-[74%] z-20 grid size-12 -translate-y-1/2 place-items-center ${d < 0 ? 'left-1' : 'right-1'}`}>
            {/* the outline sits on a wrapper: a filter on the clipped triangle itself would be clipped away */}
            <span className={`nudge block [filter:drop-shadow(0_0_1px_#10263f)_drop-shadow(0_0_1px_#10263f)_drop-shadow(0_0_1px_#10263f)_drop-shadow(0_3px_0_rgb(0_0_0/.4))] ${d < 0 ? 'nudge-left' : ''}`}>
              <span className={`block h-10 w-7 bg-white ${d < 0 ? '[clip-path:polygon(100%_0,0_50%,100%_100%)]' : '[clip-path:polygon(0_0,100%_50%,0_100%)]'}`} />
            </span>
          </button>
        ))}
        {/* top-left: who you are and your learning level; opens Me */}
        <div className="absolute left-1.5 top-2 z-20 flex flex-col items-start gap-2">
          <button onClick={() => nav('/progress')} className={`${block} gap-2 bg-[#10263f] py-1 pl-1 pr-3 text-left text-white`}>
            <img src={`${import.meta.env.BASE_URL}photos/mark-me.svg`} alt="" className="size-9 rounded-md bg-[#fdf3dc] p-0.5" />
            <span className="leading-tight">
              <span className="block text-[13px] font-extrabold">Bea · {t('side.level')} {lv.n}</span>
              <span className="block text-[11px] text-[#ffcf02]">{t(LEVELS[lv.n - 1])}</span>
              <span className="mt-0.5 block h-1.5 w-24 border border-black bg-black/40"><span className="block h-full bg-[#7ed321]" style={{ width: `${lv.into * 100}%` }} /></span>
            </span>
          </button>
          <Side icon={Newspaper} label={t('side.news')} colour="bg-[#c4521a]" dot onClick={() => setPop({ k: 'news' })} />
          <Side icon={MessageCircle} label={t('arena.side_ask')} colour="bg-[#8a5882]" onClick={() => setPop({ k: 'ask' })} />
        </div>
        {/* shortcuts stacked in the top-right corner of the sky */}
        <div className="absolute right-1.5 top-2 z-20 flex flex-col gap-2">
          <Side icon={HelpCircle} label={t('arena.side_guide')} colour="bg-[#00918f]" onClick={() => setTouring(true)} />
          <Side icon={Footprints} label={t('side.missions')} colour="bg-[#274b7f]" badge={today ? DAYS.indexOf(today) + 1 : undefined} onClick={() => setPop({ k: 'mission' })} />
          <Side icon={Tv} label={t('side.live')} colour="bg-[#c8321f]" pulse onClick={() => nav('/talks')} />
        </div>
      </section>

      {/* Same height on every island, so the island never jumps */}
      <div className="flex h-[222px] shrink-0 bg-gradient-to-t from-[#0f2f52]/80 via-[#0f2f52]/45 to-transparent ink-out flex-col items-center justify-end gap-2 px-4 pb-4 [@media(max-height:700px)]:h-[196px] [@media(max-height:700px)]:gap-1.5">
        <h1 className={`${block} min-h-10 gap-2 bg-[#fdf3dc] px-5 py-1 text-[19px] text-ink no-ink`} aria-live="polite">
          {/* the SEDPI logo already spells its name */}
          <img src={`${import.meta.env.BASE_URL}photos/${place.logo}`} alt={place.id === 'sedpi' ? place.name : ''} className="h-6 w-auto" /> {place.id !== 'sedpi' && place.name}
          {locked && <Lock size={18} strokeWidth={2.8} aria-label={t('arena.locked')} />}
        </h1>
        <div className="w-full text-white" data-tour="bar">
          <div className="flex justify-between text-[12px] font-bold"><span>{bar.left}</span><span className="text-[#ffcf02]">{bar.right}</span></div>
          <div className="mt-0.5 h-3 border-2 border-black bg-black/40" role="progressbar" aria-label={bar.left} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(bar.value * 100)}>
            <div className="h-full bg-[#7ed321]" style={{ width: `${bar.value * 100}%` }} />
          </div>
        </div>
        <Tiles {...tiles[place.id]} />
        <button onClick={go} data-tour={5} className={`${block} min-h-12 w-full max-w-[300px] gap-2 bg-[#ffb31a] text-[17px] text-[#14294a] no-ink`}>
          {action.sheet && <Play size={16} fill="currentColor" />} {action.label}
        </button>
      </div>

      {touring && (
        <Tour
          key={place.id}
          onDone={() => { setTouring(false); if (!state.guided) set({ guided: true }) }}
          steps={[0, 1, 2, 3, 4, 5].map(n => ({ at: String(n), text: t(`arena.t_${place.id}_${n}` as 'arena.t_sedpi_0') }))}
        />
      )}
      {pop && (() => {
        const close = () => setPop(null)
        const cta = (label: string, run: () => void) => <button onClick={run} className={`${block} mx-4 mt-4 min-h-12 w-[calc(100%-32px)] bg-[#ffb31a] text-[16px] text-[#14294a]`}>{label}</button>
        const card = 'pixel mx-4 bg-white'
        switch (pop.k) {
          case 'island': return (
            <Popup title={place.name} logo={place.logo} onClose={close}>
              <div className="px-3 pt-3"><Video id={video} title={place.name} /></div>
              {locked && (
                <div className="pixel mx-4 mt-3 flex items-start gap-3 bg-white p-3">
                  <img src={`${import.meta.env.BASE_URL}islands/lock.svg`} alt="" className="w-10 shrink-0 [image-rendering:pixelated]" />
                  <div>
                    <p className="text-[15px] font-extrabold leading-snug">{t('arena.why_title')}</p>
                    <p className="mt-0.5 text-[14px] leading-relaxed">{t('arena.why_body')}</p>
                  </div>
                </div>
              )}
              <p className="px-5 pt-3 text-[15px] leading-relaxed">{place.id === 'sedpi' ? t('hakbang.hero_overview') : t(`about.${place.id}_line` as 'about.usapang_line')}</p>
              {(place.id === 'kanegosyo' || place.id === 'kasosyo') && (
                <div className="mx-4 mt-3 flex items-end gap-2">
                  <span className="sprite-still block h-[54px] w-[42px] shrink-0" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}town/vince.png)` }} />
                  <p className="pixel flex-1 bg-white p-3 text-[14px] font-semibold leading-snug"><span className="block text-[11px] font-extrabold uppercase text-[#00918f]">Sir Vince</span>{t('lx.island_handover')}</p>
                </div>
              )}
              <button onClick={() => { close(); setTouring(true) }} className={`${block} mx-4 mt-4 min-h-12 w-[calc(100%-32px)] gap-2 bg-[#00918f] text-[16px] text-white`}>
                <Compass size={18} /> {t('arena.show_around')}
              </button>
              {place.id === 'sedpi' && (
                <div className="px-4 pt-4">
                  <p className="text-[12px] font-extrabold uppercase tracking-wide text-muted">{t('arena.read_more')}</p>
                  <ul className="mt-1.5 grid gap-2">
                    {reading.map(r => (
                      <li key={r.url}>
                        <a href={r.url} target="_blank" rel="noreferrer" className="pixel flex min-h-12 items-center gap-3 bg-white px-3 py-2">
                          <span className="flex-1">
                            <span className="block text-[14px] font-bold leading-snug">{t(r.title)}</span>
                            <span className="block text-[12px] text-muted">sedpi.com</span>
                          </span>
                          <ExternalLink size={17} className="shrink-0 text-[#00918f]" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {/* SEDPI's pop-up only explains; the next step is learning on Usapang Pera */}
              {place.id === 'sedpi' ? cta(t('arena.understood'), () => { close(); fly('usapang') }) : cta(action.label, () => nav(action.to))}
            </Popup>
          )
          case 'about': {
            const p = programs.find(x => x.id === pop.id)!
            return (
              <Popup title={p.name} logo={p.logo} onClose={close}>
                <Photo slot={p.photo} quiet className="h-40 border-b-[3px] border-black" />
                <h3 className="px-5 pt-4 text-[20px] font-extrabold leading-tight">{t(`about.${p.id}_title`)}</h3>
                <p className="px-5 pt-2 text-[14.5px] leading-relaxed">{t(`about.${p.id}_body`)}</p>
                <ul className="grid grid-cols-3 gap-2 px-4 pt-4">
                  {([1, 2, 3] as const).map(n => {
                    const [figure, label] = t(`about.${p.id}_f${n}`).split('|')
                    return (
                      <li key={n} className="pixel bg-[#10263f] p-2 text-white">
                        <p className="font-display text-[17px] font-extrabold leading-tight text-[#ffcf02]">{figure}</p>
                        <p className="mt-0.5 text-[11px] leading-snug">{label}</p>
                      </li>
                    )
                  })}
                </ul>
                {p.id === 'kasosyo' ? cta(t('arena.join'), () => setPop({ k: 'join' })) : cta(t('arena.stories'), () => setPop({ k: 'stories' }))}
                <a href={p.source} target="_blank" rel="noreferrer" className="mt-2 block text-center text-[12.5px] text-muted underline">{t('about.source')}</a>
              </Popup>
            )
          }
          case 'stories': return (
            <Popup title={t('dashboard.watch_their_stories')} logo="mark-kanegosyo.png" onClose={close}>
              <div className="grid grid-cols-2 gap-2 px-4 pt-4">
                {(['stat_partners', 'stat_lent'] as const).map(k => (
                  <div key={k} className="pixel bg-[#d4161d] p-3 text-white">
                    <p className="font-display text-[24px] font-extrabold leading-tight text-[#ffcf02]">{t(`dashboard.${k}`)}</p>
                    <p className="text-[12px] leading-snug">{t(`dashboard.${k}_label`)}</p>
                  </div>
                ))}
              </div>
              <div className="grid gap-3 px-4 pt-4">
                {stories.map(v => (
                  <div key={v.video} className={`${card} overflow-hidden !mx-0`}>
                    <Video id={v.video} title={t(v.title)} />
                    <p className="px-3 py-2 text-[14px] font-semibold leading-snug">{t(v.title)}</p>
                  </div>
                ))}
              </div>
            </Popup>
          )
          case 'ask': return (
            <Popup title={t('arena.ask_title')} onClose={close}>
              <div className="flex items-start gap-3 px-5 pt-5">
                <span className="grid size-14 shrink-0 place-items-center rounded-xl border-[2.5px] border-black bg-[#ffcf02]"><MessageCircle size={28} /></span>
                <p className="text-[14.5px] leading-relaxed">{t('ui.zion_is_sedpi_coops_member_relations')}</p>
              </div>
              {cta(t('ui.message_zion'), () => { messenger(); close() })}
            </Popup>
          )
          case 'learn': {
            return (
              <Popup title="Usapang Pera" logo="mark-usapang.png" onClose={close}>
                <div className="px-4 pt-4">
                  <div className="flex justify-between text-[12.5px] font-bold"><span>{t('course.progress')}</span><span>{done}/{lessons.length}</span></div>
                  <div className="mt-0.5 h-3 border-2 border-black bg-[#163a5c]"><div className="h-full bg-[#7ed321]" style={{ width: `${(done / lessons.length) * 100}%` }} /></div>
                </div>
                <button onClick={() => nav(`/aralin/${lesson.id}`)} className="pixel mx-4 mt-4 flex w-[calc(100%-32px)] items-center gap-3 bg-white p-2 text-left">
                  <img src={thumb(lesson.video)} alt="" className="h-14 w-20 shrink-0 rounded-md border-2 border-black object-cover" />
                  <span className="flex-1">
                    <span className="block text-[11px] font-bold uppercase text-muted">{t('arena.continue')}</span>
                    <span className="block text-[14.5px] font-extrabold leading-snug">{tx(lesson.title)}</span>
                  </span>
                  <Play size={18} fill="currentColor" className="mr-1 shrink-0" />
                </button>
                <ul className="grid gap-2 px-4 pt-3">
                  {units.map(u => (
                    <li key={u.id}>
                      <button onClick={() => setPop({ k: 'unit', u })} className="pixel flex w-full items-center gap-3 bg-white p-2 text-left">
                        <span className={`grid size-10 shrink-0 place-items-center rounded-lg border-2 border-black font-display text-[18px] font-extrabold text-white ${tile[u.letter]}`}>{u.letter}</span>
                        <span className="flex-1 text-[14px] font-bold leading-snug">{tx(u.title)}</span>
                        <span className="text-[12px] font-bold text-muted">{u.lessons.filter(l => state.lessonsDone.includes(l.id)).length}/{u.lessons.length}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Popup>
            )
          }
          case 'unit': {
            const u = pop.u
            return (
              <Popup title={`${SEXY[u.letter].word} · ${tx(u.title)}`} onClose={close}>
                <div className="flex items-center gap-3 px-4 pt-4">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-xl border-[2.5px] border-black font-display text-[22px] font-extrabold text-white ${tile[u.letter]}`}>{u.letter}</span>
                  <p className="text-[14px] leading-snug"><b className="block">{tx(u.badge)}</b>{t(`course.sexy_${u.letter.toLowerCase() as 's' | 'e' | 'x' | 'y'}`)}</p>
                </div>
                <ul className="grid gap-2 px-4 pt-3">
                  {u.lessons.map(l => (
                    <li key={l.id}>
                      <Link to={`/aralin/${l.id}`} className="pixel flex min-h-12 items-center gap-3 bg-white px-3 py-2 text-[14px] font-semibold leading-snug">
                        <span className={`grid size-7 shrink-0 place-items-center rounded-full ${state.lessonsDone.includes(l.id) ? 'bg-[#2e7d32] text-white' : 'bg-placeholder'}`}>
                          {state.lessonsDone.includes(l.id) ? <Check size={16} /> : <Play size={12} fill="currentColor" />}
                        </span>
                        {tx(l.title)}
                      </Link>
                    </li>
                  ))}
                </ul>
                {cta(t('course.unit_quiz'), () => nav(`/aralin/quiz/${u.id}`))}
              </Popup>
            )
          }
          case 'join': return (
            <Popup title={t('sumali.join_kasosyo')} logo="mark-kasosyo.png" onClose={close}>
              <ol className="grid grid-cols-4 gap-2 px-4 pt-5">
                {(['learn', 'you', 'terms', 'pay'] as const).map((k, i) => (
                  <li key={k} className="flex flex-col items-center gap-1 text-center">
                    <span className={`grid size-11 place-items-center rounded-xl border-[2.5px] border-black font-display text-[18px] font-extrabold text-white ${stage >= 3 ? 'bg-[#2e7d32]' : 'bg-[#163a5c]'}`}>{stage >= 3 ? <Check size={20} /> : i + 1}</span>
                    <span className="text-[12px] font-bold">{t(`sumali.${k}`)}</span>
                  </li>
                ))}
              </ol>
              <p className="px-5 pt-4 text-[14.5px] leading-relaxed">{t('hakbang.free_desc')}</p>
              {stage >= 3 ? cta(t('arena.first_jvs'), () => setPop({ k: 'invest' })) : cta(t('hakbang.hero_join'), () => nav('/sumali'))}
            </Popup>
          )
          case 'invest': return (
            <Popup title={t('arena.first_jvs')} logo="mark-kasosyo.png" onClose={close}>
              <div className="mx-auto mt-2 h-[190px] w-[64%] [container-type:size]">
                <span className="flex size-full items-end justify-center"><Island name={`kasosyo-${grow.kasosyo}` as keyof typeof sizes} logo="mark-kasosyo.png" /></span>
              </div>
              <h3 className="px-5 pt-2 text-center text-[19px] font-extrabold">{t('hakbang.plan_first_jvs')}</h3>
              <p className="px-5 pt-1 text-center text-[14.5px] leading-relaxed">{t(stage >= 3 ? 'hakbang.plan_first_jvs_desc' : 'locked.body')}</p>
              {stage >= 3 ? cta(t('arena.first_jvs'), () => nav('/invest')) : cta(t('arena.join'), () => setPop({ k: 'join' }))}
            </Popup>
          )
          case 'mission': {
            const l = today && lessons.find(x => x.id === today.lesson)
            return (
              <Popup title={t('side.m_title')} onClose={close}>
                {today && l ? (
                  <>
                    <div className="mx-4 mt-4 overflow-hidden rounded-xl border-2 border-black">
                      <img src={thumb(l.video)} alt="" className="h-32 w-full object-cover" />
                    </div>
                    <p className="px-5 pt-3 text-[12px] font-extrabold uppercase tracking-wide text-[#00918f]">{t('side.m_day')} {DAYS.indexOf(today) + 1} / {DAYS.length} · Unang Hakbang</p>
                    <ol className="grid gap-2 px-4 pt-2">
                      <li className="pixel flex items-start gap-3 bg-white p-3"><Play size={18} className="mt-0.5 shrink-0 text-[#274b7f]" /><span><span className="block text-[11.5px] font-bold uppercase text-muted">{t('side.m_lesson')}</span><span className="text-[14.5px] font-bold leading-snug">{tx(l.title)}</span></span></li>
                      <li className="pixel flex items-start gap-3 bg-white p-3"><Footprints size={18} className="mt-0.5 shrink-0 text-[#00918f]" /><span><span className="block text-[11.5px] font-bold uppercase text-muted">{t('side.m_step')}</span><span className="text-[14.5px] font-bold leading-snug">{t(today.step)}</span></span></li>
                    </ol>
                    <p className="px-5 pt-3 text-[13px] leading-snug text-muted">{t('side.m_reward')}</p>
                    {cta(t('side.m_go'), () => nav(`/aralin/${today.lesson}`))}
                    <button onClick={close} className="mx-auto mt-2 block min-h-10 text-[13.5px] font-bold text-muted underline">{t('side.m_later')}</button>
                  </>
                ) : (
                  <>
                    <p className="px-5 pt-5 text-[15px] leading-relaxed">{t('side.m_alldone')}</p>
                    {cta(t('side.m_browse'), () => nav('/learn'))}
                  </>
                )}
              </Popup>
            )
          }
          case 'news': return (
            <Popup title={t('side.news_title')} onClose={close}>
              <ul className="grid gap-2 px-4 pt-4">
                {([['side.n1', '/talks'], ['side.n2', '/aralin/1-4'], ['side.n3', '/app/kwento'], ['side.n4', '/learn']] as const).map(([k, to]) => (
                  <li key={k}>
                    <button onClick={() => nav(to)} className="pixel flex w-full items-center gap-3 bg-white p-3 text-left">
                      <Newspaper size={18} className="shrink-0 text-[#c4521a]" />
                      <span className="flex-1 text-[14px] font-semibold leading-snug">{t(k)}</span>
                      <span className="text-[12px] font-bold text-teal">{t('side.open')}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="px-5 pt-2 text-[11.5px] text-muted">{t('side.news_note')}</p>
            </Popup>
          )
          case 'fees': return (
            <Popup title={t('hamon.before_title')} logo="mark-kasosyo.png" onClose={close}>
              <ul className="grid gap-2 px-4 pt-4">
                {(['f1', 'f2', 'f3', 'f4', 'f5'] as const).map(k => (
                  <li key={k} className="pixel flex gap-2 bg-white p-3 text-[14px] leading-snug"><Check size={17} className="mt-0.5 shrink-0 text-[#00918f]" /> {t(`hamon.${k}`)}</li>
                ))}
              </ul>
              {cta(t('lx.kasosyo_cta'), () => setPop({ k: 'join' }))}
            </Popup>
          )
          case 'savings': return (
            <Popup title={t('dashboard.your_investments')} logo="mark-kasosyo.png" onClose={close}>
              {stage >= 3 ? (
                <>
                  <div className="pixel mx-4 mt-4 bg-[#2e7d32] p-4 text-white">
                    <p className="text-[13px] font-bold">{t('dashboard.total_in_kasosyo')}</p>
                    <p className="font-display text-[30px] font-extrabold">{peso(1000 + (state.jvs?.amount ?? 0))}</p>
                  </div>
                  <ul className="grid gap-2 px-4 pt-3">
                    <li className="pixel flex justify-between bg-white p-3 text-[14px] font-bold"><span>Share capital</span><span>{peso(1000)}</span></li>
                    {state.jvs && <li className="pixel flex justify-between bg-white p-3 text-[14px] font-bold"><span>JVS</span><span>{peso(state.jvs.amount)}</span></li>}
                  </ul>
                  {state.jvs ? cta(t('arena.savings'), () => nav('/app')) : cta(t('arena.first_jvs'), () => setPop({ k: 'invest' }))}
                </>
              ) : (
                <>
                  <h3 className="px-5 pt-5 text-[19px] font-extrabold leading-tight">{t('locked.title')}</h3>
                  <p className="px-5 pt-2 text-[14.5px] leading-relaxed">{t('locked.body')}</p>
                  {cta(t('arena.join'), () => setPop({ k: 'join' }))}
                </>
              )}
            </Popup>
          )
        }
      })()}
    </Screen>
  )
}
