import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, Pause, ShieldCheck, Sparkles } from 'lucide-react'
import { useDemo, useT, type CopyKey } from '../state'
import { topicOf } from '../data/lms'

/** Lessons that carry the full interactive showcase (checkpoint, Bea scenario, red flags). */
export const SHOWCASE = new Set(['1-2'])

const Advisor = ({ children }: { children: string }) => {
  const { t } = useT()
  return (
    <div className="rise mt-3 flex gap-2 rounded-xl bg-white p-3">
      <img src={`${import.meta.env.BASE_URL}photos/sedpi-logo.png`} alt="" className="mt-0.5 h-4 w-auto shrink-0" />
      <p className="text-[13.5px] leading-snug"><b className="block text-[11.5px] uppercase tracking-wide text-teal">{t('lx.advisor')}</b>{children}</p>
    </div>
  )
}

/** "Pause point": the video stops at a moment and a question slides up (simulated, no real player sync). */
export function Checkpoint() {
  const { t } = useT()
  const [pick, setPick] = useState<number | null>(null)
  const opts: CopyKey[] = ['lx.cp_a1', 'lx.cp_a2', 'lx.cp_a3']
  const right = 1
  return (
    <div className="pixel mx-3 mt-3 bg-[#10263f] p-4 text-white">
      <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-wide text-[#ffcf02]"><Pause size={15} /> {t('lx.cp_label')} · 0:45</p>
      <p className="mt-1.5 text-[16px] font-bold leading-snug">{t('lx.cp_q')}</p>
      <div className="mt-3 grid gap-2">
        {opts.map((k, i) => (
          <button key={k} disabled={pick !== null} onClick={() => setPick(i)}
            className={`min-h-12 rounded-xl px-3 text-left text-[14px] font-semibold ${pick === null ? 'bg-white/10' : i === right ? 'bg-[#2e7d32]' : i === pick ? 'bg-[#c8321f]' : 'bg-white/5 opacity-60'}`}>{t(k)}</button>
        ))}
      </div>
      {pick !== null && <div className="text-ink"><Advisor>{t(pick === right ? 'lx.cp_right' : 'lx.cp_wrong') + t('lx.cp_why')}</Advisor></div>}
    </div>
  )
}

/** "What would Bea do?": a chat-style dilemma; every choice gets an explanation, so people can fail safely. */
export function BeaScenario() {
  const { t } = useT()
  const [pick, setPick] = useState<number | null>(null)
  const choices: [CopyKey, CopyKey, boolean][] = [['lx.bea_c1', 'lx.bea_f1', false], ['lx.bea_c2', 'lx.bea_f2', true], ['lx.bea_c3', 'lx.bea_f3', false]]
  return (
    <section className="px-4 pt-6">
      <h2 className="font-display text-[20px] font-extrabold">{t('lx.bea_title')}</h2>
      <p className="text-[13px] text-muted">{t('lx.bea_sub')}</p>
      <div className="pixel mt-3 bg-[#e9eef5] p-3">
        <div className="flex items-end gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#c4521a] text-[13px] font-bold text-white">J</span>
          <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white p-3 text-[14px] leading-snug">{t('lx.bea_msg1')}</p>
        </div>
        {pick !== null && (
          <p className="ml-auto mt-2 max-w-[85%] rounded-2xl rounded-br-sm bg-[#00918f] p-3 text-right text-[14px] leading-snug text-white">{t(choices[pick][0])}</p>
        )}
      </div>
      {pick === null ? (
        <div className="mt-3 grid gap-2">
          {choices.map(([c], i) => <button key={c} onClick={() => setPick(i)} className="pixel min-h-12 bg-white px-3 py-2 text-left text-[14px] font-semibold">{t(c)}</button>)}
        </div>
      ) : (
        <>
          <Advisor>{t(choices[pick][1])}</Advisor>
          {!choices[pick][2] && <button onClick={() => setPick(null)} className="mt-2 text-[13px] font-bold text-teal underline">↺</button>}
        </>
      )}
    </section>
  )
}

/** Tap-to-spot: find the four scam red flags in a fake post. */
export function RedFlags() {
  const { t } = useT()
  const parts: [CopyKey, boolean][] = [['lx.rf_p1', true], ['lx.rf_p2', true], ['lx.rf_p3', false], ['lx.rf_p4', true], ['lx.rf_p5', true], ['lx.rf_p6', true]]
  // 30% a month and "guaranteed" count as one flag together; 4 to find in all
  const flagOf = (i: number) => (i === 1 ? 0 : i)
  const [found, setFound] = useState<number[]>([])
  const [oops, setOops] = useState(false)
  const need = 4
  const tap = (i: number) => {
    if (!parts[i][1]) { setOops(true); return }
    setOops(false)
    const f = flagOf(i)
    if (!found.includes(f)) setFound([...found, f])
  }
  return (
    <section className="px-4 pt-6">
      <h2 className="flex items-center gap-2 font-display text-[20px] font-extrabold"><ShieldCheck size={20} className="text-teal" /> {t('lx.rf_title')}</h2>
      <p className="text-[13px] text-muted">{t('lx.rf_sub')}</p>
      <div className="pixel mt-3 bg-white p-4">
        <p className="text-[12px] font-bold text-muted">Sponsored · “Pera Agad Investments”</p>
        <p className="mt-2 flex flex-wrap gap-1.5 text-[15.5px] leading-relaxed">
          {parts.map(([k], i) => {
            const on = found.includes(flagOf(i)) && parts[i][1]
            return <button key={k} onClick={() => tap(i)} className={`rounded px-1 text-left ${on ? 'bg-[#fde8e5] font-bold text-[#b4442c] line-through decoration-2' : 'hover:bg-[#fdeeb8]'}`}>{t(k)}</button>
          })}
        </p>
      </div>
      <p className="mt-2 text-[13px] font-bold">{t('lx.rf_found')}: {found.length}/{need}</p>
      {oops && <p className="text-[13px] text-[#b4442c]">{t('lx.rf_oops')}</p>}
      {found.length >= need && <Advisor>{t('lx.rf_done')}</Advisor>}
    </section>
  )
}

/** Completion card shown after the quiz: progress in the topic, why SEDPI teaches this, a soft bridge, and a share card. */
export function Completion({ lessonId }: { lessonId: string }) {
  const { state, toast } = useDemo()
  const { t } = useT()
  const tp = topicOf(lessonId)
  const done = tp ? tp.lessons.filter(l => state.lessonsDone.includes(l)).length : 0
  const scam = tp?.id === 'scam'
  return (
    <div className="mb-3 grid gap-3 text-left">
      <p className="flex items-center justify-center gap-2 font-display text-[22px] font-extrabold"><Sparkles size={20} className="text-[#e0a800]" /> {t('lx.done_title')}</p>
      {tp && (
        <div>
          <p className="text-[12.5px] font-bold text-muted">{t('lx.done_path')}: {t(tp.title)} · {done}/{tp.lessons.length}</p>
          <div className="mt-1 h-2.5 rounded bg-line"><div className="h-full rounded bg-teal" style={{ width: `${(done / tp.lessons.length) * 100}%` }} /></div>
        </div>
      )}
      <div className="rounded-xl bg-[#eef6f6] p-3">
        <p className="flex items-center gap-1.5 text-[13px] font-extrabold"><Check size={15} className="text-teal" /> {t('lx.why_title')}</p>
        <p className="mt-1 text-[13.5px] leading-snug">{t(scam ? 'lx.why_scam' : 'lx.why_generic')}</p>
        <Link to="/about/kasosyo" className="mt-2 inline-block text-[13px] font-bold text-teal underline">{t('lx.bridge')}</Link>
      </div>
      <div className="rounded-xl bg-[#10263f] p-3 text-white">
        <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-[#ffcf02]">#UnangHakbang · Usapang Pera by SEDPI</p>
        <p className="mt-1 text-[14px] leading-snug">{t('lx.share_text')}</p>
        <button onClick={() => { navigator.clipboard?.writeText(t('lx.share_text')); toast(t('hamon.copied')) }} className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#ffb31a] px-3 text-[13px] font-extrabold text-[#14294a]"><Copy size={14} /> {t('lx.share')}</button>
      </div>
    </div>
  )
}
