import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import sizes from '../data/islands.json'
import { BookOpen, Check, ChevronLeft, ChevronRight, Info, MessageCircle, Play, Sprout, Store, UserPlus, Wallet, X, type LucideIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Screen, SEXY, SexyBadge, TopBar, useMessenger } from '../components/ui'
import { doneCount, lessons, nextLesson, units, type Unit } from '../data/syllabus'
import { embed } from './Course'
import { treeStage, useDemo, useT } from '../state'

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
      {units.map(u => {
        const done = u.lessons.filter(l => state.lessonsDone.includes(l.id)).length
        return (
          <li key={u.id}>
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

/** A sheet that slides over the arena (native dialog: Esc and focus come free). */
function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useT()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => { if (e.target === ref.current) onClose() }}
      aria-label={title}
      className="mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-paper p-0 text-ink backdrop:bg-black/60"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-line bg-paper px-4 py-2">
        <h2 className="text-[18px] font-extrabold leading-tight">{title}</h2>
        <button onClick={onClose} aria-label={t('arena.close')} className="grid size-11 shrink-0 place-items-center rounded-full"><X size={22} /></button>
      </div>
      <div className="pb-6">{children}</div>
    </dialog>
  )
}

/** The island card: pops up from the middle like a game window, with a red X in the corner. */
function Popup({ title, logo, onClose, children }: { title: string; logo: string; onClose: () => void; children: ReactNode }) {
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
          <img src={`${import.meta.env.BASE_URL}photos/${logo}`} alt="" className={`h-7 w-auto ${logo === 'sedpi-logo.png' ? 'brightness-0 invert' : ''}`} />
          <h2 className="text-[19px] font-extrabold leading-tight">{logo === 'sedpi-logo.png' ? '' : title}</h2>
        </div>
        {children}
      </div>
      <button onClick={onClose} aria-label={t('arena.close')} className={`${block} absolute -right-1.5 -top-2.5 size-11 bg-[#e8402e] text-white`}><X size={24} strokeWidth={3.5} /></button>
    </dialog>
  )
}

type TileItem = { icon: LucideIcon; label: string; to?: string; run?: () => void; done?: boolean }

/** Four square buttons under each island, the same size and place as the SEXY badges on Usapang Pera. */
function Tiles({ items, colour }: { items: TileItem[]; colour: string }) {
  const nav = useNavigate()
  return (
    <ul className="grid w-full grid-cols-4 gap-2">
      {items.map(it => (
        <li key={it.label}>
          <button onClick={() => (it.run ? it.run() : nav(it.to!))} className="flex w-full flex-col items-center gap-1 text-center">
            <span className="relative">
              <span className={`grid size-11 place-items-center rounded-xl border-[2.5px] border-black text-white shadow-[0_4px_0_rgb(0_0_0/.45)] ${it.done === false ? 'bg-[#163a5c]' : colour}`}>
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

// Townsfolk on the SEDPI island (pixel-tinyquest sprites, 16-frame walks in 4 facings). They pace between two
// points along the island's grid, in art pixels of sedpi-1: [sheet, frame w, h, from x,y, to x,y, seconds].
const walkers = [
  ['vince', 21, 27, 90, 124, 126, 142, 7],
  ['ana', 19, 27, 150, 152, 206, 180, 9],
  ['ramon', 21, 27, 228, 128, 284, 156, 8],
] as const

function Walkers({ w, h }: { w: number; h: number }) {
  return walkers.map(([who, fw, fh, x0, y0, x1, y1, secs]) => (
    // the feet (anchor 10, 24) ride the path; the sheet faces right going out and left coming back
    <span
      key={who}
      className="walker absolute"
      style={{
        width: `${(fw / w) * 100}%`, height: `${(fh / h) * 100}%`, animationDuration: `${secs}s`,
        ['--x0' as string]: `${((x0 - 10) / w) * 100}%`, ['--y0' as string]: `${((y0 - 24) / h) * 100}%`,
        ['--x1' as string]: `${((x1 - 10) / w) * 100}%`, ['--y1' as string]: `${((y1 - 24) / h) * 100}%`,
      } as CSSProperties}
    >
      <span className="walk block size-full" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}town/${who}.png)`, animationDuration: `1s, ${secs}s` }} />
    </span>
  ))
}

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

function Island({ name, logo }: { name: keyof typeof sizes; logo: string }) {
  const [w, h] = sizes[name]
  return (
    // as wide as fits both ways; every strip is the same width, so islands and flags line up
    <span aria-hidden className="float relative block" style={{ width: `min(100cqw, ${(w / TALLEST) * 100}cqh)`, aspectRatio: `${w} / ${h}` }}>
      <span className="sprite absolute inset-0" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}islands/${name}.png)` }} />
      {/* the programme's flag, planted on the left corner of the grass (art pixels: x 46, 226 up from the bottom) */}
      <span className="absolute aspect-[70/104]" style={{ left: `${(46 / w) * 100}%`, bottom: `${(226 / h) * 100}%`, width: `${(70 / w) * 100}%` }}>
        <span className="absolute bottom-0 left-0 h-full w-[6%] min-w-[3px] rounded-t-full border border-black bg-[#6b4423]" />
        <span className="absolute -left-[3%] -top-[3%] size-[13%] rounded-full border border-black bg-[#ffcf02]" />
        <Flag logo={logo} />
      </span>
      {name === 'sedpi-1' && <Walkers w={w} h={h} />}
    </span>
  )
}

export default function Hakbang() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const nav = useNavigate()
  const { set } = useDemo()
  const messenger = useMessenger()
  const [sheet, setSheet] = useState<Unit | null>(null)
  const [card, setCard] = useState(false)
  const [at, setAt] = useState(0)
  const startX = useRef<number | null>(null)
  const swiped = useRef(false)
  const stage = treeStage(state)
  const done = doneCount(state.lessonsDone)
  const lesson = nextLesson(state.lessonsDone)
  const place = places[at]
  // how far each island has grown: Usapang Pera with lessons, KaNegosyo and KaSosyo with joining and the first JVS
  const grow = { sedpi: 1, usapang: done < 2 ? 1 : done < 8 ? 2 : done < lessons.length ? 3 : 4, kanegosyo: stage, kasosyo: stage } as const
  const turn = (d: number) => setAt(x => (x + d + places.length) % places.length)

  // One action per island. Progress only where there is something real to count.
  const action: { to: string; label: string; sheet?: boolean } = {
    sedpi: { to: '/aralin', label: t('arena.tour'), sheet: true },
    usapang: { to: `/aralin/${lesson.id}`, label: t('arena.continue') },
    kanegosyo: { to: '/about/kanegosyo', label: t('arena.how') },
    kasosyo: stage >= 3 ? { to: '/invest', label: t('hakbang.plan_first_jvs') } : { to: '/sumali', label: t('hakbang.hero_join') },
  }[place.id]
  const open = () => { setCard(true); if (place.id === 'sedpi') set({ watched: true }) }
  const go = () => (action.sheet ? open() : nav(action.to))
  const steps = [state.watched, done > 0, stage >= 3, stage >= 4]
  const bar = {
    sedpi: { value: steps.filter(Boolean).length / 4, left: t('arena.steps'), right: `${steps.filter(Boolean).length}/4` },
    usapang: { value: done / lessons.length, left: t('course.progress'), right: `${done}/${lessons.length}` },
    // KaNegosyo and KaSosyo grow in four steps: start, learn, join, invest
    kanegosyo: { value: (stage - 1) / 3, left: t('arena.grows'), right: `${t('arena.stage')} ${stage}/4` },
    kasosyo: { value: (stage - 1) / 3, left: t(`hakbang.stage_${stage}`), right: t('arena.goal') },
  }[place.id]
  const tiles: Record<'sedpi' | 'kanegosyo' | 'kasosyo', { colour: string; items: TileItem[] }> = {
    sedpi: { colour: 'bg-[#00918f]', items: [
      { icon: Play, label: t('arena.watch'), run: open, done: steps[0] },
      { icon: BookOpen, label: t('arena.learn'), to: '/aralin', done: steps[1] },
      { icon: UserPlus, label: t('arena.join'), to: '/sumali', done: steps[2] },
      { icon: Sprout, label: t('arena.invest'), to: stage >= 3 ? '/invest' : '/sumali', done: steps[3] },
    ] },
    kanegosyo: { colour: 'bg-[#d4161d]', items: [
      { icon: Info, label: t('arena.how_short'), to: '/about/kanegosyo' },
      { icon: Store, label: t('arena.stories'), to: '/app/kwento' },
      { icon: MessageCircle, label: t('arena.ask'), run: messenger },
      { icon: UserPlus, label: t('arena.join'), to: '/sumali' },
    ] },
    kasosyo: { colour: 'bg-[#2e7d32]', items: [
      { icon: Info, label: t('arena.about'), to: '/about/kasosyo' },
      { icon: UserPlus, label: t('arena.join'), to: '/sumali', done: stage >= 3 },
      { icon: Sprout, label: t('arena.first_jvs'), to: stage >= 3 ? '/invest' : '/sumali', done: stage >= 4 },
      { icon: Wallet, label: t('arena.savings'), to: '/app' },
    ] },
  }

  return (
    <Screen className="fit arena-bg">
      <TopBar />

      {/* Four island towns: swipe, use the arrows, or tap one in the distance */}
      <section
        aria-roledescription="carousel"
        className="relative min-h-0 flex-1 touch-pan-y select-none overflow-hidden"
        onPointerDown={e => { startX.current = e.clientX; swiped.current = false }}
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
            <button
              key={p.id}
              aria-label={p.name}
              onClick={() => { if (!swiped.current) { if (spot) setAt(i); else open() } }}
              className={`absolute inset-x-1 bottom-4 top-[7%] flex origin-center items-end justify-center [container-type:size] transition-transform duration-500 ease-out ${spots[spot]}`}
            >
              <Island name={`${p.id}-${grow[p.id]}` as keyof typeof sizes} logo={p.logo} />
            </button>
          )
        })}
        {[-1, 1].map(d => (
          <button key={d} onClick={() => turn(d)} aria-label={t(d < 0 ? 'arena.prev' : 'arena.more')} className={`${block} absolute top-1/2 z-20 size-10 bg-white text-ink ${d < 0 ? 'left-2' : 'right-2'}`}>
            {d < 0 ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
          </button>
        ))}
      </section>

      {/* Same height on every island, so the island never jumps */}
      <div className="flex h-[222px] shrink-0 bg-gradient-to-t from-[#0f2f52]/80 via-[#0f2f52]/45 to-transparent [text-shadow:0_1px_2px_rgb(0_0_0/.6)] flex-col items-center justify-end gap-2 px-4 pb-4 [@media(max-height:700px)]:h-[196px] [@media(max-height:700px)]:gap-1.5">
        <h1 className={`${block} min-h-10 gap-2 bg-[#fdf3dc] px-5 py-1 text-[19px] text-ink [text-shadow:none]`} aria-live="polite">
          {/* the SEDPI logo already spells its name */}
          <img src={`${import.meta.env.BASE_URL}photos/${place.logo}`} alt={place.id === 'sedpi' ? place.name : ''} className="h-6 w-auto" /> {place.id !== 'sedpi' && place.name}
        </h1>
        <div className="w-full text-white">
          <div className="flex justify-between text-[12px] font-bold"><span>{bar.left}</span><span className="text-[#ffcf02]">{bar.right}</span></div>
          <div className="mt-0.5 h-3 border-2 border-black bg-black/40" role="progressbar" aria-label={bar.left} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(bar.value * 100)}>
            <div className="h-full bg-[#7ed321]" style={{ width: `${bar.value * 100}%` }} />
          </div>
        </div>
        {place.id === 'usapang' ? (
          // the same SEXY badges as on the lessons screen; tap one for its lessons
          <div className="w-full" aria-label={t('hakbang.badges_title')}>
            <Badges onPick={setSheet} />
          </div>
        ) : (
          <Tiles {...tiles[place.id]} />
        )}
        <button onClick={go} className={`${block} min-h-12 w-full max-w-[300px] gap-2 bg-[#ffb31a] text-[17px] text-[#14294a] [text-shadow:none]`}>
          {action.sheet && <Play size={16} fill="currentColor" />} {action.label}
        </button>
      </div>

      {card && (
        <Popup title={place.name} logo={place.logo} onClose={() => setCard(false)}>
          {place.id === 'sedpi' ? (
            <>
              <iframe className="aspect-video w-full border-b-[3px] border-black" src={embed('TP02AggWXGo')} title={t('hakbang.sedpi_video')} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
              <p className="px-5 pt-4 text-[15px] leading-relaxed">{t('hakbang.hero_overview')}</p>
            </>
          ) : (
            <>
              <div className="mx-auto mt-2 h-[230px] w-[78%] [container-type:size]">
                <span className="flex size-full items-end justify-center"><Island name={`${place.id}-${grow[place.id]}` as keyof typeof sizes} logo={place.logo} /></span>
              </div>
              <p className="px-5 pt-1 text-center text-[15px] leading-relaxed">{t(`about.${place.id}_line` as 'about.usapang_line')}</p>
            </>
          )}
          <div className="grid gap-2 px-4 pt-4">
            <Link to={place.id === 'sedpi' ? '/sumali' : action.to} className={`${block} min-h-12 bg-[#ffb31a] text-[16px] text-[#14294a]`}>{place.id === 'sedpi' ? t('hakbang.hero_join') : action.label}</Link>
          </div>
        </Popup>
      )}
      {sheet && (
        <Sheet title={`${SEXY[sheet.letter].word} · ${tx(sheet.title)}`} onClose={() => setSheet(null)}>
          <div className="flex items-center gap-3 px-4 pt-3">
            <SexyBadge letter={sheet.letter} size="lg" />
            <p className="text-[14px] leading-snug">
              <b className="block">{tx(sheet.badge)}</b>
              {t(`course.sexy_${sheet.letter.toLowerCase() as 's' | 'e' | 'x' | 'y'}`)}
            </p>
          </div>
          <ul className="grid gap-2 px-4 pt-3">
            {sheet.lessons.map(l => (
              <li key={l.id}>
                <Link to={`/aralin/${l.id}`} className="flex min-h-12 items-center gap-3 pixel bg-card px-3 py-2 text-[14px] font-semibold leading-snug">
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full ${state.lessonsDone.includes(l.id) ? 'bg-[#2e7d32] text-white' : 'bg-placeholder'}`}>
                    {state.lessonsDone.includes(l.id) ? <Check size={16} /> : <Play size={12} fill="currentColor" />}
                  </span>
                  {tx(l.title)}
                </Link>
              </li>
            ))}
          </ul>
          <Link to={`/aralin/quiz/${sheet.id}`} className="mx-4 mt-3 flex min-h-12 items-center justify-center rounded-full bg-[#274b7f] text-[14.5px] font-bold text-white">{t('course.unit_quiz')}</Link>
        </Sheet>
      )}
    </Screen>
  )
}
