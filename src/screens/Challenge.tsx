import { useState } from 'react'
import { Bell, Check, Copy, Footprints, Lock, MessageCircle, Mic, Play, ShieldAlert, Sprout, Store, BookOpen } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { GameScreen, ShareButton, Sheet, useMessenger } from '../components/ui'
import { lessonById } from '../data/syllabus'
import { DAYS } from '../data/lms'
import { daysDone, useDemo, useT, type CopyKey } from '../state'
import { Tour, useGuide } from './Hakbang'

/** The four steps of the customer journey, shown on the ad, the playable and the challenge. */
export function JourneySteps({ at }: { at: number }) {
  const { t } = useT()
  const steps: CopyKey[] = ['hamon.j1', 'hamon.j2', 'hamon.j3', 'hamon.j4']
  return (
    <ol className="flex items-center gap-1 text-[11px] font-bold" aria-label="Unang Hakbang">
      {steps.map((k, i) => (
        <li key={k} className={`whitespace-nowrap rounded-full px-2 py-0.5 ${i === at ? 'bg-[#ffcf02] text-[#14294a]' : i < at ? 'bg-[#2e7d32] text-white' : 'bg-white/15 text-white/80'}`}>{i + 1} {t(k)}</li>
      ))}
    </ol>
  )
}

const btn = 'pixel flex min-h-12 w-full items-center justify-center gap-2 px-3 text-[15px] font-extrabold active:translate-y-0.5'

/** Marks a day done and answers right away: what happens next, a reminder, a card to share. Used here and on lessons. */
export function useDayDone() {
  const { set } = useDemo()
  const [confirm, setConfirm] = useState<number | null>(null)
  const done = (id: string) => { set(s => ({ saved: s.saved.includes(id) ? s.saved : [...s.saved, id] })); setConfirm(DAYS.findIndex(d => d.id === id) + 1) }
  return { confirm, setConfirm, done }
}

export function DaySheet({ confirm, onClose }: { confirm: number | null; onClose: () => void }) {
  const { state, set, toast } = useDemo()
  const { t } = useT()
  const messenger = useMessenger()
  const last = daysDone(state) >= DAYS.length
  const share = (n: number) => t(`Araw ${n} ng #UnangHakbang, tapos na! Hindi kailangan ng sobra.`, `Day ${n} of #UnangHakbang done! You don't need extra.`)
  return (
    <Sheet open={confirm !== null} onClose={onClose} title={t('hamon.confirm_title')}>
      {confirm !== null && (
        <div className="grid gap-3">
          <p className="text-[14.5px] leading-relaxed">{t(last ? 'hamon.confirm_last' : 'hamon.confirm_next')}</p>
          <div className="pixel bg-[#10263f] p-4 text-white">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#ffcf02]">#UnangHakbang</p>
            <p className="mt-1 font-display text-[22px] font-extrabold leading-tight">{t('hamon.week')} {confirm} / 7</p>
            <p className="mt-1 text-[13.5px] leading-snug">{share(confirm)}</p>
          </div>
          <button onClick={() => { navigator.clipboard?.writeText(share(confirm)); toast(t('hamon.copied')) }} className={`${btn} bg-[#ffb31a] text-[#14294a]`}><Copy size={17} /> {t('hamon.share_title')}</button>
          {!last && !state.messengerOptIn && (
            <button onClick={() => { set({ messengerOptIn: true }); messenger() }} className={`${btn} bg-white text-ink`}><Bell size={17} /> {t('hamon.remind')}</button>
          )}
        </div>
      )}
    </Sheet>
  )
}

/** Unang Hakbang: 7 days, one short lesson and one small real-life step a day. Nothing to pay, habits not amounts. */
export default function Challenge() {
  const { state } = useDemo()
  const { t, tx } = useT()
  const nav = useNavigate()
  const messenger = useMessenger()
  const { confirm, setConfirm, done } = useDayDone()
  const [before, setBefore] = useState(false)
  const count = daysDone(state)
  const finished = count === DAYS.length
  const guide = useGuide('hamon')

  const next: { icon: typeof Sprout; label: CopyKey; desc: CopyKey; run: () => void }[] = [
    { icon: BookOpen, label: 'hamon.n_habit', desc: 'hamon.n_habit_d', run: () => nav('/learn') },
    { icon: Mic, label: 'hamon.n_mp2', desc: 'hamon.n_mp2_d', run: () => nav('/talks') },
    { icon: Store, label: 'hamon.n_stories', desc: 'hamon.n_stories_d', run: () => nav('/app/kwento') },
    { icon: Sprout, label: 'hamon.n_kasosyo', desc: 'hamon.n_kasosyo_d', run: () => setBefore(true) },
  ]

  return (
    <GameScreen back="/learn" title={t('hamon.title')} close="/learn">
      {guide.open && <Tour onDone={guide.done} steps={[{ at: 'tally', text: t('guide.hamon1') }, { at: 'days', text: t('guide.hamon2') }, { at: 'live', text: t('guide.hamon3') }]} />}
      <section className="px-4 pb-10 pt-4">
        <div className="pixel mb-3 inline-flex bg-[#10263f] px-2 py-1.5"><JourneySteps at={finished ? 3 : 2} /></div>
        <p className="font-display text-[26px] font-extrabold leading-tight text-[#10263f]">{t('hamon.big_idea')}</p>
        <p className="mt-1 text-[14.5px] leading-snug">{t('hamon.sub')}</p>

        <div data-tour="tally" className="pixel mt-4 bg-[#10263f] p-4 text-white">
          <div className="flex items-end justify-between">
            <span className="text-[13px] font-bold">{t('hamon.tally_label')}</span>
            <span className="font-display text-[28px] font-extrabold text-[#ffcf02]">{count} <span className="text-[15px] text-white">/ 7</span></span>
          </div>
          <div className="mt-1 flex gap-1">{DAYS.map(d => <span key={d.id} className={`h-3 flex-1 border-2 border-black ${state.lessonsDone.includes(d.lesson) ? 'bg-[#7ed321]' : 'bg-black/40'}`} />)}</div>
          <p className="mt-2 text-[12.5px] leading-snug text-white/85">{t('hamon.wallet_note')}</p>
        </div>

        {count === 0 && (
          <Link to="/scam" className={`${btn} mt-3 bg-[#00918f] text-white`}><ShieldAlert size={18} /> {t('hamon.play_scam')}</Link>
        )}

        <ol data-tour="days" className="mt-4 grid gap-3">
          {DAYS.map((d, i) => {
            const l = lessonById(d.lesson)!
            const isDone = state.lessonsDone.includes(d.lesson)
            const open = i === 0 || state.lessonsDone.includes(DAYS[i - 1].lesson)
            const stepDone = state.saved.includes(d.id)
            return (
              <li key={d.id} className={`pixel bg-white p-3 ${open ? '' : 'opacity-60'}`}>
                <div className="flex items-center gap-3">
                  <span className={`relative grid size-12 shrink-0 place-items-center rounded-xl border-[2.5px] border-black font-display text-[20px] font-extrabold ${isDone ? 'bg-[#ffcf02] text-[#14294a]' : 'bg-[#163a5c] text-white'}`}>
                    {i + 1}
                    {isDone && <Check size={18} strokeWidth={3.5} className="absolute -bottom-1 -right-1 rounded-full bg-[#2e7d32] p-0.5 text-white" />}
                  </span>
                  <div className="flex-1">
                    <p className="text-[12px] font-extrabold uppercase tracking-wide text-muted">{t('hamon.week')} {i + 1} · {tx(l.title)}</p>
                    <p className="flex items-start gap-1.5 text-[14.5px] font-bold leading-snug"><Footprints size={16} className="mt-0.5 shrink-0 text-[#00918f]" /> {t(d.step)}</p>
                  </div>
                </div>
                <div className="mt-3 grid gap-2">
                  {!open ? (
                    <p className="flex items-center gap-2 text-[13px] font-semibold text-muted"><Lock size={15} /> {t('hamon.locked_week')}</p>
                  ) : isDone ? (
                    <>
                      <p className="flex items-center gap-2 text-[14px] font-bold text-[#2e7d32]"><Check size={17} /> {t('hamon.saved')}</p>
                      {stepDone
                        ? <p className="flex items-center gap-2 text-[13px] font-bold text-[#2e7d32]"><Footprints size={15} /> {t('hamon.step_done')}</p>
                        : <button onClick={() => done(d.id)} className={`${btn} bg-white text-ink`}><Footprints size={18} /> {t('hamon.save_btn')}</button>}
                    </>
                  ) : (
                    <Link to={`/aralin/${d.lesson}`} className={`${btn} bg-[#ffb31a] text-[#14294a]`}><Play size={16} fill="currentColor" /> {t('hamon.start')}</Link>
                  )}
                </div>
              </li>
            )
          })}
        </ol>

        {/* after seven days: four equal next steps, KaSosyo only one of them, and only through the seminar */}
        {finished && (
          <div className="mt-6">
            <h2 className="text-[20px] font-extrabold">{t('hamon.done_title')}</h2>
            <ShareButton text={t('side.share_done')} className="my-2" />
            <p className="text-[14px] text-muted">{t('hamon.next_title')} {t('hamon.next_sub')}</p>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {next.map(n => (
                <li key={n.label}>
                  <button onClick={n.run} className="pixel flex h-full w-full flex-col items-start gap-1 bg-white p-3 text-left">
                    <n.icon size={22} className="text-[#00918f]" />
                    <span className="text-[14px] font-extrabold leading-snug">{t(n.label)}</span>
                    <span className="text-[12.5px] leading-snug text-muted">{t(n.desc)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div data-tour="live" className="pixel mt-6 overflow-hidden bg-[#10263f] text-white">
          <img src={`${import.meta.env.BASE_URL}photos/vince-forum.jpg`} alt="Sir Vince speaking at a SEDPI forum" className="h-36 w-full object-cover object-[30%_50%]" />
          <div className="grid gap-2 p-4">
            <span className="self-start rounded bg-[#c8321f] px-2 py-0.5 text-[12px] font-extrabold">{t('hamon.live_tag')}</span>
            <p className="font-display text-[22px] font-extrabold leading-tight text-[#ffcf02]">{t('hamon.live_head')}</p>
            <p className="text-[13.5px] leading-snug text-white/90">{t('hamon.live_sub')}</p>
            <button onClick={() => nav('/talks')} className={`${btn} bg-[#ffb31a] text-[#14294a]`}><MessageCircle size={17} /> {t('hamon.live_btn')}</button>
          </div>
        </div>

        <button onClick={messenger} className="mt-6 flex w-full items-center justify-center gap-2 text-[14px] font-bold text-[#00918f] underline underline-offset-4">
          <MessageCircle size={17} /> {t('ui.message_zion')}
        </button>
      </section>

      <DaySheet confirm={confirm} onClose={() => setConfirm(null)} />

      {/* KaSosyo's fees and risks, said upfront (SEDPI's own survey asked for this) */}
      <Sheet open={before} onClose={() => setBefore(false)} title={t('hamon.before_title')}>
        <ul className="grid gap-2">
          {(['f1', 'f2', 'f3', 'f4', 'f5'] as const).map(k => (
            <li key={k} className="pixel flex gap-2 bg-white p-3 text-[14px] leading-snug"><Check size={17} className="mt-0.5 shrink-0 text-[#00918f]" /> {t(`hamon.${k}`)}</li>
          ))}
        </ul>
        <div className="mt-3 grid gap-2">
          <button onClick={() => nav('/about/kasosyo')} className={`${btn} bg-[#ffb31a] text-[#14294a]`}>{t('hamon.before_cta')}</button>
          <button onClick={messenger} className={`${btn} bg-white text-ink`}><MessageCircle size={17} /> {t('ui.message_zion')}</button>
        </div>
      </Sheet>
    </GameScreen>
  )
}

// "Mali" is the right answer when true
const OFFERS = [['o1', true], ['o2', false], ['o3', true], ['o4', true], ['o5', false]] as const

/** "Tama o Mali?": the playable ad. Five money myths, true or false, then the first lesson. */
export function ScamGame() {
  const { t } = useT()
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const over = i >= OFFERS.length
  const [key, isMali] = OFFERS[Math.min(i, OFFERS.length - 1)]
  const answer = (mali: boolean) => { setPick(mali); if (mali === isMali) setScore(s => s + 1) }
  const guide = useGuide('scam')
  return (
    <GameScreen back="/ad" title="Tama o Mali?" close="/learn">
      {guide.open && <Tour onDone={guide.done} steps={[{ at: 'myth', text: t('guide.scam1') }, { at: 'answers', text: t('guide.scam2') }]} />}
      <section className="px-4 pb-10 pt-4">
        {!over ? (
          <>
            <div className="pixel mb-3 inline-flex bg-[#10263f] px-2 py-1.5"><JourneySteps at={1} /></div>
            <p className="text-[13px] font-bold text-muted">{t('hamon.scam_sub')} · {i + 1}/{OFFERS.length}</p>
            <div data-tour="myth" className="pixel mt-3 grid min-h-[170px] place-items-center bg-white p-5 text-center">
              <p className="text-[19px] font-extrabold leading-snug">{t(`hamon.${key}`)}</p>
            </div>
            {pick === null ? (
              <div data-tour="answers" className="mt-4 grid grid-cols-2 gap-3">
                <button onClick={() => answer(false)} className={`${btn} bg-[#2e7d32] text-white`}>{t('hamon.legit')}</button>
                <button onClick={() => answer(true)} className={`${btn} bg-[#e8402e] text-white`}>{t('hamon.scam')}</button>
              </div>
            ) : (
              <div className="mt-4 grid gap-3">
                <div className={`pixel p-3 ${pick === isMali ? 'bg-[#e6f4e7]' : 'bg-[#fde8e5]'}`}>
                  <p className="text-[15px] font-extrabold">{t(pick === isMali ? 'hamon.right' : 'hamon.wrong')}</p>
                  <p className="mt-1 text-[14px] leading-snug">{t(`hamon.${key}_why`)}</p>
                </div>
                <button onClick={() => { setPick(null); setI(i + 1) }} className={`${btn} bg-[#ffb31a] text-[#14294a]`}>{t('hamon.next')}</button>
              </div>
            )}
            <p className="mt-4 text-center text-[12px] text-muted">{t('hamon.examples')}</p>
          </>
        ) : (
          <div className="grid gap-3 text-center">
            <ShieldAlert size={48} className="mx-auto text-[#00918f]" />
            <p className="font-display text-[30px] font-extrabold">{score}/{OFFERS.length}</p>
            <p className="pixel bg-[#10263f] p-4 text-[15px] font-bold leading-snug text-white">{t('hamon.rule')}</p>
            <p className="text-[14px] text-muted">{t('hamon.scam_done')}</p>
            <ShareButton text={t('side.share_game').replace('{s}', `${score}/${OFFERS.length}`)} />
            <Link to={`/aralin/${DAYS[0].lesson}`} className={`${btn} bg-[#ffb31a] text-[#14294a]`}>{t('hamon.go_week1')}</Link>
          </div>
        )}
      </section>
    </GameScreen>
  )
}
