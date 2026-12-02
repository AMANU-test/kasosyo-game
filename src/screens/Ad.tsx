import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LangToggle } from '../components/ui'
import { useT, type CopyKey } from '../state'
import { JourneySteps } from './Challenge'

const photo = (f: string) => `${import.meta.env.BASE_URL}photos/${f}`
// stand-in SEDPI photos until the real Reel is shot
const frames: { img: string; text: CopyKey; vo: CopyKey }[] = [
  { img: 'branch-opening.jpg', text: 'ad.f0', vo: 'ad.f0v' },
  { img: 'leaders.jpg', text: 'ad.f1', vo: 'ad.f1v' },
  { img: 'kanegosyo-staff.jpg', text: 'ad.f2', vo: 'ad.f2v' },
  { img: 'vince-ofw.jpg', text: 'ad.f3', vo: 'ad.f3v' },
]

/** Step 1 of the journey: the Facebook Reel ad that brings a viewer in, before the app. */
export default function Ad() {
  const { t } = useT()
  const nav = useNavigate()
  const [f, setF] = useState<number | null>(null) // null: the feed; 0..3: Reel frames; 4: end card
  const fr = f !== null && f < frames.length ? frames[f] : null
  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-[#f0f2f5] text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#10263f] px-3 py-2">
        <JourneySteps at={0} />
        <LangToggle />
      </div>

      {f === null && (
        <div className="flex flex-1 flex-col gap-2.5 py-2.5">
          <div className="flex items-center gap-2.5 bg-white px-3.5 py-3">
            <img src={photo('kanegosyo-staff.jpg')} alt="" className="size-9 rounded-full object-cover" />
            <p className="text-[13px] text-muted">{t('ad.post')}</p>
          </div>
          <article className="flex flex-col bg-white">
            <div className="flex items-center gap-2.5 px-3.5 py-3">
              <img src={photo('mark-usapang.png')} alt="Usapang Pera" className="size-9 rounded-full border border-line bg-white object-contain" />
              <div><p className="text-[14px] font-bold">Usapang Pera</p><p className="text-[11px] text-muted">{t('ad.spons')}</p></div>
            </div>
            <p className="px-3.5 pb-2.5 text-[13.5px] leading-snug">{t('ad.cap')}</p>
            <button onClick={() => setF(0)} className="relative h-[430px] overflow-hidden bg-[#10263f] text-left">
              <img src={photo('branch-opening.jpg')} alt="" className="absolute inset-0 size-full object-cover opacity-55" />
              <span className="absolute inset-0 flex flex-col justify-center gap-3 px-6 text-[#f6f1e7]">
                <span className="text-[18px] font-semibold text-[#dde4ea] line-through">{t('ad.old')}</span>
                <span className="font-display text-[42px] font-extrabold leading-none text-[#ffcf02]">{t('ad.big')}</span>
                <span className="self-start rounded-full bg-[#f6f1e7] px-4 py-2 text-[14px] font-extrabold text-ink">▶ {t('ad.tap')}</span>
              </span>
            </button>
            <div className="flex justify-around border-t border-line p-2.5 text-[13px] text-muted"><span>{t('ad.like')}</span><span>{t('ad.comment')}</span><span>{t('ad.share')}</span></div>
          </article>
          <Link to="/hakbang" className="mx-auto mt-auto min-h-11 px-4 py-2 text-[13px] font-bold text-muted underline">{t('ad.skip')}</Link>
        </div>
      )}

      {fr && (
        <button onClick={() => setF(f! + 1)} className="relative flex-1 overflow-hidden bg-[#10263f] text-left text-[#f6f1e7]">
          <img src={photo(fr.img)} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-[#10263f]/60 via-transparent to-[#10263f]/90 px-4 pb-5 pt-3">
            <span className="flex gap-1">{frames.map((_, i) => <span key={i} className={`h-1 flex-1 rounded ${i <= f! ? 'bg-[#ffcf02]' : 'bg-white/35'}`} />)}</span>
            <span className="flex flex-col gap-2.5">
              <span className="rounded-xl bg-white px-3.5 py-3 text-[22px] font-extrabold leading-tight text-ink">{t(fr.text)}</span>
              <span className="text-[12.5px]">{t(fr.vo)} · {t('ad.stand_in')}</span>
              <span className="self-center text-[11px] text-white/75">{t('ad.tapnext')}</span>
            </span>
          </span>
        </button>
      )}

      {f === frames.length && (
        <div className="flex flex-1 flex-col justify-center gap-4 bg-[#10263f] px-6 py-8 text-[#f6f1e7]">
          <p className="text-[13px] font-bold text-[#ffcf02]">USAPANG PERA: UNANG HAKBANG</p>
          <p className="font-display text-[46px] font-extrabold leading-none text-[#ffcf02]">{t('ad.big')}</p>
          <p className="text-[16px] leading-snug">{t('ad.end_sub')}</p>
          <button onClick={() => nav('/scam')} className="pixel min-h-14 bg-[#ffb31a] text-[18px] font-extrabold text-[#14294a]">{t('ad.end_cta')}</button>
          <Link to="/hakbang" className="self-center text-[13px] text-white/70 underline">{t('ad.skip')}</Link>
        </div>
      )}
    </div>
  )
}
