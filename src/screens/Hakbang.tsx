import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check, Play, Settings, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { size } from '../components/Art'
import { Screen, SEXY, SexyBadge } from '../components/ui'
import { doneCount, nextLesson, units, type Unit } from '../data/syllabus'
import { ProgramTiles } from './About'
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
  // On Home the badges are solid square tiles: dark until lessons are done, colour fills clockwise.
  const face = (u: Unit, lit = true) => onPick
    ? <span aria-label={SEXY[u.letter].word} className={`grid size-14 place-items-center rounded-xl border-[2.5px] border-black font-display text-[24px] font-extrabold text-white ${lit ? tile[u.letter] : 'bg-[#163a5c] shadow-[0_4px_0_rgb(0_0_0/.45)]'}`}>{u.letter}</span>
    : <SexyBadge letter={u.letter} size="lg" />
  return (
    <ul ref={list} className={`grid grid-cols-4 gap-2 ${onPick ? 'mt-1.5' : 'mt-3'}`}>
      {units.map(u => {
        const done = u.lessons.filter(l => state.lessonsDone.includes(l.id)).length
        return (
          <li key={u.id}>
            <Tag onClick={onPick && (() => onPick(u))} className="flex w-full flex-col items-center gap-1 text-center">
            <span className="relative">
              <span className={`block ${onPick ? '' : 'opacity-30 grayscale'}`}>{face(u, !onPick)}</span>
              <span aria-hidden className="clock absolute inset-0" style={{ '--p': `${seen ? (done / u.lessons.length) * 360 : 0}deg` } as CSSProperties}>
                {face(u)}
              </span>
              {state.unitsPassed.includes(u.id) && <Check size={18} strokeWidth={3.5} className="absolute -bottom-1 -right-1 rounded-full bg-[#2e7d32] p-0.5 text-white" />}
            </span>
            <span className={`text-[11px] font-semibold leading-tight ${onPick ? 'text-white' : done ? '' : 'text-muted'}`}>{tx(u.badge)}</span>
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

/** Small floating island in SEDPI colours for the tree to stand on. */
function Island() {
  return (
    <svg viewBox="0 0 300 190" className="absolute bottom-0 left-0 w-full" aria-hidden shapeRendering="crispEdges">
      <ellipse cx="150" cy="180" rx="80" ry="8" fill="#000" opacity=".22" />
      <path d="M10 70 150 140v34l-36-14-22 4-30-28-30-6z" fill="#9a6a45" />
      <path d="M290 70 150 140v34l34-20 26 2 24-30 34-8z" fill="#7a4f33" />
      <path d="M10 70 150 140 290 70v12L150 152 10 82z" fill="#6f9a2c" />
      <path d="M150 0 290 70 150 140 10 70z" fill="#b3d334" />
      <path d="M150 16 258 70 150 124 42 70z" fill="#c3df52" />
      {[[62, 70, '#e81e26'], [96, 94, '#ffcf02'], [232, 66, '#8a5882'], [204, 92, '#f36b36'], [110, 40, '#ffffff'], [196, 42, '#00aaad']].map(([x, y, c]) => (
        <path key={`${x}`} d={`M${x} ${Number(y) - 4}l7 4-7 4-7-4z`} fill={String(c)} />
      ))}
    </svg>
  )
}

export default function Hakbang() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const nav = useNavigate()
  const [sheet, setSheet] = useState<Unit | 'sedpi' | null>(null)
  const [watering, setWatering] = useState(false)
  const stage = treeStage(state)
  const done = doneCount(state.lessonsDone)
  const lesson = nextLesson(state.lessonsDone)
  const water = () => { setWatering(true); window.setTimeout(() => nav(`/aralin/${lesson.id}`), 550) }
  // Progress to the first ₱10K: four tree stages, the first one fills with the first lesson or two.
  const progress = stage === 1 ? Math.min(done, 2) / 6 : (stage - 1) / 3

  return (
    <Screen className="fit arena-bg">
      <header className="flex h-12 shrink-0 items-center justify-between px-3">
        <img src={`${import.meta.env.BASE_URL}photos/sedpi-logo.png`} alt="SEDPI" className="h-7 w-auto brightness-0 invert" />
        <Link to="/app/ako" aria-label={t('ui.settings')} className="grid size-11 place-items-center text-white"><Settings size={22} /></Link>
      </header>

      <div className="flex shrink-0 gap-2.5 px-3 pt-1">
        <button onClick={() => setSheet('sedpi')} className={`${block} min-h-12 flex-1 gap-1.5 bg-[#ffcf02] px-3 text-[14px] text-ink`}>
          <Play size={16} fill="currentColor" /> {t('hakbang.sedpi_video')}
        </button>
        <Link to="/sumali" className={`${block} min-h-12 bg-white px-4 text-[14px] text-ink`}>{t('hakbang.hero_join')}</Link>
      </div>

      {/* The arena: your tree on its island. Tap it to open the next lesson. */}
      <section className="flex min-h-0 flex-1 flex-col pb-1">
        <button onClick={water} className="relative min-h-0 flex-1" aria-label={t('hakbang.water_learn')}>
          <span className="absolute bottom-1 left-1/2 top-1 aspect-[290/322] -translate-x-1/2">
            <Island />
            <img
              src={`${import.meta.env.BASE_URL}photos/plant-${stage}.png`}
              alt={`${t('hakbang.tree_title')}: ${t(`hakbang.stage_${stage}`)}`}
              style={{ width: `${(size[stage][0] * 2 / 290) * 100}%`, bottom: `${(84 / 322) * 100}%` }}
              className={`absolute left-1/2 max-w-none -translate-x-1/2 origin-bottom transition-transform duration-500 [image-rendering:pixelated] ${watering ? 'scale-110' : ''}`}
            />
          </span>
        </button>
        <div className="px-6 text-white">
          <div className="flex justify-between text-[12px] font-bold">
            <span>{t(`hakbang.stage_${stage}`)}</span>
            <span className="text-[#ffcf02]">{t('arena.goal')}</span>
          </div>
          <div className="relative mt-1 h-3 border-2 border-black bg-black/40" role="progressbar" aria-label={t('arena.goal')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <div className="h-full bg-[#ffcf02]" style={{ width: `${progress * 100}%` }} />
            {[1, 2].map(n => <span key={n} className="absolute top-0 h-full w-0.5 bg-white/45" style={{ left: `${(n / 3) * 100}%` }} />)}
          </div>
        </div>
      </section>

      <div className="shrink-0 pb-3 pt-2">
        <ProgramTiles />
        {/* Same badges as on Usapang Pera; tap one for its lessons. All are free. */}
        <div className="px-3 pt-2 [text-shadow:0_1px_2px_rgb(0_0_0/.6)]" aria-label={t('hakbang.badges_title')}>
          <Badges onPick={setSheet} />
        </div>
      </div>

      {sheet === 'sedpi' && (
        <Sheet title={t('hakbang.sedpi_video')} onClose={() => setSheet(null)}>
          <iframe className="aspect-video w-full" src={embed('TP02AggWXGo')} title={t('hakbang.sedpi_video')} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          <p className="px-5 pt-4 text-[15px] leading-relaxed">{t('hakbang.hero_overview')}</p>
          <div className="px-4 pt-4">
            <Link to="/sumali" className={`${block} min-h-12 bg-[#f8961d] text-[#14294a]`}>{t('hakbang.hero_join')}</Link>
          </div>
        </Sheet>
      )}
      {sheet && sheet !== 'sedpi' && (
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
                <Link to={`/aralin/${l.id}`} className="flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-card px-3 py-2 text-[14px] font-semibold leading-snug">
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
