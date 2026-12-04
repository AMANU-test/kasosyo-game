import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import QRCode from 'qrcode'
import { LayoutGrid, Smartphone } from 'lucide-react'
import { appUrl } from '../config'
import { KEY, useT, type CopyKey } from '../state'
import { LangPicker, LangToggle, Wordmark } from './ui'

const inFrame = window.self !== window.top
const PHONE_W = 390
const PHONE_H = 844
const BEZEL = 12

function useWide() {
  const q = '(min-width: 900px)'
  const [wide, setWide] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

/** Shrinks the phone to fit short laptop screens. */
function usePhoneScale() {
  const calc = () => Math.min(1, (window.innerHeight - 80) / (PHONE_H + BEZEL * 2))
  const [scale, setScale] = useState(calc)
  useEffect(() => {
    const on = () => setScale(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return scale
}

/**
 * On a phone, the site renders as-is. On a laptop, it renders inside one phone frame
 * with a QR code beside it, so a reviewer can see the mobile site or scan it.
 */
export function DesktopShell({ children }: { children: ReactNode }) {
  const wide = useWide()
  const { pathname, search } = useLocation()
  // the language question shows where the app itself runs, so on a laptop only inside the phone
  if (inFrame) return <><LangPicker />{children}</> // inside the laptop phone frame or a gallery frame: the page around it shows the label
  if (!wide || pathname.startsWith('/gallery')) return <><PrototypeLabel /><LangPicker />{children}</>
  return <><PrototypeLabel /><PhoneStage start={pathname + search} /></>
}

/** Always-visible notice that this is a class prototype (project rule). */
function PrototypeLabel() {
  const { t } = useT()
  return (
    // phones get the short one-line version, so the label takes less room
    <div role="note" className="bg-ink px-4 py-1 text-center text-[11px] font-semibold leading-snug text-white sm:py-1.5 sm:text-[11.5px]">
      <span className="sm:hidden">{t('desktopShell.prototype_label_short')}</span>
      <span className="hidden sm:inline">{t('desktopShell.prototype_label')}</span>
    </div>
  )
}

function PhoneStage({ start }: { start: string }) {
  const { t } = useT()
  const scale = usePhoneScale()
  const [src, setSrc] = useState(() => appUrl(start)) // navigation happens inside the phone; the step notes can move it
  const frame = useRef<HTMLIFrameElement>(null)
  const siteUrl = window.location.origin + appUrl('/')
  const isLocal = /^(localhost|127\.|\[::1\])/.test(window.location.hostname)
  const [qr, setQr] = useState('')
  useEffect(() => {
    QRCode.toString(siteUrl, { type: 'svg', margin: 0, color: { dark: '#152420', light: '#0000' } }).then(setQr)
  }, [siteUrl])

  const frameW = PHONE_W + BEZEL * 2
  const frameH = PHONE_H + BEZEL * 2

  return (
    <div className="flex min-h-[calc(100dvh-30px)] items-center justify-center gap-12 bg-[#efece5] px-10 py-6">
      <JourneyNotes frame={frame} go={to => setSrc(appUrl(to) + `#${Date.now()}`)} />
      <div style={{ width: frameW * scale, height: frameH * scale }} className="shrink-0">
        <div
          className="origin-top-left overflow-hidden rounded-[56px] bg-ink shadow-[0_30px_80px_-20px_rgba(31,93,102,.45)]"
          style={{ width: frameW, height: frameH, padding: BEZEL, transform: `scale(${scale})` }}
        >
          <iframe
            ref={frame}
            src={src}
            title="KaSosyo"
            className="block rounded-[44px] border-0 bg-paper"
            style={{ width: PHONE_W, height: PHONE_H }}
          />
        </div>
      </div>

      <aside className="max-w-[340px]">
        <Wordmark dark />
        <h1 className="mt-4 text-[34px] font-extrabold leading-[1.05]">Usapang Pera: Unang Hakbang</h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
          {t('desktopShell.a_mobile_first_kasosyo_site_try')}
        </p>

        <div className="mt-6 flex items-center gap-4 rounded-3xl bg-card p-4 shadow-sm">
          <div className="size-32 shrink-0" aria-label={t('desktopShell.qr_code_for_the_site')} role="img" dangerouslySetInnerHTML={{ __html: qr }} />
          <div>
            <p className="flex items-center gap-1.5 text-[14px] font-bold"><Smartphone size={16} /> {t('desktopShell.scan_with_your_camera')}</p>
            <p className="mt-1 break-all font-mono text-[11.5px] text-muted">{siteUrl.replace(/^https?:\/\//, '')}</p>
            {isLocal && (
              <p className="mt-2 text-[11.5px] leading-snug text-sexy-x">
                {t('desktopShell.this_is_localhost_so_the_qr')}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <LangToggle className="h-10 [&>button]:px-3.5 [&>button]:text-[13px]" />
          <a href={appUrl('/gallery')} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-teal/70 px-3.5 text-[13px] font-semibold text-teal">
            <LayoutGrid size={15} /> {t('desktopShell.all_screens')}
          </a>
        </div>
        <p className="mt-6 text-[12px] text-muted">MKTG 113 · Group 4 · {t('desktopShell.prototype_for')} SEDPI</p>
      </aside>
    </div>
  )
}

const JOURNEY: { title: CopyKey; note: CopyKey; to: string }[] = [
  { title: 'desktopShell.j1', note: 'desktopShell.j1n', to: '/ad' },
  { title: 'desktopShell.j2', note: 'desktopShell.j2n', to: '/scam' },
  { title: 'desktopShell.j3', note: 'desktopShell.j3n', to: '/hakbang' },
  { title: 'desktopShell.j4', note: 'desktopShell.j4n', to: '/hamon' },
]

/** Laptop only: a short note per journey step, left of the phone. The step on screen is highlighted. */
function JourneyNotes({ frame, go }: { frame: React.RefObject<HTMLIFrameElement | null>; go: (to: string) => void }) {
  const { t } = useT()
  const [at, setAt] = useState(-1)
  useEffect(() => {
    // the phone is same-origin, so read where it is and whether the challenge is finished
    const id = window.setInterval(() => {
      try {
        const path = frame.current?.contentWindow?.location.pathname.replace(appUrl('/').replace(/\/$/, ''), '') ?? ''
        const done = ['1-2', '1-3', '1-4', '2-1', '2-4', '1-5', '4-2'].every(l => (JSON.parse(localStorage.getItem(KEY) ?? '{}').lessonsDone ?? []).includes(l))
        setAt(path.startsWith('/ad') ? 0 : path.startsWith('/scam') ? 1 : /^\/(hakbang|learn|aralin|paksa|talks|hamon|progress)/.test(path) ? (done ? 3 : 2) : -1)
      } catch { /* frame not ready */ }
    }, 500)
    return () => window.clearInterval(id)
  }, [frame])
  return (
    <aside className="hidden max-w-[300px] xl:block">
      <h2 className="text-[20px] font-extrabold">{t('desktopShell.j_title')}</h2>
      <p className="mt-1 text-[13px] text-muted">{t('desktopShell.j_sub')}</p>
      <ol className="mt-4 grid gap-2.5">
        {JOURNEY.map((j, i) => (
          <li key={j.title}>
            <button onClick={() => go(j.to)} className={`w-full rounded-2xl border-2 p-3.5 text-left transition ${at === i ? 'border-[#f2b705] bg-[#fdeeb8]' : 'border-transparent bg-card hover:border-line'}`}>
              <span className="flex items-center gap-2">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-extrabold ${at === i ? 'bg-[#10263f] text-[#ffcf02]' : 'bg-[#10263f]/10 text-ink'}`}>{i + 1}</span>
                <span className="text-[14.5px] font-extrabold leading-tight">{t(j.title)}</span>
              </span>
              <span className="mt-1.5 block text-[12.5px] leading-snug text-muted">{t(j.note)}</span>
            </button>
          </li>
        ))}
      </ol>
    </aside>
  )
}
