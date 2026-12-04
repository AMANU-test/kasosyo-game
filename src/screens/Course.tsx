import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { Award, Check, ChevronDown, ChevronRight, ClipboardCheck, Play, X } from 'lucide-react'
import { Button, Heading, LinkButton, ProgramHeader, Screen, SEXY, SexyBadge, GameScreen, TopBar } from '../components/ui'
import { doneCount, lessonById, lessons, nextLesson, pointsIn, practiceIn, quizIn, thumb, units, type Question } from '../data/syllabus'
import { useDemo, useT } from '../state'
import { Badges, Tour, useGuide } from './Hakbang'
import { DAYS, dayOf, topicOf } from '../data/lms'
import { DaySheet, useDayDone } from './Challenge'
import { CaseScene } from './CaseScene'
import { BeaScenario, Completion, RedFlags, SHOWCASE } from './Interactive'
import { Footprints, MessageCircle } from 'lucide-react'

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

/* ---------- Course map (Lessons tab) ---------- */

export function Course() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const done = doneCount(state.lessonsDone)
  const next = nextLesson(state.lessonsDone)
  return (
    <Screen>
      <TopBar />
      <ProgramHeader colour="bg-[#274b7f]" title={t('course.title')} sub={t('course.sub')} value={done / lessons.length}
        label={`${done}/${lessons.length} ${t('course.progress')}`} to={`/aralin/${next.id}`} action={t('course.continue')} />


      <section className="px-4 pt-6">
        <Heading tone="usapang">{t('hakbang.badges_title')}</Heading>
        <div className="mt-3 pixel bg-card px-4 pb-4 pt-1">
          <Badges />
        </div>
      </section>

      {/* What SEXY means, right before the four units that follow it */}
      {/* collapsed by default: tap the heading to open it, like the units below */}
      <details className="group px-4 pt-6">
        <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <Heading tone="usapang" right={<ChevronDown size={24} className="shrink-0 transition-transform group-open:rotate-180" />}>{t('course.sexy_title')}</Heading>
        </summary>
        <div className="mt-3 pixel bg-card p-4">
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
      </details>

      <div className="grid gap-4 px-4 pb-8 pt-5">
        {units.map(u => {
          const passed = state.unitsPassed.includes(u.id)
          return (
            <details key={u.id} className="group overflow-hidden pixel bg-card">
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
    <div className="rise pixel bg-card p-5 text-center" role="status">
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
  const { t, tx, lang } = useT()
  const [step, setStep] = useState(0)
  // Check step: the case-study scene first, then a cleared card, or the quiz (skipped story or extra practice)
  const [check, setCheck] = useState<'scene' | 'done' | 'quiz'>('scene')
  if (!lesson) return <Navigate to="/learn" replace />
  const course = topicOf(lesson.id)!
  const at = course.lessons.indexOf(lesson.id)
  const nextId = course.lessons[at + 1]
  const day = dayOf(lesson.id)
  const pass = () => set(s => ({ lessonsDone: s.lessonsDone.includes(lesson.id) ? s.lessonsDone : [...s.lessonsDone, lesson.id] }))
  // the story comes right after the video, so it is the first thing a viewer plays
  const labels = ['lms.s_watch', 'vn.step', 'lms.s_learn', 'lms.s_do'] as const
  const go = (n: number) => { setStep(n); window.scrollTo(0, 0) }

  return (
    <GameScreen back={`/paksa/${course.id}`} title={t(course.title)} close="/learn">
      <LessonGuide />
      {/* four short steps, one at a time */}
      <div data-tour="steps" className="px-4 pt-3">
        <div className="flex gap-1">{labels.map((k, i) => <span key={k} className={`h-2 flex-1 rounded ${i <= step ? course.colour : 'bg-line'}`} />)}</div>
        <div className="mt-1 flex justify-between text-[11.5px] font-bold text-muted">{labels.map((k, i) => <span key={k} className={i === step ? 'text-ink' : ''}>{t(k)}</span>)}</div>
      </div>

      <section className={`mx-3 mt-3 rounded-3xl p-3 text-white ${course.colour}`}>
        <p className="px-1 text-[12px] font-bold uppercase tracking-wide text-white/85">{t('lms.lesson_n')} {at + 1} {t('lms.of')} {course.lessons.length}{day ? ` · ${t('lms.uh_tag')} ${DAYS.indexOf(day) + 1}` : ''}</p>
        <h1 className="mt-1 px-1 text-[22px] font-extrabold leading-tight">{tx(lesson.title)}</h1>
        {step === 0 && <div data-tour="video" className="mt-3"><Video id={lesson.video} title={`${t('course.watch')}: ${tx(lesson.title)}`} /></div>}
      </section>

      {step === 0 && (
        <>
          <div className="px-4 pb-8 pt-4"><Button full onClick={() => go(1)}>{t('lms.watched')}</Button></div>
        </>
      )}

      {step === 2 && (
        <>
          <section className="px-4 pt-4">
            <div data-tour="cards"><PointCards key={lang} points={pointsIn(lesson, lang)} colour={course.colour} /></div>
            {lesson.source && (
              <a href={lesson.source} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1 text-[14px] font-semibold text-teal underline underline-offset-4">
                {t('course.read_more')} <ChevronRight size={16} />
              </a>
            )}
          </section>
          {SHOWCASE.has(lesson.id) && <><BeaScenario /><RedFlags /></>}
          <div className="px-4 pb-8 pt-5"><Button full onClick={() => go(3)}>{t('vn.to_do')}</Button></div>
        </>
      )}

      {step === 1 && (
        <section data-tour="practice" className="px-4 pb-8 pt-4">
          {/* the case-study scene is the check; the old practice questions stay as an optional extra */}
          {check === 'scene' && <CaseScene lessonId={lesson.id} onDone={() => { pass(); setCheck('done') }} onSkip={() => setCheck('quiz')} />}
          {check === 'done' && (
            <div className="rise pixel bg-card p-5 text-center" role="status">
              <span className="stone mx-auto grid size-16 place-items-center bg-teal text-white"><Award size={30} /></span>
              <p className="mt-2 text-[17px] font-extrabold">{t('vn.cleared')}</p>
              <div className="mt-4 grid gap-2">
                <Button full onClick={() => go(2)}>{t('vn.to_points')}</Button>
                <Button full variant="ghost" onClick={() => setCheck('quiz')}>{t('vn.extra')}</Button>
              </div>
            </div>
          )}
          {check === 'quiz' && (
            <Graded key={lang} questions={practiceIn(lesson, lang)} need={Math.ceil(lesson.practice.length * 0.75)} onPass={pass} badge={t('course.mastered')}>
              <Button full onClick={() => go(2)}>{t('vn.to_points')}</Button>
            </Graded>
          )}
        </section>
      )}

      {step === 3 && (
        <>
          <ApplyStep lessonId={lesson.id} />
          <section className="px-4 pb-8">
            <Completion lessonId={lesson.id} />
            <div className="grid gap-2">
              {nextId
                ? <LinkButton to={`/aralin/${nextId}`} full>{t('lms.next_in_course')}: {tx(lessonById(nextId)!.title)}</LinkButton>
                : <p className="text-center text-[15px] font-extrabold">{t('lms.course_done')}</p>}
              <LinkButton to={`/paksa/${course.id}`} variant="ghost" full>{t('lms.back_course')}</LinkButton>
            </div>
          </section>
        </>
      )}
    </GameScreen>
  )
}

/* ---------- Interactive lesson parts ---------- */

function LessonGuide() {
  const { t } = useT()
  const guide = useGuide('lesson')
  if (!guide.open) return null
  return <Tour onDone={guide.done} steps={[{ at: 'steps', text: t('guide.lesson1') }, { at: 'video', text: t('guide.lesson2') }]} />
}

/** Key points one card at a time, so a video becomes a short guided lesson, not a transcript. */
function PointCards({ points, colour }: { points: string[]; colour: string }) {
  const { t } = useT()
  const [i, setI] = useState(0)
  const end = i >= points.length
  return (
    <div className="mt-3">
      <div className="flex gap-1">{points.map((_, n) => <span key={n} className={`h-1.5 flex-1 rounded ${n <= i ? colour : 'bg-line'}`} />)}</div>
      <div className="pixel mt-3 grid min-h-[150px] place-items-center bg-white p-5" aria-live="polite">
        {end
          ? <p className="text-center text-[16px] font-extrabold">{t('lms.cards_done')}</p>
          : <p className="text-[17px] font-semibold leading-relaxed"><span className={`mr-2 inline-grid size-7 place-items-center rounded-full align-middle text-[13px] font-bold text-white ${colour}`}>{i + 1}</span>{points[i]}</p>}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button disabled={i === 0} onClick={() => setI(i - 1)} className="min-h-11 rounded-full px-4 text-[14px] font-bold text-muted disabled:opacity-40">{t('lms.prev')}</button>
        <span className="text-[12.5px] font-bold text-muted">{Math.min(i + 1, points.length)} {t('lms.card_of')} {points.length}</span>
        <button disabled={end} onClick={() => setI(i + 1)} className={`min-h-11 rounded-full px-5 text-[14px] font-extrabold text-white disabled:opacity-40 ${colour}`}>{t('lms.next')}</button>
      </div>
    </div>
  )
}

/** Ends a lesson with one small real-life step (when the lesson is a day of Unang Hakbang) and a way to ask. */
function ApplyStep({ lessonId }: { lessonId: string }) {
  const { state, toast } = useDemo()
  const { t } = useT()
  const { confirm, setConfirm, done } = useDayDone()
  const day = dayOf(lessonId)
  return (
    <section className="px-4 pb-8 pt-5">
      {day && (
        <div data-tour="apply" className="pixel bg-[#ffcf02] p-4 text-[#14294a]">
          <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-wide"><Footprints size={16} /> {t('lms.today')}</p>
          <p className="mt-1 text-[16px] font-bold leading-snug">{t(day.step)}</p>
          {state.saved.includes(day.id)
            ? <p className="mt-3 font-extrabold">✓ {t('hamon.step_done')}</p>
            : <div className="mt-3 grid grid-cols-[2fr_1fr] gap-2">
                <button onClick={() => done(day.id)} className="min-h-12 rounded-lg bg-[#10263f] text-[15px] font-extrabold text-white">{t('lms.did_it')}</button>
                <button onClick={() => toast(t('lx.later_toast'))} className="min-h-12 rounded-lg border-2 border-[#10263f] text-[14px] font-bold">{t('lx.later')}</button>
              </div>}
          <p className="mt-2 text-[12.5px]">{t('lx.step_note')}</p>
        </div>
      )}
      <Link to="/talks#ask" className="mt-3 flex min-h-11 items-center justify-center gap-2 text-[14px] font-bold text-teal underline underline-offset-4"><MessageCircle size={17} /> {t('lms.ask_lesson')}</Link>
      <DaySheet confirm={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}

/* ---------- Unit quiz → badge ---------- */

export function UnitQuiz() {
  const { id } = useParams()
  const { set } = useDemo()
  const { t, tx, lang } = useT()
  const unit = units.find(u => u.id === id)
  if (!unit) return <Navigate to="/aralin" replace />
  const pass = () => set(s => ({ unitsPassed: s.unitsPassed.includes(unit.id) ? s.unitsPassed : [...s.unitsPassed, unit.id] }))
  return (
    <GameScreen back="/aralin" title={`${t('course.unit_quiz')} ${unit.id}`}>
      <section className="px-4 pb-8 pt-5">
        <h1 className="text-[24px] font-extrabold leading-tight">{tx(unit.title)}</h1>
        <p className="mb-4 mt-1 text-[13.5px] text-muted">{t('course.unit_quiz_sub')}</p>
        <Graded key={unit.id + lang} questions={quizIn(unit, lang)} need={4} onPass={pass} badge={`${t('course.badge_earned')}: ${tx(unit.badge)}`}>
          <LinkButton to="/aralin" full>{t('course.all_lessons')}</LinkButton>
          <LinkButton to="/hamon" variant="ghost" full>{t('course.join_ready')}</LinkButton>
        </Graded>
      </section>
    </GameScreen>
  )
}
