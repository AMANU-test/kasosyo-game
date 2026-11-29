import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Award, Droplets, Sprout, Check, ChevronDown, ChevronRight, ClipboardCheck, Play, X } from 'lucide-react'
import { Button, Heading, LinkButton, Screen, SEXY, SexyBadge, TopBar } from '../components/ui'
import { doneCount, lessonById, lessons, nextLesson, thumb, units, type Question } from '../data/syllabus'
import { treeStage, useDemo, useT } from '../state'
import { WisdomTree } from '../components/Art'
import { Badges } from './Hakbang'

/** A YouTube thumbnail that turns into the player when tapped, so nothing loads from YouTube's player until asked. */
export const embed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&cc_load_policy=1&playsinline=1`

export function Video({ id, title }: { id: string; title: string }) {
  const [play, setPlay] = useState(false)
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
      {play ? (
        <iframe className="size-full" src={embed(id)} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      ) : (
        <button onClick={() => setPlay(true)} aria-label={title} className="block size-full">
          <img src={thumb(id)} alt="" loading="lazy" className="size-full object-cover" />
          <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-coral-strong shadow-lg">
            <Play size={24} fill="currentColor" />
          </span>
        </button>
      )}
    </div>
  )
}

/** Tree of Wisdom: grows with lessons, joining and a first JVS. Watering opens the next lesson. */
function TreeCard() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const nav = useNavigate()
  const today = nextLesson(state.lessonsDone)
  const stage = treeStage(state)
  const [watering, setWatering] = useState(false)
  const water = () => { setWatering(true); window.setTimeout(() => nav(`/aralin/${today.id}`), 550) }
  return (
    <>
      {/* Tree of Wisdom: grows with lessons, joining, and a first JVS */}
      <section className="mx-4 mt-5 rounded-3xl border border-[#E6DFC8] bg-gradient-to-b from-[#FFFDF7] to-[#F7F3E6] p-4">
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
    </>
  )
}

/* ---------- Course map (Lessons tab) ---------- */

export function Course() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const done = doneCount(state.lessonsDone)
  const next = nextLesson(state.lessonsDone)
  return (
    <Screen>
      <TopBar />
      <section className="bg-[#274b7f] px-5 pb-5 pt-5 text-white">
        <h1 className="text-[28px] font-extrabold leading-tight">{t('course.title')}</h1>
        <p className="mt-1 text-[14px] leading-snug text-white/80">{t('course.sub')}</p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done}>
          <div className="h-full rounded-full bg-mangga" style={{ width: `${(done / lessons.length) * 100}%` }} />
        </div>
        <p className="mb-3 mt-1.5 text-[12.5px] font-semibold text-mangga">{done}/{lessons.length} {t('course.progress')}</p>
        <LinkButton to={`/aralin/${next.id}`} full>{t('course.continue')}</LinkButton>
      </section>

      <TreeCard />

      <section className="px-4 pt-6">
        <Heading tone="usapang">{t('hakbang.badges_title')}</Heading>
        <div className="mt-3 rounded-3xl border border-line bg-card px-4 pb-4 pt-1">
          <Badges />
        </div>
      </section>

      {/* What SEXY means, right before the four units that follow it */}
      <section className="px-4 pt-6">
        <Heading tone="usapang">{t('course.sexy_title')}</Heading>
        <div className="mt-3 rounded-3xl border border-line bg-card p-4">
          <p className="text-[14.5px] leading-relaxed">{t('course.sexy_intro')}</p>
          <ol className="mt-3 grid gap-2.5">
            {(['S', 'E', 'X', 'Y'] as const).map(l => (
              <li key={l} className="flex items-center gap-3">
                <SexyBadge letter={l} size="lg" />
                <span>
                  <span className={`block text-[15px] font-extrabold ${SEXY[l].text}`}>{SEXY[l].word} · {t(SEXY[l].fil, SEXY[l].plain)}</span>
                  <span className="block text-[13.5px] leading-snug text-muted">{t(`course.sexy_${l.toLowerCase() as 's' | 'e' | 'x' | 'y'}`)}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded-2xl bg-mangga-soft px-3 py-2 text-[13.5px] font-semibold leading-snug">{t('course.sexy_order')}</p>
        </div>
      </section>

      <div className="grid gap-4 px-4 pb-8 pt-5">
        {units.map(u => {
          const passed = state.unitsPassed.includes(u.id)
          return (
            <details key={u.id} className="group overflow-hidden rounded-3xl border border-line bg-card">
              <summary className={`flex cursor-pointer list-none items-center gap-3 p-4 text-white [&::-webkit-details-marker]:hidden ${SEXY[u.letter].color}`}>
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/20 font-display text-[22px] font-extrabold">{u.letter}</span>
                <span className="flex-1">
                  <span className="block text-[11.5px] font-bold uppercase tracking-wide text-white/80">{t('course.unit')} {u.id} · {SEXY[u.letter].word}</span>
                  <span className="block font-display text-[18px] font-bold leading-snug">{tx(u.title)}</span>
                  <span className="block text-[12px] text-white/80">{u.lessons.filter(l => state.lessonsDone.includes(l.id)).length}/{u.lessons.length} {t('course.progress')}</span>
                </span>
                <ChevronDown size={22} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ul className="divide-y divide-line">
                {u.lessons.map(l => {
                  const got = state.lessonsDone.includes(l.id)
                  return (
                    <li key={l.id}>
                      <Link to={`/aralin/${l.id}`} className="flex min-h-16 items-center gap-3 px-4 py-2.5">
                        <img src={thumb(l.video)} alt="" loading="lazy" className="h-11 w-16 shrink-0 rounded-lg object-cover" />
                        <span className="min-w-0 flex-1 text-[14px] font-semibold leading-snug">{tx(l.title)}</span>
                        {got
                          ? <span className="grid size-6 shrink-0 place-items-center rounded-full bg-teal text-white"><Check size={14} strokeWidth={3} /></span>
                          : <ChevronRight size={18} className="shrink-0 text-muted" />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <Link to={`/aralin/quiz/${u.id}`} className="flex items-center gap-3 border-t border-line bg-mangga-soft px-4 py-3">
                <ClipboardCheck size={20} className="shrink-0 text-sexy-x" />
                <span className="flex-1">
                  <span className="block text-[14px] font-bold">{t('course.unit_quiz')} · {tx(u.badge)}</span>
                  <span className="block text-[12px] text-muted">{t('course.unit_quiz_sub')}</span>
                </span>
                {passed ? <Award size={22} className="text-teal" /> : <ChevronRight size={18} className="text-muted" />}
              </Link>
            </details>
          )
        })}
      </div>
    </Screen>
  )
}

/* ---------- One question at a time, with instant feedback ---------- */

function Practice({ questions, onFinish }: { questions: Question[]; onFinish: (score: number) => void }) {
  const { t } = useT()
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const q = questions[i]
  const last = i === questions.length - 1
  const pick = (n: number) => { setPicked(n); if (n === q.correct) setScore(s => s + 1) }
  return (
    <div className="rounded-3xl border-2 border-mangga bg-white p-4 shadow-sm">
      <p className="text-[12px] font-bold uppercase tracking-wide text-muted">{t('course.question')} {i + 1}/{questions.length}</p>
      <p className="mt-1 text-[16px] font-semibold leading-snug">{q.q}</p>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, n) => {
          const tone = picked === null ? 'border-line bg-card' : n === q.correct ? 'border-teal bg-teal-soft' : n === picked ? 'border-sexy-y bg-coral-soft' : 'border-line bg-card opacity-60'
          return (
            <button key={o} disabled={picked !== null} onClick={() => pick(n)} className={`flex min-h-12 items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-left text-[14.5px] ${tone}`}>
              {o}
              {picked !== null && n === q.correct && <Check size={18} className="shrink-0 text-teal" />}
              {picked === n && n !== q.correct && <X size={18} className="shrink-0 text-sexy-y" />}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <div className="rise mt-3" role="status">
          <p className="text-[14px] leading-snug"><b>{t(picked === q.correct ? 'course.right' : 'course.wrong')}</b> {q.why}</p>
          <Button full className="mt-3" onClick={() => { if (last) onFinish(score); else { setI(i + 1); setPicked(null) } }}>
            {t(last ? 'course.see_score' : 'course.next_q')}
          </Button>
        </div>
      )}
    </div>
  )
}

/** Practice plus its result card. Passing needs three quarters right. */
function Graded({ questions, need, onPass, badge, children }: { questions: Question[]; need: number; onPass: () => void; badge: string; children: React.ReactNode }) {
  const { t } = useT()
  const [score, setScore] = useState<number | null>(null)
  const [round, setRound] = useState(0)
  if (score === null) return <Practice key={round} questions={questions} onFinish={s => { setScore(s); if (s >= need) onPass() }} />
  const pass = score >= need
  return (
    <div className="rise rounded-3xl border border-line bg-card p-5 text-center" role="status">
      <span className={`stone mx-auto grid size-16 place-items-center text-white ${pass ? 'bg-teal' : 'bg-muted'}`}><Award size={30} /></span>
      <p className="mt-2 font-display text-[26px] font-extrabold">{score}/{questions.length}</p>
      <p className="text-[15px] font-semibold">{pass ? badge : t('course.almost')}</p>
      <div className="mt-4 grid gap-2">
        {pass ? children : <Button full onClick={() => { setScore(null); setRound(r => r + 1) }}>{t('course.try_again')}</Button>}
      </div>
    </div>
  )
}

/* ---------- A lesson: watch, key points, article, practice ---------- */

export function LessonPage() {
  const { id } = useParams()
  // keyed so practice state resets when moving to the next lesson
  return <LessonBody key={id} id={id} />
}

function LessonBody({ id }: { id?: string }) {
  const lesson = lessonById(id)
  const { set } = useDemo()
  const { t, tx } = useT()
  const [params] = useSearchParams()
  if (!lesson) return <Navigate to="/aralin" replace />
  const after = lessons[lessons.indexOf(lesson) + 1]
  const unitEnds = after?.unit.id !== lesson.unit.id
  const pass = () => set(s => ({ lessonsDone: s.lessonsDone.includes(lesson.id) ? s.lessonsDone : [...s.lessonsDone, lesson.id] }))

  return (
    <Screen>
      <TopBar back="/aralin" title={tx(lesson.unit.title)} />
      {params.get('from') === 'reel' && <p className="mx-4 mt-3 rounded-2xl bg-mangga-soft px-4 py-2.5 text-[13.5px] font-semibold">{t('lesson.from_reel')}</p>}

      <section className={`mx-3 mt-4 rounded-3xl p-3 text-white ${SEXY[lesson.unit.letter].color}`}>
        <div className="flex items-center gap-2 px-1">
          <p className="text-[12px] font-bold uppercase tracking-wide text-white/85">{t('course.unit')} {lesson.unit.id} · {lesson.id.replace('-', '.')}</p>
        </div>
        <h1 className="mt-1 px-1 text-[24px] font-extrabold leading-tight">{tx(lesson.title)}</h1>
        <div className="mt-3"><Video id={lesson.video} title={`${t('course.watch')}: ${tx(lesson.title)}`} /></div>
      </section>

      <section className="px-5 pt-6">
        <div className={`flex min-h-14 items-center rounded-2xl px-4 py-2.5 text-white shadow-sm ${SEXY[lesson.unit.letter].color}`}><h2 className="font-display text-[22px] font-extrabold leading-tight">{t('course.learn')}</h2></div>
        <ol className="mt-3 grid gap-3">
          {lesson.points.map((p, i) => (
            <li key={p} className="flex gap-3 text-[15px] leading-relaxed">
              <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white ${SEXY[lesson.unit.letter].color}`}>{i + 1}</span>
              <span>{p}</span>
            </li>
          ))}
        </ol>
        {lesson.source && (
          <a href={lesson.source} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1 text-[14px] font-semibold text-teal underline underline-offset-4">
            {t('course.read_more')} <ChevronRight size={16} />
          </a>
        )}
      </section>

      <section className="mt-8 border-t-4 border-mangga bg-mangga-soft px-4 pb-8 pt-5">
        <div className="mb-3 flex items-center gap-3">
          <span className="stone grid size-12 shrink-0 place-items-center bg-mangga text-ink"><ClipboardCheck size={24} /></span>
          <div>
            <h2 className="text-[22px] font-extrabold leading-tight">{t('course.practice')}</h2>
            <p className="text-[13px] text-muted">{t('course.practice_sub')}</p>
          </div>
        </div>
        <Graded questions={lesson.practice} need={Math.ceil(lesson.practice.length * 0.75)} onPass={pass} badge={t('course.mastered')}>
          {unitEnds
            ? <LinkButton to={`/aralin/quiz/${lesson.unit.id}`} full>{t('course.unit_quiz')}</LinkButton>
            : <LinkButton to={`/aralin/${after.id}`} full>{t('course.next_lesson')}: {tx(after.title)}</LinkButton>}
          <LinkButton to="/aralin" variant="ghost" full>{t('course.all_lessons')}</LinkButton>
        </Graded>
        <p className="mt-3 text-center text-[12.5px] text-muted">{t('course.free_note')}</p>
      </section>
    </Screen>
  )
}

/* ---------- Unit quiz → badge ---------- */

export function UnitQuiz() {
  const { id } = useParams()
  const { set } = useDemo()
  const { t, tx } = useT()
  const unit = units.find(u => u.id === id)
  if (!unit) return <Navigate to="/aralin" replace />
  const pass = () => set(s => ({ unitsPassed: s.unitsPassed.includes(unit.id) ? s.unitsPassed : [...s.unitsPassed, unit.id] }))
  return (
    <Screen>
      <TopBar back="/aralin" title={`${t('course.unit_quiz')} ${unit.id}`} />
      <section className="px-4 pb-8 pt-5">
        <h1 className="text-[24px] font-extrabold leading-tight">{tx(unit.title)}</h1>
        <p className="mb-4 mt-1 text-[13.5px] text-muted">{t('course.unit_quiz_sub')}</p>
        <Graded key={unit.id} questions={unit.quiz} need={4} onPass={pass} badge={`${t('course.badge_earned')}: ${tx(unit.badge)}`}>
          <LinkButton to="/aralin" full>{t('course.all_lessons')}</LinkButton>
          <LinkButton to="/sumali" variant="ghost" full>{t('course.join_ready')}</LinkButton>
        </Graded>
      </section>
    </Screen>
  )
}
