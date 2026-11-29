import { useEffect, useState } from 'react'
import { ArrowRight, Award, ChevronLeft, ChevronRight, Droplets, Flame, Play, Sprout, Target } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { WisdomTree } from '../components/Art'
import { Card, Photo, SEXY, Screen, SexyBadge, TabBar, TopBar } from '../components/ui'
import type { PhotoSlot } from '../data/photos'
import { doneCount, lessons, nextLesson as upNext, thumb, units } from '../data/syllabus'
import { ProgramTiles } from './About'
import { peso, treeStage, useDemo, useT } from '../state'

const slides: { n: 1 | 2 | 3; photo: PhotoSlot; tint: string; chip: string }[] = [
  { n: 1, photo: 'vince-ofw', tint: 'from-teal-deep/95 via-teal-deep/70', chip: 'bg-mangga text-ink' },
  { n: 2, photo: 'sedpi-community', tint: 'from-[#173f45]/95 via-[#173f45]/70', chip: 'bg-teal-tint text-teal-deep' },
  { n: 3, photo: 'kanegosyo-staff', tint: 'from-[#6b3210]/95 via-[#6b3210]/70', chip: 'bg-mangga text-ink' },
]

/** Usapang Pera reels → full lessons. Moves on its own every 5 s; pauses while touched or focused, and for reduced motion. */
function ReelCarousel({ nextLesson }: { nextLesson: string }) {
  const { t } = useT()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => setI(x => (x + 1) % slides.length), 5000)
    return () => window.clearInterval(id)
  }, [paused])
  const to = [`/aralin/${nextLesson}`, '/about/kasosyo', '/about/kanegosyo']
  const k = (n: 1 | 2 | 3, f: 'badge' | 'title' | 'desc' | 'cta') => `hakbang.slide${n}_${f}` as const

  return (
    <section
      className="relative mx-4 mt-5 grid overflow-hidden rounded-3xl text-white"
      aria-roledescription="carousel"
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
    >
      {slides.map((s, idx) => (
        <div key={s.n} aria-hidden={idx !== i} className={`relative [grid-area:1/1] transition-opacity duration-700 ${idx === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
          <div className="absolute inset-0"><Photo slot={s.photo} quiet className="size-full" /></div>
          <span className={`absolute inset-0 bg-gradient-to-t ${s.tint} to-black/10`} />
          <Link to={to[idx]} tabIndex={idx === i ? 0 : -1} className="relative flex min-h-[290px] flex-col justify-end p-4 pt-16">
            <span className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${s.chip}`}>{s.n} · {t(k(s.n, 'badge'))}</span>
            <h2 className="mt-2 font-display text-[21px] font-extrabold leading-snug">{t(k(s.n, 'title'))}</h2>
            <p className="mt-1 text-[13.5px] leading-snug text-white/90">{t(k(s.n, 'desc'))}</p>
            <span className="mt-3 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-white px-4 text-[14px] font-bold text-ink">
              <Play size={15} className="fill-coral-strong text-coral-strong" /> {t(k(s.n, 'cta'))}
            </span>
          </Link>
        </div>
      ))}
      <div className="absolute right-3 top-3 flex gap-1">
        <button onClick={() => setI((i + 2) % 3)} aria-label={t('hakbang.prev_slide')} className="grid size-11 place-items-center rounded-full bg-black/25 backdrop-blur"><ChevronLeft size={18} /></button>
        <button onClick={() => setI((i + 1) % 3)} aria-label={t('hakbang.next_slide')} className="grid size-11 place-items-center rounded-full bg-black/25 backdrop-blur"><ChevronRight size={18} /></button>
      </div>
      <div className="absolute bottom-5 right-4 flex gap-1.5" aria-hidden>
        {slides.map((s, idx) => <span key={s.n} className={`h-1.5 rounded-full transition-all ${idx === i ? 'w-5 bg-mangga' : 'w-1.5 bg-white/55'}`} />)}
      </div>
    </section>
  )
}

/** One badge per unit, earned by passing its quiz. */
export function Badges() {
  const { state } = useDemo()
  const { tx } = useT()
  return (
    <ul className="mt-3 grid grid-cols-4 gap-2">
      {units.map(u => (
        <li key={u.id} className={`flex flex-col items-center gap-1 text-center ${state.unitsPassed.includes(u.id) ? '' : 'opacity-35 grayscale'}`}>
          <SexyBadge letter={u.letter} size="lg" />
          <span className="text-[11px] font-semibold leading-tight">{tx(u.badge)}</span>
        </li>
      ))}
    </ul>
  )
}

export default function Hakbang() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const nav = useNavigate()
  const today = upNext(state.lessonsDone)
  const done = doneCount(state.lessonsDone)
  const paydays = 6
  const stage = treeStage(state)
  const member = stage >= 3
  const [watering, setWatering] = useState(false)
  const water = () => { setWatering(true); window.setTimeout(() => nav(`/aralin/${today.id}`), 550) }

  return (
    <Screen>
      <TopBar
        right={
          <Link to="/app/ako" className="mr-1 grid size-11 place-items-center" aria-label={t('ui.settings')}>
            <span className="grid size-8 place-items-center rounded-full bg-mangga font-display text-[14px] font-bold">B</span>
          </Link>
        }
      />

      <section className="px-5 pt-5">
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-muted">Usapang Pera · Unang Hakbang</p>
        <h1 className="mt-1 text-[28px] font-extrabold leading-tight">{t('hakbang.hi_bea_just_one_step_today')}</h1>
      </section>

      <ReelCarousel nextLesson={today.id} />

      {/* Lessons first: the whole point of the site */}
      <section className="pt-7">
        <div className="flex items-baseline justify-between px-5">
          <h2 className="text-[21px] font-bold">{t('hakbang.lessons_title')}</h2>
          <Link to="/aralin" className="flex min-h-11 shrink-0 items-center text-[13px] font-semibold text-teal">{done}/{lessons.length} <ChevronRight size={16} /></Link>
        </div>
        <p className="px-5 text-[13.5px] leading-snug text-muted">{t('hakbang.lessons_sub')}</p>
        <ul className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
          {units.map(u => {
            const l = u.lessons.find(x => !state.lessonsDone.includes(x.id)) ?? u.lessons[0]
            const got = u.lessons.filter(x => state.lessonsDone.includes(x.id)).length
            return (
              <li key={u.id} className="w-[78%] shrink-0 snap-center">
                <Link to={`/aralin/${l.id}`} className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card">
                  <div className="relative aspect-video">
                    <img src={thumb(l.video)} alt="" loading="lazy" className="size-full object-cover" />
                    <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11.5px] font-bold text-white ${SEXY[u.letter].color}`}>{u.letter} · {SEXY[u.letter].word}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[12px] font-semibold text-muted">{tx(u.title)} · {got}/{u.lessons.length}</p>
                    <p className="mt-0.5 text-[17px] font-bold leading-snug">{tx(l.title)}</p>
                    <p className="mt-auto flex items-center gap-1.5 pt-3 text-[12.5px] font-semibold"><Award size={15} className="text-sexy-x" /> {t('hakbang.badge')}: {tx(u.badge)}</p>
                    <span className="mt-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-coral-strong text-[14px] font-bold text-white">
                      {t(got === u.lessons.length ? 'hakbang.review' : 'hakbang.start')} <ArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <ProgramTiles />

      {/* Badges earned */}
      <section className="px-4 pt-5">
        <Card>
          <p className="text-[15px] font-semibold">{t('hakbang.badges_title')}</p>
          <Badges />
        </Card>
      </section>

      {/* Tree of Wisdom: grows with lessons, joining, and a first JVS */}
      <section className="mx-4 mt-4 rounded-3xl border border-[#E6DFC8] bg-gradient-to-b from-[#FFFDF7] to-[#F7F3E6] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-tint px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-teal-deep">
            <Sprout size={14} /> {t(`hakbang.stage_${stage}`)}
          </span>
          <button onClick={water} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-teal px-3.5 text-[13px] font-bold text-white active:scale-95">
            <Droplets size={15} className="text-mangga" /> {t('hakbang.water_learn')}
          </button>
        </div>
        <button onClick={water} className="block w-full py-1" aria-label={t('hakbang.water_learn')}>
          <WisdomTree stage={stage} watering={watering} label={`${t('hakbang.tree_title')}: ${t(`hakbang.stage_${stage}`)}`} />
        </button>
        <div className="rounded-2xl border border-line bg-white/95 p-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-sexy-x">{t('hakbang.grow_through_learning')}</p>
          <p className="mt-0.5 text-[14px] font-semibold leading-snug">{t('hakbang.finish_to_grow').replace('{lesson}', tx(today.title))}</p>
          <p className="mt-1 text-[12.5px] leading-snug text-muted">{t('hakbang.tree_grows_with_you')}</p>
        </div>
      </section>

      {/* Goal + habit streak */}
      <section className="px-4 pt-4">
        <Card className="bg-mangga-soft border-mangga/40">
          <div className="flex items-center gap-3">
            <span className="stone grid size-11 place-items-center bg-mangga text-ink"><Target size={20} /></span>
            <div>
              <p className="text-[12.5px] font-semibold text-muted">{t('hakbang.your_goal')}</p>
              <p className="font-display text-[19px] font-bold">{state.goal.label} · {peso(state.goal.amount)}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Flame size={18} className="text-sexy-x" aria-hidden />
            <p className="text-[14px] font-semibold">{t(`${state.streakWeeks} sweldo nang sunod-sunod kang nag-ipon`, `You saved ${state.streakWeeks} paydays in a row`)}</p>
          </div>
          <div className="mt-2 flex gap-1.5" aria-hidden>
            {Array.from({ length: paydays }, (_, i) => (
              <span key={i} className={`h-2.5 flex-1 rounded-full ${i < state.streakWeeks ? 'bg-teal' : 'bg-white'}`} />
            ))}
          </div>
          <p className="mt-3 text-[12.5px] leading-snug text-muted">{t('hakbang.we_only_count_the_habit_not')}</p>
        </Card>
      </section>

      {/* No pressure: learning stays free; joining is there when ready */}
      <section className="px-4 pb-8 pt-4">
        <div className="rounded-3xl bg-teal-soft p-5">
          <p className="font-display text-[19px] font-bold">{t('hakbang.free_title')}</p>
          <p className="mt-1 text-[14px] leading-snug text-muted">{t(member ? 'hakbang.plan_first_jvs_desc' : 'hakbang.free_desc')}</p>
          <Link to={member ? '/invest' : '/sumali'} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[14.5px] font-bold text-teal underline underline-offset-4">
            {t(member ? 'hakbang.plan_first_jvs' : 'hakbang.join_when_ready')} <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <TabBar />
    </Screen>
  )
}

