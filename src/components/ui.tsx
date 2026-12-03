import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ComponentType, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bell, BookOpen, Check, ChevronLeft, ChevronRight, Lock, Menu, MessageCircle, RotateCcw, Sprout, X, Image as ImageIcon, type LucideProps, Mic, Footprints, Award, Share2, Tv } from 'lucide-react'
import { copyText, DEMOS, demoOf, opened, treeStage, useDemo, useT, type Demo } from '../state'
import { photos, type PhotoSlot } from '../data/photos'

/* ---------- Programme colours (from each logo) and section headings ---------- */

/** One colour per programme, so people learn which is which: blue, red, green. */
export const THEME = {
  usapang: { solid: 'bg-[#274b7f] text-white', heading: 'bg-[#274b7f] text-white' },
  kanegosyo: { solid: 'bg-[#d4161d] text-white', heading: 'bg-[#d4161d] text-white' },
  kasosyo: { solid: 'bg-[#2e7d32] text-white', heading: 'bg-[#2e7d32] text-white' },
  sedpi: { solid: 'bg-teal-deep text-white', heading: 'bg-teal-deep text-white' },
} as const

/** A solid colour block, so a new section can't be missed. */
export function Heading({ children, tone = 'sedpi', right }: { children: ReactNode; tone?: keyof typeof THEME; right?: ReactNode }) {
  return (
    <div className={`pixel flex min-h-14 items-center justify-between gap-2 px-4 py-2.5 ${THEME[tone].heading}`}>
      <h2 className="font-display text-[22px] font-extrabold leading-tight">{children}</h2>
      {right}
    </div>
  )
}

/* ---------- Layout ---------- */

/** Phone-width column. On desktop it sits centred on a quiet backdrop. */
/** The bottom tabs, left to right. Swiping moves one tab along this row. */
export const TABS = ['/app', '/app/kwento', '/hakbang', '/learn', '/talks'] as const
// which way the next tab slides in: 1 from the right, -1 from the left, 0 no slide (set just before navigating)
let slide = 0
function aim(to: string) {
  const from = TABS.indexOf(location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ''), '') as (typeof TABS)[number])
  const next = TABS.indexOf(to as (typeof TABS)[number])
  slide = from < 0 || next < 0 || from === next ? 0 : Math.sign(next - from)
}

export function Screen({ children, className = '', bare }: { children: ReactNode; className?: string; bare?: boolean }) {
  const nav = useNavigate()
  const start = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const [dir] = useState(() => { const d = slide; slide = 0; return d })
  const here = TABS.indexOf(useLocation().pathname as (typeof TABS)[number])
  // a sideways swipe anywhere on a tab page moves to the neighbouring tab (Home's island strip keeps its own swipe)
  const swipe = (x: number, y: number) => {
    if (!start.current || here < 0) return
    const dx = x - start.current.x, dy = y - start.current.y
    start.current = null
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    const to = TABS[here + (dx < 0 ? 1 : -1)]
    if (to) { swiped.current = true; aim(to); nav(to) }
  }
  return (
    <div
      data-tour-frame
      className={`relative mx-auto flex min-h-dvh w-full max-w-[430px] touch-pan-y flex-col overflow-x-clip sky shadow-[0_0_0_1px_rgba(0,0,0,.04)] ${bare ? '[--tabs:0px]' : ''} ${className}`}
      onPointerDown={e => { start.current = { x: e.clientX, y: e.clientY } }}
      onPointerUp={e => swipe(e.clientX, e.clientY)}
      onPointerCancel={() => { start.current = null }}
      // a swipe that ends on a button must not also press it
      onClickCapture={e => { if (swiped.current) { swiped.current = false; e.preventDefault(); e.stopPropagation() } }}
    >
      <div className={`flex flex-1 flex-col ${dir > 0 ? 'slide-r' : dir < 0 ? 'slide-l' : ''}`}>{children}</div>
      {!bare && <TabBar />}
    </div>
  )
}

/**
 * Game window for the flows (lesson, quiz, sign-up, first JVS): the sky behind, the page inside a framed panel
 * that pops in, a navy title bar, and a red X back to Home. Same props as TopBar.
 */
export function GameScreen({ children, title, back, right, close = '/learn' }: { children: ReactNode; title?: ReactNode; back?: string | true; right?: ReactNode; close?: string }) {
  const nav = useNavigate()
  const { t } = useT()
  return (
    <div data-tour-frame className="arena-bg relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col">
      <TopBar />
      <div className="flex flex-1 flex-col px-2.5 pb-3 pt-4">
        <div className="window pixel relative flex flex-1 flex-col bg-paper">
          <div className="sticky top-14 z-20 flex min-h-14 items-center gap-1 border-b-[3px] border-black bg-[#10263f] py-1 pl-1 pr-12 text-white">
            {back && (
              <button aria-label={t('ui.back')} onClick={() => (back === true ? nav(-1) : nav(back))} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/15">
                <ChevronLeft size={22} />
              </button>
            )}
            <div className={`min-w-0 flex-1 line-clamp-2 text-[16px] font-extrabold leading-tight ${back ? '' : 'pl-3'}`}>{title}</div>
            {right}
            {/* the red X rides along with the title bar, so it never scrolls away */}
            <button onClick={() => nav(close)} aria-label={t('arena.close')} className="pixel absolute -right-2 -top-2.5 z-40 grid size-11 place-items-center bg-[#e8402e] text-white active:translate-y-0.5">
              <X size={24} strokeWidth={3.5} />
            </button>
          </div>
          <div className="flex flex-1 flex-col">{children}</div>
        </div>
      </div>
      <TabBar />
    </div>
  )
}

export function TopBar({ title, back, right }: { title?: ReactNode; back?: string | true; right?: ReactNode }) {
  const nav = useNavigate()
  const { t } = useT()
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1 bg-[#10263f] px-2 text-white">
      {back ? (
        <button
          aria-label={t('ui.back')}
          onClick={() => (back === true ? nav(-1) : nav(back))}
          className="grid size-11 place-items-center rounded-full hover:bg-white/15"
        >
          <ChevronLeft size={22} />
        </button>
      ) : (
        <Wordmark />
      )}
      <div className="min-w-0 flex-1 line-clamp-2 text-[15px] font-semibold leading-tight">{title}</div>
      {right ?? (
        <>
          <button aria-label={t('dashboard.notifications')} className="relative grid size-11 shrink-0 place-items-center rounded-full">
            <Bell size={20} />
            <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full border-2 border-[#10263f] bg-[#ffcf02]" />
          </button>
          <SettingsLink />
        </>
      )}
    </header>
  )
}

/** The big coloured header at the top of each programme tab: title, one line, progress, and the main button. */
export function ProgramHeader({ colour, title, sub, value, label, to, action }: { colour: string; title: ReactNode; sub: ReactNode; value?: number; label: ReactNode; to: string; action: ReactNode }) {
  return (
    <section className={`${colour} px-5 pb-5 pt-5 text-white`}>
      <h1 className="text-[28px] font-extrabold leading-tight">{title}</h1>
      <p className="mt-1 text-[14px] leading-snug text-white/80">{sub}</p>
      {value !== undefined && (
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}>
          <div className="h-full rounded-full bg-mangga" style={{ width: `${value * 100}%` }} />
        </div>
      )}
      <p className={`mb-3 text-[12.5px] font-semibold text-mangga ${value !== undefined ? 'mt-1.5' : 'mt-3'}`}>{label}</p>
      <LinkButton to={to} full>{action}</LinkButton>
    </section>
  )
}

/** SEDPI logo (from sedpi.com). Links home. */
// dark: the logo's own colours, for light backgrounds (the laptop page beside the phone)
export function Wordmark({ dark }: { dark?: boolean }) {
  const { t } = useT()
  return (
    <Link to="/hakbang" className="flex h-11 items-center px-2" aria-label={t('ui.sedpi_home')}>
      <img src={`${import.meta.env.BASE_URL}photos/sedpi-logo.png`} alt="SEDPI" className={`h-7 w-auto ${dark ? '' : 'brightness-0 invert'}`} />
    </Link>
  )
}

/** Pick which moment of the journey the pitch shows. */
export function DemoPicker() {
  const { t } = useT()
  const { state, set } = useDemo()
  const now = demoOf(state)
  return (
    <div role="radiogroup" className="grid gap-2">
      {(Object.keys(DEMOS) as Demo[]).map(d => (
        <button key={d} role="radio" aria-checked={now === d} onClick={() => set(DEMOS[d] as Partial<typeof state>)}
          className={`pixel flex min-h-11 items-center gap-2 px-3 text-left text-[13.5px] font-bold ${now === d ? 'bg-[#10263f] text-white' : 'bg-white'}`}>
          <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${now === d ? 'border-[#ffcf02] bg-[#ffcf02] text-ink' : 'border-ink/40'}`}>{now === d && <Check size={12} strokeWidth={3.5} />}</span>
          {t(`arena.demo_${d}`)}
        </button>
      ))}
    </div>
  )
}

/** Menu button (three lines): a panel slides in from the right with language, links and the pitch switches. */
export function SettingsLink() {
  const { t } = useT()
  const { state, set, reset, toast } = useDemo()
  const [open, setOpen] = useState(false)
  const links = [
    { to: '/app/ako', label: t('ui.tab_me'), logo: 'mark-me.svg' },
    { to: '/aralin', label: 'Usapang Pera', logo: 'mark-usapang.png' },
    { to: '/app/kwento', label: 'KaNegosyo', logo: 'mark-kanegosyo.png' },
    { to: '/app', label: 'KaSosyo', logo: 'mark-kasosyo.png' },
  ]
  return (
    <>
      <button onClick={() => setOpen(true)} aria-label={t('arena.menu')} aria-expanded={open} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/15">
        <Menu size={26} strokeWidth={2.6} />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 text-ink" role="dialog" aria-modal="true" aria-label={t('arena.menu')}>
          <button aria-label={t('arena.close')} onClick={() => setOpen(false)} className="fade absolute inset-0 bg-[#0a1a2e]/60" />
          <nav className="drawer pixel absolute inset-y-0 right-0 flex w-[min(80%,320px)] flex-col gap-4 overflow-y-auto rounded-r-none border-r-0 bg-[#e4eff8] pb-6">
            <div className="flex items-center justify-between bg-[#10263f] py-2 pl-4 pr-2 text-white">
              <span className="text-[18px] font-extrabold">{t('arena.menu')}</span>
              <button onClick={() => setOpen(false)} aria-label={t('arena.close')} className="pixel grid size-10 place-items-center bg-[#e8402e]"><X size={22} strokeWidth={3.5} /></button>
            </div>
            <div className="px-4">
              <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">{t('arena.language')}</p>
              <LangToggle />
            </div>
            <ul className="grid gap-2 px-4">
              {links.map(l => (
                <li key={l.to}>
                  <Link to={l.to} onClick={() => setOpen(false)} className="pixel flex min-h-12 items-center gap-3 bg-white px-3 text-[15px] font-bold">
                    <img src={`${import.meta.env.BASE_URL}photos/${l.logo}`} alt="" className="h-7 w-9 object-contain" />
                    <span className="flex-1">{l.label}</span>
                    <ChevronRight size={18} />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="px-4">
              <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">{t('arena.pitch')}</p>
              <DemoPicker />
              <button onClick={() => { reset(); setOpen(false); toast(t('settings.reset_done')) }} className="mt-3 flex min-h-11 items-center gap-2 text-[13.5px] font-semibold text-muted underline underline-offset-4">
                <RotateCcw size={16} /> {t('settings.reset')}
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}

/** Bottom tabs, on every screen, Home in the middle. KaSosyo stays locked until the person is a member. */
export function TabBar() {
  const { t } = useT()
  const { state } = useDemo()
  const tabs: { to: string; label: string; logo?: string; icon?: typeof Mic; end: boolean; locked?: boolean; live?: boolean }[] = [
    { to: TABS[0], label: t('side.tab_kasosyo'), logo: 'mark-kasosyo.png', end: true, locked: !opened(state) },
    { to: TABS[1], label: t('side.tab_kanegosyo'), logo: 'mark-kanegosyo.png', end: true },
    { to: TABS[2], label: t('ui.tab_home'), logo: 'mark-home.svg', end: true },
    { to: TABS[3], label: 'Usapang Pera', logo: 'mark-usapang.png', end: false },
    { to: TABS[4], label: t('side.tab_live'), icon: Tv, end: true, live: true },
  ]
  return (
    <nav data-tour="tabs" className="sticky bottom-0 z-20 mt-auto grid h-[63px] box-content grid-cols-5 bg-[#10263f] pb-[env(safe-area-inset-bottom)]" aria-label="Main">
      {tabs.map((tab, i) => (
        <NavLink key={tab.to} to={tab.to} end={tab.end} onClick={() => aim(tab.to)}
          className={({ isActive }) => `flex flex-col items-center justify-end gap-0.5 border-r border-white/10 pb-1.5 text-[10.5px] font-bold leading-tight ${isActive ? 'bg-[#2470a8] text-white' : 'text-white/75'}`}>
          {({ isActive }) => (<>
            <span className={`transition-transform duration-300 ${isActive ? '-translate-y-2 scale-[1.3]' : ''}`}>
              <span className="bob relative grid h-8 w-12 place-items-center" style={{ animationDelay: `${i * 0.25}s` }}>
                {tab.icon ? <span className="relative"><tab.icon size={28} strokeWidth={2.2} className="text-white" />{tab.live && <span className="absolute -right-3 -top-1.5 rounded bg-[#dc2626] px-1 text-[8.5px] font-extrabold leading-tight text-white ring-2 ring-[#10263f]">LIVE</span>}</span> : <img src={`${import.meta.env.BASE_URL}photos/${tab.logo}`} alt="" className={`h-[30px] w-auto ${tab.locked ? 'opacity-80 grayscale brightness-150' : ''}`} />}
                {tab.locked && <Lock size={13} strokeWidth={2.6} className="absolute -bottom-0.5 right-0 rounded-full bg-ink p-0.5 text-white" />}
              </span>
            </span>
            {tab.label}
          </>)}
        </NavLink>
      ))}
    </nav>
  )
}

/** Taglish / English switch. Lives in every header. */
export function LangToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useT()
  return (
    <div role="group" aria-label="Language / Wika" className={`flex h-8 shrink-0 items-center rounded-full border border-line bg-card p-0.5 text-[12px] font-bold ${className}`}>
      {(['tl', 'en'] as const).map(l => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`relative h-full rounded-full px-2.5 transition after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] ${lang === l ? 'bg-teal text-white' : 'text-muted'}`}
        >
          {l === 'tl' ? 'Taglish' : 'English'}
        </button>
      ))}
    </div>
  )
}

/** First open only: asks Taglish or English before anything else (sits above Sir Vince's guide). */
export function LangPicker() {
  const { state, set } = useDemo()
  if (state.langPicked) return null
  const q = copyText('settings.pick_language')
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#0a1a2e]/80 p-6" role="dialog" aria-modal="true" aria-label={`${q.tl} / ${q.en}`}>
      <div className="pixel w-full max-w-[340px] bg-white p-5 text-center text-ink">
        <p className="text-[20px] font-extrabold leading-tight">{q.tl}</p>
        <p className="mt-1 text-[15px] font-semibold text-muted">{q.en}</p>
        <div className="mt-5 grid gap-3">
          {(['tl', 'en'] as const).map(l => (
            <button key={l} onClick={() => set({ lang: l, langPicked: true })}
              className="pixel flex min-h-12 items-center justify-center bg-[#ffb31a] text-[17px] font-extrabold text-[#14294a] active:translate-y-0.5">
              {l === 'tl' ? 'Taglish' : 'English'}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** A real photo from SEDPI if public/photos/<file> exists, otherwise a labelled placeholder (`quiet` drops the label when overlays would cover it). */
export function Photo({ slot, className = '', children, compact, quiet, fallback }: { slot: PhotoSlot; className?: string; children?: ReactNode; compact?: boolean; quiet?: boolean; fallback?: ReactNode }) {
  const { tx, t } = useT()
  const p = photos[slot]
  const [ok, setOk] = useState<boolean | null>(null)
  return (
    <div className={`relative overflow-hidden bg-placeholder ${className}`}>
      {ok !== false && (
        <img
          src={`${import.meta.env.BASE_URL}photos/${p.file}`}
          alt={tx(p.alt)}
          loading="lazy"
          decoding="async"
          onLoad={() => setOk(true)}
          onError={() => setOk(false)}
          style={{ objectPosition: p.pos }}
          className={`absolute inset-0 size-full object-cover ${ok ? '' : 'opacity-0'}`}
        />
      )}
      {!ok && fallback}
      {!ok && !quiet && !fallback && (
        <div className="absolute inset-0 grid place-items-center bg-[repeating-linear-gradient(135deg,transparent_0_10px,rgba(0,0,0,.025)_10px_20px)] p-2 text-center">
          <span className="flex flex-col items-center gap-1 text-muted">
            <ImageIcon size={compact ? 16 : 20} aria-hidden />
            {!compact && <span className="text-[11.5px] leading-tight">{tx(p.alt)}</span>}
          </span>
        </div>
      )}
      {children}
    </div>
  )
}

/* ---------- Buttons ---------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'accent'; full?: boolean }

const btnBase = 'inline-flex min-h-12 items-center justify-center gap-2 px-5 text-[15px] font-extrabold transition active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45'
const btnVariants = {
  primary: 'pixel bg-[#f8961d] text-[#14294a]',
  accent: 'pixel bg-[#ffcf02] text-ink',
  secondary: 'pixel bg-white text-ink',
  ghost: 'text-teal underline-offset-4 hover:underline',
}

export function Button({ variant = 'primary', full, className = '', ...p }: BtnProps) {
  return <button className={`${btnBase} ${btnVariants[variant]} ${full ? 'w-full' : ''} ${className}`} {...p} />
}

export function LinkButton({ to, variant = 'primary', full, className = '', children }: { to: string; variant?: BtnProps['variant']; full?: boolean; className?: string; children: ReactNode }) {
  return <Link to={to} className={`${btnBase} ${btnVariants[variant]} ${full ? 'w-full' : ''} ${className}`}>{children}</Link>
}

/** Sticky bottom action bar: thumb reach on phones. */
export function StickyBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-(--tabs) z-20 mt-auto border-t border-line/70 bg-paper/95 px-4 pb-3 pt-3 backdrop-blur">
      {children}
    </div>
  )
}

/* ---------- Content bits ---------- */

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`pixel bg-card p-4 ${className}`}>{children}</div>
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`text-[12px] font-semibold uppercase tracking-[.08em] text-muted ${className}`}>{children}</p>
}

/** Grey labelled box for anything SEDPI still has to supply. */
export function Placeholder({ label, className = '', icon = true }: { label: string; className?: string; icon?: boolean }) {
  return (
    <div className={`grid place-items-center rounded-2xl border border-dashed border-[#b9c0b8] bg-placeholder text-center text-[12px] font-medium text-muted ${className}`}>
      <span className="flex flex-col items-center gap-1 px-2">
        {icon && <ImageIcon size={18} aria-hidden />}
        {label}
      </span>
    </div>
  )
}

/** A detail SEDPI still has to confirm (listed in content/site.json → tbc); shown as ordinary text. */
export function TBC({ children }: { children: ReactNode }) {
  return <span>{children}</span>
}

export const SEXY = {
  S: { word: 'Secure', fil: 'Ligtas', plain: 'Safe', color: 'bg-sexy-s', text: 'text-sexy-s' },
  E: { word: 'Encashable', fil: 'Makukuha', plain: 'Withdrawable', color: 'bg-sexy-e', text: 'text-sexy-e' },
  X: { word: 'X-factor', fil: 'May epekto', plain: 'Impact', color: 'bg-sexy-x', text: 'text-sexy-x' },
  Y: { word: 'Yield', fil: 'Kita', plain: 'Returns', color: 'bg-sexy-y', text: 'text-sexy-y' },
} as const
export type SexyLetter = keyof typeof SEXY

export function SexyBadge({ letter, size = 'md' }: { letter: SexyLetter; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'sm' ? 'size-7 text-[13px]' : size === 'lg' ? 'size-12 text-[22px]' : 'size-9 text-[16px]'
  return (
    <span aria-label={SEXY[letter].word} className={`grid shrink-0 place-items-center rounded-lg border-2 border-black font-display font-extrabold text-white ${SEXY[letter].color} ${s}`}>
      {letter}
    </span>
  )
}

/** A big icon on a tinted tile: the house style for explainer visuals. */
export function IconScene({ icon: Icon, tint = 'bg-teal-tint', fg = 'text-teal', className = '', accent }: { icon: ComponentType<LucideProps>; tint?: string; fg?: string; className?: string; accent?: ComponentType<LucideProps> }) {
  const Accent = accent
  return (
    <div className={`relative grid place-items-center overflow-hidden rounded-3xl ${tint} ${className}`} aria-hidden>
      <span className="stone absolute -left-6 -top-8 size-28 bg-white/35" />
      <span className="stone absolute -bottom-10 -right-4 size-32 bg-white/25" />
      <Icon className={`relative ${fg}`} size={64} strokeWidth={1.5} />
      {Accent && (
        <span className="absolute bottom-4 right-[calc(50%-58px)] grid size-11 place-items-center rounded-full bg-white shadow-sm">
          <Accent className={fg} size={22} strokeWidth={2} />
        </span>
      )}
    </div>
  )
}

/* ---------- Stepping stones: the "hakbang" signature ---------- */

export function Stones({ steps, current, done, compact }: { steps: string[]; current: number; done: (i: number) => boolean; compact?: boolean }) {
  const size = compact ? 'size-8 text-[13px]' : 'size-11 text-[15px]'
  return (
    <ol className="relative flex items-start justify-between" aria-label="Mga hakbang">
      <span aria-hidden className={`absolute inset-x-[8%] border-t-2 border-dashed border-teal/30 ${compact ? 'top-4' : 'top-[22px]'}`} />
      {steps.map((label, i) => {
        const isDone = done(i)
        const isCur = i === current
        return (
          <li key={label} className="relative z-10 flex flex-1 flex-col items-center gap-1.5" aria-current={isCur ? 'step' : undefined}>
            <span
              className={`stone grid ${size} place-items-center font-display font-bold transition ${
                isDone ? 'bg-teal text-white' : isCur ? 'bg-mangga text-ink ring-4 ring-mangga/30' : 'border-2 border-teal/25 bg-paper text-muted'
              }`}
              style={{ transform: `rotate(${(i % 2 ? 1 : -1) * 8}deg)` }}
            >
              {isDone ? <Check size={compact ? 15 : 18} strokeWidth={3} /> : i + 1}
            </span>
            <span className={`text-center leading-tight ${compact ? 'text-[11px]' : 'text-[12px]'} ${isCur ? 'font-semibold text-ink' : 'text-muted'}`}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}

/* ---------- Bottom sheet ---------- */

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={e => e.stopPropagation()}
        className="rise max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] bg-paper px-4 pb-6 pt-3"
      >
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-line" />
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-[20px] font-bold">{title}</h2>
          <button aria-label="Close / Isara" onClick={onClose} className="grid size-11 place-items-center rounded-full hover:bg-teal-soft">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ---------- Messenger (fake link) ---------- */

export function useMessenger() {
  const { toast } = useDemo()
  const { t } = useT()
  return () => toast(t('ui.on_the_real_site_this_opens') + ' ' + t('tbc.messenger_link'))
}

/** Floating "Chat kay Zion" button for the sign-up wizard. Sits above the sticky bar. */
export function ChatFab({ bottom = 92 }: { bottom?: number }) {
  const [open, setOpen] = useState(false)
  const openMessenger = useMessenger()
  const { t } = useT()
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed z-30 flex min-h-12 items-center gap-2 rounded-full bg-ink py-1.5 pl-1.5 pr-3.5 max-[399px]:pr-1.5 text-left text-white shadow-lg"
        style={{ bottom: `calc(${bottom}px + var(--tabs))`, right: 'max(12px, calc(50vw - 215px + 12px))' }}
        aria-label={t('ui.questions_chat_with_zion')}
      >
        <span className="grid size-9 place-items-center rounded-full bg-mangga text-ink"><MessageCircle size={18} /></span>
        <span className="leading-tight max-[399px]:hidden">
          <span className="block text-[11px] text-white/75">{t('ui.questions')}</span>
          <span className="block text-[13px] font-semibold">{t('ui.chat_with_zion')}</span>
        </span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('ui.zion_will_answer_you')}>
        <div className="flex gap-3">
          <Photo slot="zion" compact className="size-16 shrink-0 rounded-full" />
          <p className="text-[15px] leading-relaxed text-muted">
            {t('ui.zion_is_sedpi_coops_member_relations')}
          </p>
        </div>
        <div className="mt-4 grid gap-2">
          <Button full onClick={() => { openMessenger(); setOpen(false) }}><MessageCircle size={18} /> {t('ui.message_zion')}</Button>
          <Button full variant="ghost" onClick={() => setOpen(false)}>{t('ui.maybe_later')}</Button>
        </div>
        <p className="mt-2 text-center text-[12px] text-muted">{t('ui.reply_hours')} <TBC>{t('tbc.office_hours')}</TBC></p>
      </Sheet>
    </>
  )
}

/* ---------- Choice chips (radio-like) ---------- */

export function ChoiceCard({ selected, onClick, children, className = '' }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`relative rounded-2xl border-2 p-3 text-left transition ${selected ? 'border-teal bg-teal-soft' : 'border-line bg-card hover:border-teal/40'} ${className}`}
    >
      {selected && (
        <span className="absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full bg-teal text-white"><Check size={14} strokeWidth={3} /></span>
      )}
      {children}
    </button>
  )
}

export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl border border-line bg-card p-3">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="peer sr-only" />
      <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border-2 transition peer-focus-visible:ring-4 peer-focus-visible:ring-mangga ${checked ? 'border-teal bg-teal text-white' : 'border-[#9aa7a1] bg-white'}`}>
        {checked && <Check size={15} strokeWidth={3} />}
      </span>
      <span className="text-[14.5px] leading-snug">{children}</span>
    </label>
  )
}

/** Copies a short share text for Messenger or Facebook and confirms it. Used at the end of every mission. */
export function ShareButton({ text, className = '' }: { text: string; className?: string }) {
  const { toast } = useDemo()
  const { t } = useT()
  return (
    <button onClick={() => { navigator.clipboard?.writeText(text); toast(t('hamon.copied')) }}
      className={`pixel inline-flex min-h-11 items-center justify-center gap-2 bg-[#ffb31a] px-4 text-[14px] font-extrabold text-[#14294a] ${className}`}>
      <Share2 size={16} /> {t('side.share')}
    </button>
  )
}
