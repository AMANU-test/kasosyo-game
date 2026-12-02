import { useState } from 'react'
import { Bell, Check, Copy, ExternalLink, Lock, MessageCircle, Play, ShieldAlert, Sprout, Store, Wallet } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { GameScreen, Sheet, useMessenger } from '../components/ui'
import { units } from '../data/syllabus'
import { peso, useDemo, useT, type CopyKey } from '../state'

const tile = { S: 'bg-[#00918f]', E: 'bg-[#8a5882]', X: 'bg-[#e0601f]', Y: 'bg-[#d4161d]' } as const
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

/** The 4-week Unang Hakbang Challenge: one unit and ₱50 a week, in SEXY order. The app keeps a tally, never money. */
export default function Challenge() {
  const { state, set, toast } = useDemo()
  const { t, tx } = useT()
  const nav = useNavigate()
  const messenger = useMessenger()
  const [confirm, setConfirm] = useState<number | null>(null)
  const [before, setBefore] = useState(false)
  const saved = state.saved.length
  const finished = saved === units.length

  const save = (id: string, week: number) => { set(s => ({ saved: [...s.saved, id] })); setConfirm(week) }
  const share = (week: number) => t(
    `Linggo ${week} ng #UnangHakbang, tapos na: ₱${week * 50} na ang naitabi ko! Hindi kailangan ng sobra.`,
    `Week ${week} of #UnangHakbang done: ₱${week * 50} set aside! You don't need extra.`)

  const next: { icon: typeof Sprout; label: CopyKey; desc: CopyKey; run: () => void }[] = [
    { icon: Wallet, label: 'hamon.n_habit', desc: 'hamon.n_habit_d', run: () => toast(t('hamon.n_habit_d')) },
    { icon: ExternalLink, label: 'hamon.n_mp2', desc: 'hamon.n_mp2_d', run: () => window.open('https://www.pagibigfund.gov.ph/', '_blank', 'noreferrer') },
    { icon: Store, label: 'hamon.n_stories', desc: 'hamon.n_stories_d', run: () => nav('/app/kwento') },
    { icon: Sprout, label: 'hamon.n_kasosyo', desc: 'hamon.n_kasosyo_d', run: () => setBefore(true) },
  ]

  return (
    <GameScreen back="/hakbang" title={t('hamon.title')}>
      <section className="px-4 pb-10 pt-4">
        <div className="pixel mb-3 inline-flex bg-[#10263f] px-2 py-1.5"><JourneySteps at={finished ? 3 : 2} /></div>
        <p className="font-display text-[26px] font-extrabold leading-tight text-[#10263f]">{t('hamon.big_idea')}</p>
        <p className="mt-1 text-[14.5px] leading-snug">{t('hamon.sub')}</p>

        {/* the tally: ₱50 a week, ₱200 at the end */}
        <div className="pixel mt-4 bg-[#10263f] p-4 text-white">
          <div className="flex items-end justify-between">
            <span className="text-[13px] font-bold">{t('hamon.tally_label')}</span>
            <span className="font-display text-[28px] font-extrabold text-[#ffcf02]">{peso(saved * 50)} <span className="text-[15px] text-white">/ {peso(200)}</span></span>
          </div>
          <div className="mt-1 h-3 border-2 border-black bg-black/40"><div className="h-full bg-[#7ed321]" style={{ width: `${(saved / units.length) * 100}%` }} /></div>
          <p className="mt-2 text-[12.5px] leading-snug text-white/85">{t('hamon.wallet_note')}</p>
        </div>

        <ol className="mt-4 grid gap-3">
          {units.map((u, i) => {
            const done = u.lessons.filter(l => state.lessonsDone.includes(l.id)).length
            const passed = state.unitsPassed.includes(u.id)
            const isSaved = state.saved.includes(u.id)
            const open = i === 0 || state.saved.includes(units[i - 1].id)
            const first = u.lessons.find(l => !state.lessonsDone.includes(l.id)) ?? u.lessons[0]
            return (
              <li key={u.id} className={`pixel bg-white p-3 ${open ? '' : 'opacity-60'}`}>
                <div className="flex items-center gap-3">
                  <span className={`relative grid size-12 shrink-0 place-items-center rounded-xl border-[2.5px] border-black font-display text-[22px] font-extrabold text-white ${tile[u.letter]}`}>
                    {u.letter}
                    {isSaved && <Check size={18} strokeWidth={3.5} className="absolute -bottom-1 -right-1 rounded-full bg-[#2e7d32] p-0.5" />}
                  </span>
                  <div className="flex-1">
                    <p className="text-[12px] font-extrabold uppercase tracking-wide text-muted">{t('hamon.week')} {i + 1} · {tx(u.badge)}</p>
                    <p className="text-[15px] font-bold leading-snug">{t(`hamon.w_${u.letter}`)}</p>
                    <p className="text-[12.5px] text-muted">{done}/{u.lessons.length} {t('hamon.lessons')}</p>
                  </div>
                </div>
                <div className="mt-3 grid gap-2">
                  {!open ? (
                    <p className="flex items-center gap-2 text-[13px] font-semibold text-muted"><Lock size={15} /> {t('hamon.locked_week')}</p>
                  ) : isSaved ? (
                    <p className="flex items-center gap-2 text-[14px] font-bold text-[#2e7d32]"><Check size={17} /> {t('hamon.saved')}</p>
                  ) : passed ? (
                    <button onClick={() => save(u.id, i + 1)} className={`${btn} bg-[#ffb31a] text-[#14294a]`}><Wallet size={18} /> {t('hamon.save_btn')}</button>
                  ) : (
                    <>
                      {i === 0 && !state.lessonsDone.includes('1-2') && <Link to="/scam" className={`${btn} bg-[#00918f] text-white`}><ShieldAlert size={18} /> {t('hamon.play_scam')}</Link>}
                      {done < u.lessons.length
                        ? <Link to={`/aralin/${first.id}`} className={`${btn} bg-[#ffb31a] text-[#14294a]`}><Play size={16} fill="currentColor" /> {t('hamon.start')}</Link>
                        : <Link to={`/aralin/quiz/${u.id}`} className={`${btn} bg-[#ffb31a] text-[#14294a]`}>{t('hamon.take_quiz')}</Link>}
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ol>

        {/* after four weeks: four equal next steps, KaSosyo only one of them */}
        {finished && (
          <div className="mt-6">
            <h2 className="text-[20px] font-extrabold">{t('hamon.done_title')}</h2>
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

        {/* weekly Sir Vince Live: the shy questions get answered in public, by name or anonymously */}
        <div className="pixel mt-6 overflow-hidden bg-[#10263f] text-white">
          <img src={`${import.meta.env.BASE_URL}photos/vince-forum.jpg`} alt="Sir Vince speaking at a SEDPI forum" className="h-36 w-full object-cover object-[30%_50%]" />
          <div className="grid gap-2 p-4">
            <span className="self-start rounded bg-[#c8321f] px-2 py-0.5 text-[12px] font-extrabold">{t('hamon.live_tag')}</span>
            <p className="font-display text-[22px] font-extrabold leading-tight text-[#ffcf02]">{t('hamon.live_head')}</p>
            <p className="text-[13.5px] leading-snug text-white/90">{t('hamon.live_sub')}</p>
            <button onClick={messenger} className={`${btn} bg-[#ffb31a] text-[#14294a]`}><MessageCircle size={17} /> {t('hamon.live_btn')}</button>
          </div>
        </div>

        <button onClick={messenger} className="mt-6 flex w-full items-center justify-center gap-2 text-[14px] font-bold text-[#00918f] underline underline-offset-4">
          <MessageCircle size={17} /> {t('ui.message_zion')}
        </button>
      </section>

      {/* never silent: every ₱50 gets a reply, what happens next, and a card to share */}
      <Sheet open={confirm !== null} onClose={() => setConfirm(null)} title={t('hamon.confirm_title')}>
        {confirm !== null && (
          <div className="grid gap-3">
            <p className="text-[14.5px] leading-relaxed">{t(finished ? 'hamon.confirm_last' : 'hamon.confirm_next')}</p>
            <div className="pixel bg-[#10263f] p-4 text-white">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#ffcf02]">#UnangHakbang</p>
              <p className="mt-1 font-display text-[22px] font-extrabold leading-tight">{t('hamon.week')} {confirm}: {peso(confirm * 50)}</p>
              <p className="mt-1 text-[13.5px] leading-snug">{share(confirm)}</p>
            </div>
            <button onClick={() => { navigator.clipboard?.writeText(share(confirm)); toast(t('hamon.copied')) }} className={`${btn} bg-[#ffb31a] text-[#14294a]`}><Copy size={17} /> {t('hamon.share_title')}</button>
            {!finished && !state.messengerOptIn && (
              <button onClick={() => { set({ messengerOptIn: true }); messenger() }} className={`${btn} bg-white text-ink`}><Bell size={17} /> {t('hamon.remind')}</button>
            )}
          </div>
        )}
      </Sheet>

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

const OFFERS = [['o1', true], ['o2', false], ['o3', true], ['o4', false], ['o5', true]] as const

/** "Scam ba 'to?": five made-up offers, legit or scam, then Sir Vince's 12% rule. Finishing counts as lesson 1.2. */
export function ScamGame() {
  const { set } = useDemo()
  const { t } = useT()
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const over = i >= OFFERS.length
  const [key, isScam] = OFFERS[Math.min(i, OFFERS.length - 1)]
  const answer = (scam: boolean) => {
    setPick(scam)
    if (scam === isScam) setScore(s => s + 1)
  }
  const advance = () => {
    setPick(null); setI(i + 1)
    if (i + 1 === OFFERS.length) set(s => ({ lessonsDone: s.lessonsDone.includes('1-2') ? s.lessonsDone : [...s.lessonsDone, '1-2'] }))
  }
  return (
    <GameScreen back="/hamon" title="Scam ba ’to?">
      <section className="px-4 pb-10 pt-4">
        {!over ? (
          <>
            <div className="pixel mb-3 inline-flex bg-[#10263f] px-2 py-1.5"><JourneySteps at={1} /></div>
            {i === 0 && pick === null && (
              <a href="https://www.youtube.com/watch?v=QXEoTS4XG9c" target="_blank" rel="noreferrer" className="pixel mb-3 flex items-center gap-3 bg-white p-2">
                <img src={`${import.meta.env.BASE_URL}photos/vince-forum.jpg`} alt="" className="h-14 w-20 shrink-0 rounded-md object-cover object-[30%_50%]" />
                <span className="text-[13px] font-bold leading-snug">▶ {t('hamon.clip')}</span>
              </a>
            )}
            <p className="text-[13px] font-bold text-muted">{t('hamon.scam_sub')} · {i + 1}/{OFFERS.length}</p>
            <div className="pixel mt-3 grid min-h-[160px] place-items-center bg-white p-5 text-center">
              <p className="text-[19px] font-extrabold leading-snug">{t(`hamon.${key}`)}</p>
            </div>
            {pick === null ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button onClick={() => answer(false)} className={`${btn} bg-[#2e7d32] text-white`}>{t('hamon.legit')}</button>
                <button onClick={() => answer(true)} className={`${btn} bg-[#e8402e] text-white`}>{t('hamon.scam')}</button>
              </div>
            ) : (
              <div className="mt-4 grid gap-3">
                <div className={`pixel p-3 ${pick === isScam ? 'bg-[#e6f4e7]' : 'bg-[#fde8e5]'}`}>
                  <p className="text-[15px] font-extrabold">{t(pick === isScam ? 'hamon.right' : 'hamon.wrong')} {isScam ? t('hamon.scam') : t('hamon.legit')}.</p>
                  <p className="mt-1 text-[14px] leading-snug">{t(`hamon.${key}_why`)}</p>
                </div>
                <button onClick={advance} className={`${btn} bg-[#ffb31a] text-[#14294a]`}>{t('hamon.next')}</button>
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
            <Link to="/hamon" className={`${btn} bg-[#ffb31a] text-[#14294a]`}>{t('hamon.go_week1')}</Link>
          </div>
        )}
      </section>
    </GameScreen>
  )
}
