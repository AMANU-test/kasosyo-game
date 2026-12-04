import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Award, Bell, Check, ChevronRight, Footprints, HelpCircle, MessageCircle, Play, Search } from 'lucide-react'
import { Tour, useGuide } from './Hakbang'
import { GameScreen, Screen, TopBar } from '../components/ui'
import { lessonById, lessons, nextLesson, thumb } from '../data/syllabus'
import { DAYS, TALKS, TOPICS } from '../data/lms'
import { useDemo, useT, type CopyKey } from '../state'

const photo = (f: string) => `${import.meta.env.BASE_URL}photos/${f}`

function LessonRow({ id }: { id: string }) {
  const { state } = useDemo()
  const { tx } = useT()
  const l = lessonById(id)!
  const done = state.lessonsDone.includes(id)
  return (
    <Link to={`/aralin/${id}`} className="flex min-h-16 items-center gap-3 px-3 py-2.5">
      <img src={thumb(l.video)} alt="" loading="lazy" className="h-12 w-[72px] shrink-0 rounded-lg object-cover" />
      <span className="min-w-0 flex-1 text-[14px] font-semibold leading-snug">{tx(l.title)}</span>
      {done ? <span className="grid size-6 shrink-0 place-items-center rounded-full bg-teal text-white"><Check size={14} strokeWidth={3} /></span> : <ChevronRight size={18} className="shrink-0 text-muted" />}
    </Link>
  )
}

function TalkCard({ id }: { id: string }) {
  const { state, set } = useDemo()
  const { t } = useT()
  const k = TALKS.find(x => x.id === id)!
  const going = state.rsvp.includes(id)
  return (
    <div className="pixel flex gap-3 bg-white p-3">
      <img src={photo('vince-forum.jpg')} alt="" className="size-16 shrink-0 rounded-lg object-cover object-[30%_50%]" />
      <div className="min-w-0 flex-1">
        <p className="text-[11.5px] font-bold uppercase tracking-wide text-[#c8321f]">LIVE · {t('lms.host')}</p>
        <p className="text-[14px] font-extrabold leading-snug">{t(k.title)}</p>
        <p className="text-[12px] text-muted">{t(k.when)}</p>
        <button onClick={() => set(s => ({ rsvp: going ? s.rsvp.filter(x => x !== id) : [...s.rsvp, id] }))}
          className={`mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-bold ${going ? 'bg-teal-soft text-teal' : 'bg-[#ffb31a] text-[#14294a]'}`}>
          {going ? <><Check size={14} /> {t('lms.rsvped')}</> : <><Bell size={14} /> {t('lms.rsvp')}</>}
        </button>
      </div>
    </div>
  )
}

/** Usapang Pera home: one Continue card, then one list of five courses. Every lesson lives in exactly one course. */
export function LmsHome() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const [q, setQ] = useState('')
  const [searching, setSearching] = useState(false)
  const guide = useGuide('learn')
  // the hero continues Unang Hakbang first, then the next unfinished lesson anywhere
  const day = DAYS.find(d => !state.lessonsDone.includes(d.lesson))
  const nextId = day?.lesson ?? TOPICS.flatMap(c => c.lessons).find(l => !state.lessonsDone.includes(l)) ?? TOPICS[0].lessons[0]
  const next = lessonById(nextId)!
  const nextCourse = TOPICS.find(c => c.lessons.includes(nextId))!
  const total = TOPICS.reduce((n, c) => n + c.lessons.length, 0)
  const doneAll = TOPICS.flatMap(c => c.lessons).filter(l => state.lessonsDone.includes(l)).length
  const hits = q.trim().length < 2 ? [] : lessons.filter(l => (l.title.tl + ' ' + l.title.en).toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <Screen>
      {guide.open && <Tour onDone={guide.done} steps={[{ at: 'hero', text: t('guide.learn1') }, { at: 'courses', text: t('guide.learn2') }, { at: 'search', text: t('guide.learn3') }, { at: 'tabs', text: t('guide.learn6') }]} />}
      <TopBar />
      <section className="flex items-center gap-2 px-4 pt-4">
        <img src={photo('mark-usapang.png')} alt="" className="h-9 w-auto" />
        <div className="flex-1"><h1 className="font-display text-[22px] font-extrabold leading-none">Usapang Pera</h1><p className="text-[12px] text-muted">{t('lms.brand')}</p></div>
        <button data-tour="search" onClick={() => setSearching(v => !v)} aria-label={t('lms.search_open')} className="grid size-11 place-items-center rounded-full bg-white shadow"><Search size={20} /></button>
        <button onClick={guide.show} aria-label="Sir Vince guide" className="grid size-11 place-items-center rounded-full bg-[#00918f] text-white"><HelpCircle size={20} /></button>
      </section>

      {searching && (
        <section className="px-4 pt-3">
          <label className="flex min-h-12 items-center gap-2 rounded-xl bg-white px-3 shadow">
            <Search size={18} className="text-muted" /><span className="sr-only">{t('lms.search')}</span>
            <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder={t('lms.search')} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
          </label>
          {q.trim().length >= 2 && (
            <div className="pixel mt-2 divide-y divide-line bg-white">
              {hits.length ? hits.map(l => <LessonRow key={l.id} id={l.id} />) : <p className="p-4 text-[14px] text-muted">{t('lms.no_results')}</p>}
            </div>
          )}
        </section>
      )}

      {/* one hero: always the next thing to do */}
      <section className="px-4 pt-4">
        <Link to={`/aralin/${next.id}`} data-tour="hero" className={`pixel block overflow-hidden text-white ${nextCourse.colour}`}>
          <img src={thumb(next.video)} alt="" className="h-28 w-full object-cover" />
          <div className="p-4">
            <p className="text-[11.5px] font-extrabold uppercase tracking-wide text-white/85">{t('lms.cont_label')} · {day ? `${t('lms.uh_tag')} ${DAYS.indexOf(day) + 1}` : t(nextCourse.title)}</p>
            <p className="mt-1 text-[18px] font-extrabold leading-snug">{tx(next.title)}</p>
            <p className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-[15px] font-extrabold text-ink"><Play size={16} fill="currentColor" /> {t('lms.cont_btn')} · 3 {t('lms.mins')}</p>
          </div>
        </Link>
      </section>

      <section className="px-4 pb-8 pt-5">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[13px] font-extrabold uppercase tracking-wide text-muted">{t('lms.courses')} (5)</p>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-bold shadow">{doneAll}/{total} {t('lms.done_count')}</span>
        </div>
        <ul data-tour="courses" className="grid gap-2">
          {TOPICS.map((c, i) => {
            const done = c.lessons.filter(id => state.lessonsDone.includes(id)).length
            return (
              <li key={c.id}>
                <Link to={`/paksa/${c.id}`} className="pixel flex items-center gap-3 bg-white p-2.5">
                  <span className="relative shrink-0">
                    <img src={thumb(lessonById(c.lessons[0])!.video)} alt="" className="size-16 rounded-lg object-cover" />
                    <span className={`absolute inset-x-0 bottom-0 h-1.5 rounded-b-lg ${c.colour}`} />
                  </span>
                  <span className="min-w-0 flex-1">
                    {i === 0 && <span className="mb-0.5 inline-block rounded bg-[#ffcf02] px-1.5 text-[10px] font-extrabold text-[#14294a]">{t('lms.start_here')}</span>}
                    <span className="block text-[15px] font-extrabold leading-tight">{t(c.title)}</span>
                    <span className="block text-[12px] text-muted">{c.lessons.length} {t('lms.lessons')} · ~{c.lessons.length * 3} {t('lms.mins')}</span>
                    <span className="mt-1 block h-1.5 rounded bg-line"><span className={`block h-full rounded ${c.colour}`} style={{ width: `${(done / c.lessons.length) * 100}%` }} /></span>
                  </span>
                  <span className="text-[12px] font-bold text-muted">{done}/{c.lessons.length}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </Screen>
  )
}

/** A course: one outcome line, progress, a lesson timeline (never hard-locked), and its certificate. */
export function TopicPage() {
  const { id } = useParams()
  const { state } = useDemo()
  const { t, tx } = useT()
  const c = TOPICS.find(x => x.id === id)
  if (!c) return <Navigate to="/learn" replace />
  const done = c.lessons.filter(l => state.lessonsDone.includes(l)).length
  const current = c.lessons.find(l => !state.lessonsDone.includes(l))
  return (
    <GameScreen back="/learn" title={t(c.title)} close="/learn">
      <section className={`px-4 pb-4 pt-4 text-white ${c.colour}`}>
        <h1 className="font-display text-[22px] font-extrabold leading-tight">{t(c.title)}</h1>
        <p className="mt-1 text-[14px] text-white/90">{t(c.outcome)}</p>
        <div className="mt-3 h-2.5 rounded bg-black/25"><div className="h-full rounded bg-[#ffcf02]" style={{ width: `${(done / c.lessons.length) * 100}%` }} /></div>
        <p className="mt-1 text-[12px] font-bold">{done}/{c.lessons.length} {t('lms.done_count')}</p>
      </section>
      <ol className="relative mx-4 mt-4 grid gap-3 pb-2 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-0.5 before:bg-line">
        {c.lessons.map((lid, i) => {
          const l = lessonById(lid)!
          const got = state.lessonsDone.includes(lid)
          const now = lid === current
          const day = DAYS.findIndex(d => d.lesson === lid)
          return (
            <li key={lid} className="relative flex items-center gap-3">
              <span className={`z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 text-[14px] font-extrabold ${got ? 'border-teal bg-teal text-white' : now ? `border-black ${c.colour} text-white` : 'border-line bg-white text-muted'}`}>{got ? <Check size={18} strokeWidth={3} /> : i + 1}</span>
              <Link to={`/aralin/${lid}`} className={`pixel flex flex-1 items-center gap-3 bg-white p-3 ${now ? 'ring-4 ring-[#ffcf02]' : ''}`}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-bold leading-snug">{tx(l.title)}</span>
                  <span className="block text-[12px] text-muted">3 {t('lms.mins')}{day >= 0 ? ` · ${t('lms.uh_tag')} ${day + 1}` : ''}</span>
                </span>
                <span className={`rounded-full px-3 py-1 text-[12.5px] font-extrabold ${got ? 'bg-teal-soft text-teal' : now ? 'bg-[#ffb31a] text-[#14294a]' : 'text-muted'}`}>{got ? t('lms.review') : now ? t('lms.begin') : <Play size={14} />}</span>
              </Link>
            </li>
          )
        })}
      </ol>
      <div className={`pixel mx-4 mb-8 mt-2 flex items-center gap-3 p-3 ${done === c.lessons.length ? 'bg-[#fffaf0] ring-4 ring-[#e0a800]' : 'bg-white opacity-70'}`}>
        <Award size={22} className="shrink-0 text-[#e0a800]" />
        <p className="text-[13.5px] font-semibold leading-snug">{t('lms.cert_row')}</p>
      </div>
    </GameScreen>
  )
}

/** Talks: upcoming lives with RSVP and reminders, an anonymous question box, and replays by topic. */
export function Talks() {
  const { toast } = useDemo()
  const { t } = useT()
  const [q, setQ] = useState('')
  const guide = useGuide('talks')
  return (
    <Screen>
      {guide.open && <Tour onDone={guide.done} steps={[{ at: 'talk-list', text: t('guide.talks1') }, { at: 'ask', text: t('guide.talks2') }, { at: 'replays', text: t('guide.talks3') }]} />}
      <TopBar />
      <section className="px-4 pt-4">
        <h1 className="font-display text-[24px] font-extrabold">{t('lms.talks_title')}</h1>
        <p className="text-[13.5px] text-muted">{t('lms.talks_sub')}</p>
        <div data-tour="talk-list" className="mt-3 grid gap-2">{TALKS.map(k => <TalkCard key={k.id} id={k.id} />)}</div>
        <p className="mt-1 text-[11.5px] text-muted">{t('lms.sample')}</p>
      </section>

      <section id="ask" className="px-4 pt-5">
        <div data-tour="ask" className="pixel bg-[#10263f] p-4 text-white">
          <p className="flex items-center gap-2 text-[16px] font-extrabold"><MessageCircle size={18} /> {t('lms.ask_title')}</p>
          <p className="text-[12.5px] text-white/80">{t('lms.ask_sub')}</p>
          <label className="sr-only" htmlFor="ask-q">{t('lms.ask_title')}</label>
          <textarea id="ask-q" value={q} onChange={e => setQ(e.target.value)} placeholder={t('lms.ask_ph')} rows={3} className="mt-3 w-full rounded-lg p-3 text-[14px] text-ink" />
          <button disabled={!q.trim()} onClick={() => { setQ(''); toast(t('lms.ask_sent')) }} className="mt-2 min-h-11 w-full rounded-lg bg-[#ffb31a] text-[15px] font-extrabold text-[#14294a] disabled:opacity-50">{t('lms.ask_send')}</button>
        </div>
      </section>

      <section className="px-4 pb-8 pt-5">
        <p className="mb-2 text-[13px] font-extrabold uppercase tracking-wide text-muted">{t('lms.replays')}</p>
        <div data-tour="replays" className="grid gap-2">
          {TOPICS.map(tp => (
            <div key={tp.id} className="pixel overflow-hidden bg-white">
              <p className={`px-3 py-1.5 text-[12.5px] font-extrabold text-white ${tp.colour}`}>{t(tp.title)}</p>
              <LessonRow id={tp.lessons[0]} />
            </div>
          ))}
        </div>
      </section>
    </Screen>
  )
}

/** Progress: a weekly goal (no strict streaks), lessons and small steps, badges for habits, certificate previews. */
export function Progress() {
  const { state } = useDemo()
  const { t } = useT()
  const done = (id: string) => TOPICS.find(x => x.id === id)!.lessons.every(l => state.lessonsDone.includes(l))
  const days = DAYS.filter(d => state.lessonsDone.includes(d.lesson)).length
  const badges: { name: CopyKey; desc: CopyKey; got: boolean }[] = [
    ...DAYS.map(d => ({ name: d.badge, desc: `${d.badge}_d` as CopyKey, got: state.lessonsDone.includes(d.lesson) })),
    { name: 'lx.b_hakbang', desc: 'lx.b_hakbang_d', got: days >= DAYS.length },
    { name: 'lx.b_mapanuri', desc: 'lx.b_mapanuri_d', got: done('scam') },
    { name: 'lx.b_plano', desc: 'lx.b_plano_d', got: done('budget') },
    { name: 'lx.b_listahan', desc: 'lx.b_listahan_d', got: state.saved.length >= 3 },
    { name: 'lx.b_aral', desc: 'lx.b_aral_d', got: state.lessonsDone.length >= 5 },
  ]
  const week = Math.min(state.lessonsDone.length, 3)
  return (
    <Screen>
      <TopBar />
      <section className="px-4 pt-4">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-[24px] font-extrabold">{t('lx.prog_title')} · Bea</h1>
          <Link to="/app/ako" className="text-[13px] font-bold text-teal underline">{t('side.account')}</Link>
        </div>
        <div className="pixel mt-3 bg-[#10263f] p-4 text-white">
          <p className="text-[13px] font-bold">{t('lx.prog_week')}</p>
          <div className="mt-2 flex gap-1.5">{[0, 1, 2].map(i => <span key={i} className={`h-3 flex-1 rounded ${i < week ? 'bg-[#ffcf02]' : 'bg-white/20'}`} />)}</div>
          <p className="mt-2 text-[12.5px] text-white/80">{t('lx.prog_grace')}</p>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="pixel bg-white p-3"><p className="font-display text-[24px] font-extrabold">{state.lessonsDone.length}</p><p className="text-[11.5px] text-muted">{t('lx.prog_lessons')}</p></div>
          <div className="pixel bg-white p-3"><p className="font-display text-[24px] font-extrabold">{days}/{DAYS.length}</p><p className="text-[11.5px] text-muted">Unang Hakbang</p></div>
          <div className="pixel bg-white p-3"><p className="font-display text-[24px] font-extrabold">{state.saved.length}</p><p className="text-[11.5px] text-muted">{t('lx.prog_steps')}</p></div>
        </div>
      </section>

      <section className="px-4 pt-5">
        <p className="mb-2 text-[13px] font-extrabold uppercase tracking-wide text-muted">{t('lx.prog_badges')}</p>
        <ul className="grid gap-2">
          {badges.map(b => (
            <li key={b.name} className={`pixel flex items-center gap-3 bg-white p-3 ${b.got ? '' : 'opacity-55'}`}>
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl border-2 border-black ${b.got ? 'bg-[#ffcf02]' : 'bg-[#163a5c] text-white/60'}`}><Footprints size={20} /></span>
              <span><span className="block text-[14.5px] font-extrabold">{t(b.name)}</span><span className="block text-[12.5px] text-muted">{t(b.desc)}</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-[12px] text-muted">{t('lms.badges_note')}</p>
      </section>

      <section className="px-4 pb-8 pt-5">
        <p className="mb-2 text-[13px] font-extrabold uppercase tracking-wide text-muted">{t('lx.prog_cert')}</p>
        <div className="grid gap-2">
          {TOPICS.map(tp => {
            const got = done(tp.id)
            return (
              <div key={tp.id} className={`pixel border-4 p-4 text-center ${got ? 'border-[#e0a800] bg-[#fffaf0]' : 'border-transparent bg-white opacity-70'}`}>
                <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-muted">{t('lx.cert_of')}</p>
                <p className="mt-1 font-display text-[18px] font-extrabold">{t(tp.title)}</p>
                <p className="text-[12px] text-muted">{t('lx.cert_by')}</p>
                {!got && <p className="mt-1 text-[12px] font-semibold">{t('lx.cert_locked')}</p>}
              </div>
            )
          })}
        </div>
        <p className="mt-1 text-[11.5px] text-muted">{t('lx.cert_note')}</p>
      </section>
    </Screen>
  )
}
