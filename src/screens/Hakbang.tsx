import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, Check, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Photo, Screen, SexyBadge, THEME, TopBar } from '../components/ui'
import type { PhotoSlot } from '../data/photos'
import { units } from '../data/syllabus'
import { ProgramTiles } from './About'
import { embed } from './Course'
import { useDemo, useT } from '../state'

const heroPhotos: PhotoSlot[] = ['sedpi-community', 'vince-ofw', 'kanegosyo-staff', 'sedpi-leaders']

/**
 * SEDPI at a glance. The photos change every 5 s and can be swiped; the words and buttons stay put,
 * so the overview and sign-up are always there. Auto-change is off for reduced motion.
 * "Watch" swaps the photos for the SEDPI explainer video, in the same spot.
 */
function Hero() {
  const { t } = useT()
  const [i, setI] = useState(0)
  const [play, setPlay] = useState(false)
  const startX = useRef<number | null>(null)
  const step = (d: number) => setI(x => (x + d + heroPhotos.length) % heroPhotos.length)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // restarts after every change, so a swipe gets its full 5 s
    const id = window.setTimeout(() => setI(x => (x + 1) % heroPhotos.length), 5000)
    return () => window.clearTimeout(id)
  }, [i])
  const button = 'inline-flex min-h-12 items-center justify-center rounded-full px-4 text-[13.5px] font-bold'

  const signUp = <Link to="/sumali" className={`${button} self-center bg-white text-ink`}>{t('hakbang.hero_join')}</Link>

  return (
    <section aria-label="SEDPI">
      {/* SEDPI overview on the page itself, above the picture */}
      <div className="px-5 pb-5 pt-6">
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-muted">{t('hakbang.hero_eyebrow')}</p>
        <h1 className="mt-2 text-[32px] font-extrabold leading-[1.12]">
          {t('hakbang.hero_title')}{' '}
          <span className="bg-[linear-gradient(transparent_62%,var(--color-mangga)_62%)] text-teal">{t('hakbang.hero_accent')}</span>
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{t('hakbang.hero_overview')}</p>
      </div>

      {/* Full-width: swipeable photos, or the explainer video once asked for */}
      {play ? (
        <div className="bg-teal-deep pb-4 text-white">
          <iframe className="aspect-video w-full" src={embed('TP02AggWXGo')} title={t('hakbang.sedpi_video')} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          <div className="flex justify-center px-5 pt-4">{signUp}</div>
        </div>
      ) : (
        <div
          className="relative touch-pan-y select-none overflow-hidden bg-teal-deep text-white"
          data-hero
          onPointerDown={e => { startX.current = e.clientX }}
          onPointerUp={e => {
            const dx = startX.current === null ? 0 : e.clientX - startX.current
            if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
            startX.current = null
          }}
          onPointerCancel={() => { startX.current = null }}
        >
          {heroPhotos.map((slot, idx) => (
            <div key={slot} aria-hidden={idx !== i} className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${idx === i ? 'opacity-100' : 'opacity-0'}`}>
              <Photo slot={slot} quiet className="size-full" />
            </div>
          ))}
          <span className="absolute inset-0 bg-gradient-to-t from-[#0f2a2f] via-[#0f2a2f]/35 to-transparent" />
          <div className="relative flex min-h-[340px] flex-col justify-end px-3 pb-4">
            <div className="flex justify-center gap-2">
              <button onClick={() => setPlay(true)} className={`${button} gap-1.5 bg-[#ffcf02] text-ink shadow-lg`}>
                <Play size={16} fill="currentColor" /> {t('hakbang.sedpi_video')}
              </button>
              {signUp}
            </div>
            <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
              {heroPhotos.map((slot, idx) => <span key={slot} className={`h-1.5 rounded-full transition-all ${idx === i ? 'w-6 bg-white' : 'w-1.5 bg-white/45'}`} />)}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

/**
 * One badge per unit. Its colour sweeps round like a clock as the unit's lessons are finished
 * (starting once it is on screen); the check means the unit quiz is passed.
 */
export function Badges() {
  const { state } = useDemo()
  const { tx } = useT()
  const list = useRef<HTMLUListElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setSeen(true) }, { threshold: 1 })
    io.observe(list.current!)
    return () => io.disconnect()
  }, [])
  return (
    <ul ref={list} className="mt-3 grid grid-cols-4 gap-2">
      {units.map(u => {
        const done = u.lessons.filter(l => state.lessonsDone.includes(l.id)).length
        return (
          <li key={u.id} className="flex flex-col items-center gap-1 text-center">
            <span className="relative">
              <span className="block opacity-30 grayscale"><SexyBadge letter={u.letter} size="lg" /></span>
              <span aria-hidden className="clock absolute inset-0" style={{ '--p': `${seen ? (done / u.lessons.length) * 360 : 0}deg` } as CSSProperties}>
                <SexyBadge letter={u.letter} size="lg" />
              </span>
              {state.unitsPassed.includes(u.id) && <Check size={18} strokeWidth={3.5} className="absolute -bottom-1 -right-1 rounded-full bg-[#2e7d32] p-0.5 text-white" />}
            </span>
            <span className={`text-[11px] font-semibold leading-tight ${done ? '' : 'text-muted'}`}>{tx(u.badge)}</span>
            <span className="text-[11px] text-muted">{done}/{u.lessons.length}</span>
          </li>
        )
      })}
    </ul>
  )
}

export default function Hakbang() {
  const { t } = useT()

  return (
    <Screen>
      <TopBar
        right={
          <Link to="/app/ako" className="mr-1 grid size-11 place-items-center" aria-label={t('ui.settings')}>
            <span className="grid size-8 place-items-center rounded-full bg-mangga font-display text-[14px] font-bold">B</span>
          </Link>
        }
      />

      <Hero />

      <ProgramTiles />

      {/* Lessons: one line and one button; the list lives on the Lessons tab */}
      <section className={`mt-7 px-5 pb-8 pt-7 text-center ${THEME.usapang.solid}`}>
        <h2 className="text-[26px] font-extrabold leading-tight">{t('hakbang.lessons_title')}</h2>
        <p className="mt-2 text-[15px] text-white/90">{t('hakbang.lessons_short')}</p>
        <Link to="/aralin" className={`mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full text-[16px] font-extrabold bg-[#f8961d] text-[#14294a]`}>
          {t('course.all_lessons')} <ArrowRight size={18} />
        </Link>
      </section>
    </Screen>
  )
}

