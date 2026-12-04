import { useState } from 'react'
import copy from '../content/site.json'
import { useT, type Txt } from '../state'
import { Host } from '../components/Host'
import { topicOf } from '../data/lms'

/** A lesson's case study played as a visual-novel scene: dialogue, then a choice that branches to an outcome. */
type Who = keyof typeof copy.vn_who
type Case = { lines: (Txt & { who: Who; pose: number })[]; choices: (Txt & { good: boolean; then: Txt })[]; lesson: Txt }
const CASES = copy.cases as Record<string, Case>
// shortcut: lessons without their own story borrow their topic's; write one per lesson when the MVP grows
const TOPIC_CASE: Record<string, string> = { scam: '1-2', ipon: '2-2', budget: '2-2', utang: '1-2', invest: '4-2' }
const caseFor = (lessonId: string) => CASES[lessonId] ?? CASES[TOPIC_CASE[topicOf(lessonId)?.id ?? 'scam']]

const base = import.meta.env.BASE_URL
// photo cut-outs, 3 poses each (photos/bea-1.webp ...): Bea half-body on the left, Jun on the right cropped above the hips
const LOOK: Record<Who, string> = {
  bea: 'left-[-8px] bottom-0 h-[185px]',
  jun: 'right-1 bottom-[-300px] h-[520px]',
}

export function CaseScene({ lessonId, onDone, onSkip }: { lessonId: string; onDone: () => void; onSkip: () => void }) {
  const { t, tx } = useT()
  const c = caseFor(lessonId)
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const talking = i < c.lines.length
  const line = c.lines[Math.min(i, c.lines.length - 1)]
  const chosen = pick === null ? null : c.choices[pick]
  // each person keeps the pose of their latest line; after a choice Bea reacts (2 = happy, 3 = "wait")
  const poseOf = (who: Who) => (chosen && who === 'bea' ? (chosen.good ? 2 : 3)
    : c.lines.slice(0, Math.min(i, c.lines.length - 1) + 1).filter(l => l.who === who).pop()?.pose ?? 1)
  const lit = (who: Who) => (talking ? line.who === who : who === 'bea')
  const Person = ({ who }: { who: Who }) => (
    <img key={`${who}${poseOf(who)}`} src={`${base}photos/${who}-${poseOf(who)}.webp`} alt={tx(copy.vn_who[who])}
      className={`pose-in absolute w-auto max-w-none drop-shadow-[0_6px_10px_rgb(0_0_0/.4)] transition-[filter] duration-300 ${LOOK[who]} ${lit(who) ? '' : 'brightness-50'}`} />
  )

  return (
    <div className="overflow-hidden rounded-2xl border-[3px] border-black bg-[#2b1d12]">
      {/* the stage: people are never covered by the text below */}
      <div className="relative h-[300px] overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${base}islands/sky.webp)` }} />
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-b from-[#c98d5a] to-[#7a4f2e]" />
        <Person who="jun" /><Person who="bea" />
        <p className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#ffcf02]">{t('vn.label')}</p>
        <button onClick={onSkip} className="absolute right-2 top-2 min-h-10 rounded-md bg-black/50 px-3 text-[12px] font-bold text-white underline underline-offset-2">{t('vn.skip')}</button>
      </div>

      <div className="border-t-[3px] border-[#e9d3a8] p-2.5 pb-3">
        {talking && (
          // dialogue box with a name tab; tap anywhere on it to go on
          <button key={i} onClick={() => setI(i + 1)} className="rise relative mt-3 block min-h-[130px] w-full rounded-xl border-[3px] border-[#e9d3a8] bg-black/30 p-4 pt-6 text-left text-white">
            <span className={`absolute -top-4 rounded-md border-[3px] border-[#e9d3a8] bg-[#5b3d24] px-3 py-0.5 text-[15px] font-extrabold uppercase tracking-wide ${line.who === 'bea' ? 'left-3' : 'right-3'}`}>{tx(copy.vn_who[line.who])}</span>
            <span className="block text-[16px] font-semibold leading-relaxed">{tx(line)}</span>
            <span className="absolute bottom-2 right-3 text-[13px] font-extrabold uppercase tracking-wide text-[#e9d3a8]">{t('vn.next')} ▸</span>
          </button>
        )}

        {!talking && !chosen && (
          <>
            {/* the question is a heading, not a box, so it never reads as a fourth choice */}
            <p className="px-1 text-[11.5px] font-extrabold uppercase tracking-wide text-[#ffcf02]">{t('vn.your_call')}</p>
            <h3 className="px-1 text-[19px] font-extrabold leading-tight text-white">{t('vn.ask')}</h3>
            <div className="mt-2.5 grid gap-2">
              {c.choices.map((ch, n) => (
                <button key={n} onClick={() => setPick(n)} className="rise flex min-h-12 items-center gap-3 rounded-xl border-[3px] border-black bg-[#fff8ea] px-3 py-2 text-left text-[14.5px] font-semibold leading-snug text-ink shadow-[0_3px_0_#000] active:translate-y-0.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#ffb31a] text-[13px] font-extrabold">{'ABC'[n]}</span>{tx(ch)}
                </button>
              ))}
            </div>
          </>
        )}

        {chosen && (
          <div className="grid gap-2" role="status">
            <Host label={`${t('vn.host')} · ${t(chosen.good ? 'vn.good' : 'vn.bad')}`} size={140} pose={chosen.good ? 'happy' : 'phone'}>
              <p className="mt-1 text-[14.5px] font-semibold leading-snug">{tx(chosen.then)}</p>
              {chosen.good && <p className="mt-2 rounded-lg bg-mangga-soft px-2 py-1.5 text-[13.5px] leading-snug"><b>{t('vn.lesson')}:</b> {tx(c.lesson)}</p>}
            </Host>
            {/* a wrong pick loops back; only a good call moves the lesson on */}
            {chosen.good
              ? <button onClick={onDone} className="min-h-12 rounded-xl border-[3px] border-black bg-[#ffb31a] text-[15px] font-extrabold text-[#14294a]">{t('vn.continue')}</button>
              : <button onClick={() => setPick(null)} className="min-h-12 rounded-xl border-[3px] border-black bg-white text-[15px] font-bold">{t('vn.again')}</button>}
          </div>
        )}
      </div>
    </div>
  )
}
