import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { Award, Check, ChevronRight, ClipboardCheck, Play, X } from 'lucide-react'
import { Button, LinkButton, Screen, SEXY, SexyBadge, TabBar, TopBar } from '../components/ui'
import { doneCount, lessonById, lessons, nextLesson, thumb, units, type Question } from '../data/syllabus'
import { useDemo, useT } from '../state'

/** A YouTube thumbnail that turns into the player when tapped, so nothing loads from YouTube's player until asked. */
export function Video({ id, title }: { id: string; title: string }) {
  const [play, setPlay] = useState(false)
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
      {play ? (
        <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&cc_load_policy=1&playsinline=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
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

/* ---------- Course map (Lessons tab) ---------- */

export function Course() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const done = doneCount(state.lessonsDone)
  const next = nextLesson(state.lessonsDone)
  return (
    <Screen>
      <TopBar />
      <section className="px-5 pt-5">
        <h1 className="text-[28px] font-extrabold leading-tight">{t('course.title')}</h1>
        <p className="mt-1 text-[14px] leading-snug text-muted">{t('course.sub')}</p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done}>
          <div className="h-full rounded-full bg-teal" style={{ width: `${(done / lessons.length) * 100}%` }} />
        </div>
        <p className="mt-1.5 text-[12.5px] font-semibold text-teal">{done}/{lessons.length} {t('course.progress')}</p>
        <LinkButton to={`/aralin/${next.id}`} full>{t('course.continue')}</LinkButton>
      </section>

      <div className="grid gap-4 px-4 pb-8 pt-5">
        {units.map(u => {
          const passed = state.unitsPassed.includes(u.id)
          return (
            <section key={u.id} className="overflow-hidden rounded-3xl border border-line bg-card">
              <header className={`flex items-center gap-3 p-4 text-white ${SEXY[u.letter].color}`}>
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/20 font-display text-[22px] font-extrabold">{u.letter}</span>
                <div>
                  <p className="text-[11.5px] font-bold uppercase tracking-wide text-white/80">{t('course.unit')} {u.id} · {SEXY[u.letter].word}</p>
                  <h2 className="text-[18px] font-bold leading-snug">{tx(u.title)}</h2>
                </div>
              </header>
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
            </section>
          )
        })}
      </div>
      <TabBar />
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
    <div>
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

      <section className="px-4 pt-4">
        <div className="flex items-center gap-2">
          <SexyBadge letter={lesson.unit.letter} size="sm" />
          <p className={`text-[12px] font-bold uppercase tracking-wide ${SEXY[lesson.unit.letter].text}`}>{t('course.unit')} {lesson.unit.id} · {lesson.id.replace('-', '.')}</p>
        </div>
        <h1 className="mt-2 text-[24px] font-extrabold leading-tight">{tx(lesson.title)}</h1>
        <div className="mt-3"><Video id={lesson.video} title={`${t('course.watch')}: ${tx(lesson.title)}`} /></div>
      </section>

      <section className="px-5 pt-6">
        <h2 className="text-[19px] font-bold">{t('course.learn')}</h2>
        <ol className="mt-3 grid gap-3">
          {lesson.points.map((p, i) => (
            <li key={p} className="flex gap-3 text-[15px] leading-relaxed">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-teal-tint text-[13px] font-bold text-teal">{i + 1}</span>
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

      <section className="px-4 pb-8 pt-6">
        <h2 className="mb-3 px-1 text-[19px] font-bold">{t('course.practice')}</h2>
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
