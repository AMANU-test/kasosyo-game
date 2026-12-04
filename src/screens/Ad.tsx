import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LangToggle } from '../components/ui'
import { useT } from '../state'
import { JourneySteps } from './Challenge'

const photo = (f: string) => `${import.meta.env.BASE_URL}photos/${f}`
// A real Sir Vince YouTube Short (no. 3349a, "Smart tipid tips"), standing in for the campaign Reel
const SHORT = 'DVcOSK15Ue0'

/** Step 1 of the journey: the Facebook Reel ad that brings a viewer in, before the app. */
export default function Ad() {
  const { t } = useT()
  const nav = useNavigate()
  const [stage, setStage] = useState<'feed' | 'reel' | 'end'>('feed')
  return (
    <div data-tour-frame className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-[#f0f2f5] text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#10263f] px-3 py-2">
        <JourneySteps at={0} />
        <LangToggle />
      </div>

      {stage === 'feed' && (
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
            <button data-tour="post" onClick={() => setStage('reel')} className="relative h-[430px] overflow-hidden bg-[#10263f] text-left">
              <img src={`https://i.ytimg.com/vi/${SHORT}/hqdefault.jpg`} alt="" className="absolute inset-0 size-full object-cover opacity-55" />
              <span className="absolute inset-0 flex flex-col justify-center gap-3 px-6 text-[#f6f1e7]">
                <span className="text-[18px] font-semibold text-[#dde4ea] line-through">{t('ad.old')}</span>
                <span className="font-display text-[42px] font-extrabold leading-none text-[#ffcf02]">{t('ad.big')}</span>
                <span className="self-start rounded-full bg-[#f6f1e7] px-4 py-2 text-[14px] font-extrabold text-ink">▶ {t('ad.tap')}</span>
              </span>
            </button>
            <div className="flex justify-around border-t border-line p-2.5 text-[13px] text-muted"><span>{t('ad.like')}</span><span>{t('ad.comment')}</span><span>{t('ad.share')}</span></div>
          </article>
          <Link data-tour="skip" to="/hakbang" className="mx-auto mt-auto min-h-11 px-4 py-2 text-[13px] font-bold text-muted underline">{t('ad.skip')}</Link>
        </div>
      )}

      {stage === 'reel' && (
        <div className="relative flex flex-1 flex-col bg-black">
          <ReelFrames />
          <div className="flex items-center gap-3 bg-[#10263f] px-4 py-3 text-white">
            <img src={photo('mark-usapang.png')} alt="" className="size-9 shrink-0 rounded-full bg-white object-contain" />
            <p className="flex-1 text-[12.5px] leading-snug">{t('ad.short_src')}</p>
          </div>
          <button onClick={() => setStage('end')} className="pixel m-3 min-h-14 bg-[#ffb31a] text-[17px] font-extrabold text-[#14294a]">{t('ad.watch_cta')}</button>
        </div>
      )}

      {stage === 'end' && (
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

/** The Reel as stills from the Short (YouTube's cover and auto frames), since an embedded Short won't autoplay on phones. */
function ReelFrames() {
  const frames = ['oar2', 'hq1', 'hq2', 'hq3']
  const [f, setF] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setF(n => (n + 1) % frames.length), 1800)
    return () => window.clearInterval(id)
  }, [frames.length])
  return (
    <div className="relative min-h-[520px] flex-1 overflow-hidden" role="img" aria-label="Sir Vince: Smart tipid tips">
      {frames.map((k, i) => (
        <img key={k} src={`https://i.ytimg.com/vi/${SHORT}/${k}.jpg`} alt="" className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${i === f ? 'opacity-100' : 'opacity-0'}`} />
      ))}
      {/* story-style progress bars */}
      <div className="absolute inset-x-3 top-3 flex gap-1">{frames.map((k, i) => <span key={k} className={`h-1 flex-1 rounded ${i <= f ? 'bg-white' : 'bg-white/35'}`} />)}</div>
    </div>
  )
}
