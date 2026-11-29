import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowDownToLine, Bell, Eye, EyeOff, MessageCircle, ChevronRight, ExternalLink, FileText, House, Lock, MapPin, Plus, Quote, RefreshCw, Sprout, Sun, User,
} from 'lucide-react'
import { Button, Card, Heading, LinkButton, ChoiceCard, Eyebrow, LangToggle, Photo, Screen, SettingsLink, StickyBar, TBC, THEME, TopBar, Wordmark, useMessenger } from '../components/ui'
import { Badges } from './Hakbang'
import { Video } from './Course'
import type { PhotoSlot } from '../data/photos'
import { peso, treeStage, useDemo, useT, type CopyKey, type Txt } from '../state'
import { addMonths, termLabel } from './Invest'

function AppHeader() {
  const { t } = useT()
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-1 border-b border-line/70 bg-paper/95 px-2 backdrop-blur">
      <Wordmark />
      <span className="flex-1" />
      <button aria-label={t('dashboard.notifications')} className="relative grid size-11 place-items-center rounded-full">
        <Bell size={20} />
        <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full border-2 border-paper bg-sexy-y" />
      </button>
      <SettingsLink />
      <span className="sedpi-stripe absolute inset-x-0 -bottom-px h-1" aria-hidden />
    </header>
  )
}

/* ---------- F. Home ---------- */

/** What "My investments" shows before the person is a member. */
function Locked() {
  const { set } = useDemo()
  const { t } = useT()
  return (
    <Screen>
      <TopBar />
      <section className="flex flex-1 flex-col items-center justify-center px-8 py-10 text-center">
        <span className="stone grid size-24 place-items-center bg-[#2e7d32] text-white"><Lock size={40} /></span>
        <h1 className="mt-5 text-[24px] font-extrabold leading-tight">{t('locked.title')}</h1>
        <p className="mt-2 text-[14.5px] leading-snug text-muted">{t('locked.body')}</p>
        <div className="mt-6 grid w-full gap-2">
          <LinkButton to="/sumali" full>{t('locked.join')}</LinkButton>
          <LinkButton to="/aralin" variant="ghost" full>{t('locked.learn')}</LinkButton>
        </div>
        <button onClick={() => set({ journey: 'member' })} className="mt-3 min-h-11 text-[13px] font-semibold text-teal underline underline-offset-4">{t('locked.login')}</button>
      </section>
    </Screen>
  )
}

/** The investments tab. `?preview` shows the full sample dashboard (gallery and deck screenshots). */
export function AppHome() {
  const { state } = useDemo()
  const preview = new URLSearchParams(useLocation().search).has('preview')
  if (!preview && treeStage(state) < 3) return <Locked />
  return <Holdings fresh={!preview && !state.jvs} />
}

/** `fresh`: a member who has not invested yet only holds share capital. */
function Holdings({ fresh }: { fresh: boolean }) {
  const { state } = useDemo()
  const { t, tx, lang } = useT()
  const jvs = state.jvs ?? { goal: 'near', termMonths: 6, amount: 10000 }
  const holdings = [
    {
      name: 'JVS · Emergency fund', amount: jvs.amount,
      meta: `${termLabel(jvs.termMonths, lang)} · ${t('dashboard.ends')} ${addMonths(jvs.termMonths)}`,
      status: t('dashboard.active'), tone: 'bg-teal-tint text-teal',
    },
    {
      name: 'JVS · House repair', amount: 15000,
      meta: t('dashboard.1_year_ended_oct_15_2026'),
      status: t('dashboard.matured'), tone: 'bg-[#2e7d32] text-white', to: '/app/maturity',
    },
    {
      name: 'Share capital', amount: 1000,
      meta: t('dashboard.1_co_op_share_while_you'),
      status: 'Co-owner', tone: 'bg-placeholder text-muted',
    },
  ]
  const [hidden, setHidden] = useState(false)
  const openMessenger = useMessenger()
  const shown = fresh ? holdings.slice(-1) : holdings
  const total = shown.reduce((sum, h) => sum + h.amount, 0)
  const tiles = [
    { label: t('dashboard.quick_invest'), icon: Plus, to: '/invest' },
  ]
  return (
    <Screen>
      <AppHeader />
      <section className="px-5 pt-5">
        <p className="text-[14px] text-muted">{t('dashboard.good_day')}</p>
        <h1 className="text-[30px] font-extrabold leading-tight">Hi Bea</h1>
      </section>

      {/* E-wallet style balance card with quick actions */}
      <section className={`mx-4 mt-4 overflow-hidden rounded-3xl shadow-md ${THEME.kasosyo.solid}`}>
        <div className="p-5">
          <div className="flex items-center gap-1.5 text-[13px] font-semibold">
            {t('dashboard.total_in_kasosyo')}
            <button onClick={() => setHidden(h => !h)} aria-label={t(hidden ? 'dashboard.show_balance' : 'dashboard.hide_balance')} aria-pressed={hidden} className="grid size-11 place-items-center rounded-full -my-3">
              {hidden ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <p className="font-display text-[34px] font-extrabold leading-tight">{hidden ? '₱ ••••••' : peso(total)}</p>
        </div>
        <div className="grid grid-cols-2 bg-[#256a29] px-2 py-2">
          {tiles.map(x => (
            <Link key={x.to} to={x.to} className="flex min-h-16 flex-col items-center justify-center gap-1 text-[12px] font-semibold">
              <span className="grid size-9 place-items-center rounded-2xl bg-white text-[#2e7d32]"><x.icon size={18} /></span>{x.label}
            </Link>
          ))}
          <button onClick={openMessenger} className="flex min-h-16 flex-col items-center justify-center gap-1 text-[12px] font-semibold">
            <span className="grid size-9 place-items-center rounded-2xl bg-white text-[#2e7d32]"><MessageCircle size={18} /></span>{t('dashboard.quick_help')}
          </button>
        </div>
      </section>

      {fresh ? (
        <Link to="/invest" className="mx-4 mt-4 flex items-center gap-3 rounded-3xl border border-[#2e7d32]/30 bg-[#e3f1e4] p-4 text-ink">
          <span className="stone grid size-12 shrink-0 place-items-center bg-white/70"><Sprout size={22} /></span>
          <span className="flex-1">
            <span className="block font-display text-[17px] font-bold">{t('hakbang.plan_first_jvs')}</span>
            <span className="block text-[13.5px]">{t('hakbang.plan_first_jvs_desc')}</span>
          </span>
          <ChevronRight size={20} />
        </Link>
      ) : (
        <Link to="/app/maturity" className="mx-4 mt-4 flex items-center gap-3 rounded-3xl border border-[#2e7d32]/30 bg-[#e3f1e4] p-4 text-ink">
        <span className="stone grid size-12 shrink-0 place-items-center bg-white/70"><Sun size={22} /></span>
        <span className="flex-1">
          <span className="block font-display text-[17px] font-bold">{t('dashboard.your_money_is_awake')}</span>
          <span className="block text-[13.5px]">{t('dashboard.one_of_your_jvs_terms_has')}</span>
        </span>
        <ChevronRight size={20} />
      </Link>
      )}

      <section className="px-4 pt-6">
        <Heading tone="kasosyo">{t('dashboard.your_investments')}</Heading>
        <ul className="mt-2 grid gap-2">
          {shown.map(h => {
            const body = (
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-muted">{h.name}</p>
                  <p className="font-display text-[22px] font-bold">{peso(h.amount)}</p>
                  <p className="text-[12.5px] text-muted">{h.meta}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${h.tone}`}>{h.status}</span>
              </div>
            )
            return <li key={h.name}>{h.to ? <Link to={h.to}>{body}</Link> : body}</li>
          })}
        </ul>
      </section>

    </Screen>
  )
}

/* ---------- G. Kwento ---------- */

const stories = [
  { video: '3tuHx6yZlEM', title: 'dashboard.video1' },
  { video: '-s1o6LdN5IU', title: 'dashboard.video2' },
  { video: 'mwtleYBpgZs', title: 'dashboard.video3' },
] as const satisfies readonly { video: string; title: CopyKey }[]

export function Kwento() {
  const { state, toast } = useDemo()
  const { t, tx } = useT()
    return (
    <Screen>
      <AppHeader />
      <section className={`px-5 pb-5 pt-5 ${THEME.kanegosyo.solid}`}>
        <h1 className="text-[32px] font-extrabold leading-tight">{t('dashboard.stories')}</h1>
        <p className="mt-1 text-[14.5px] leading-relaxed text-white/90">{t('dashboard.where_kasosyo_members_pooled_savings_go')}</p>
      </section>

      <section className={`mx-4 mt-4 overflow-hidden rounded-3xl ${THEME.kanegosyo.solid}`}>
        <Photo slot="branch-opening" className="h-36" />
        <div className="p-5">
          <Eyebrow className="text-white/70">{t('dashboard.kanegosyo_numbers')}</Eyebrow>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div><p className="font-display text-[30px] font-extrabold text-[#ffcf02]">{t('dashboard.stat_partners')}</p><p className="text-[13px] text-white/85">{t('dashboard.stat_partners_label')}</p></div>
            <div><p className="font-display text-[30px] font-extrabold text-[#ffcf02]">{t('dashboard.stat_lent')}</p><p className="text-[13px] text-white/85">{t('dashboard.stat_lent_label')}</p></div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 px-4 pt-5">
        <Heading tone="kanegosyo">{t('dashboard.watch_their_stories')}</Heading>
        {stories.map(s => (
          <article key={s.video}>
            <Video id={s.video} title={t(s.title)} />
            <p className="mt-2 px-1 text-[14.5px] font-semibold leading-snug">{t(s.title)}</p>
          </article>
        ))}
      </section>

      <section className="px-4 pb-8 pt-4">
        <button onClick={() => toast(t('dashboard.opens_the_audited_financial_statements') + ' ' + t('tbc.audited_reports_link'))} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-4 text-left">
          <FileText size={20} className="shrink-0 text-teal" />
          <span className="flex-1">
            <span className="block text-[14.5px] font-semibold">Audited financial statements</span>
            <span className="block text-[12.5px] text-muted">{t('dashboard.sedpi_coops_transparency_reports')}</span>
          </span>
          <ExternalLink size={17} className="text-teal" />
        </button>
      </section>
    </Screen>
  )
}

/* ---------- H. Maturity ---------- */

type Choice = 'ituloy' | 'dagdagan' | 'withdraw'
const choices: { id: Choice; title: Txt; body: Txt; icon: typeof RefreshCw; cta: Txt; done: Txt }[] = [
  {
    id: 'ituloy', icon: RefreshCw,
    title: { tl: 'Ituloy', en: 'Continue' }, body: { tl: 'Parehong halaga, bagong term.', en: 'Same amount, new term.' },
    cta: { tl: 'Ituloy ang JVS', en: 'Continue my JVS' }, done: { tl: 'Naituloy na ang JVS mo.', en: 'Your JVS is continued.' },
  },
  {
    id: 'dagdagan', icon: Plus,
    title: { tl: 'Dagdagan', en: 'Top up' }, body: { tl: 'Magdagdag, saka ituloy.', en: 'Add more, then continue.' },
    cta: { tl: 'Dagdagan at ituloy', en: 'Top up and continue' }, done: { tl: 'Nadagdagan at naituloy ang JVS mo.', en: 'Your JVS is topped up and continued.' },
  },
  {
    id: 'withdraw', icon: ArrowDownToLine,
    title: { tl: 'I-withdraw', en: 'Withdraw' }, body: { tl: 'Kunin ang pera mo.', en: 'Take your money out.' },
    cta: { tl: 'I-withdraw', en: 'Withdraw' }, done: { tl: 'Naproseso na ang withdrawal request mo.', en: 'Your withdrawal request is in.' },
  },
]

export function Maturity() {
  const nav = useNavigate()
  const { t, tx, lang } = useT()
  const [choice, setChoice] = useState<Choice | null>(null)
  const [term, setTerm] = useState(12)
  const [add, setAdd] = useState('5,000')
  const [confirmed, setConfirmed] = useState(false)
  const picked = choices.find(c => c.id === choice)

  if (confirmed && picked) {
    return (
      <Screen>
        <TopBar back="/app" title="JVS · House repair" />
        <div className="rise flex-1 px-5 pt-10 text-center">
          <span className="stone mx-auto grid size-20 place-items-center bg-teal text-white"><picked.icon size={34} /></span>
          <h1 className="mt-5 text-[26px] font-extrabold leading-tight">{tx(picked.done)}</h1>
          <p className="mt-2 text-[14.5px] text-muted">
            {choice === 'withdraw'
              ? <>{t('dashboard.we_will_send_your_money')} <TBC>{t('tbc.processing_time')}</TBC></>
              : <>{t('dashboard.new_term')} {termLabel(term, lang)}, {t('dashboard.ending')} {addMonths(term)}.</>}
          </p>
          <p className="mt-3 text-[13px] text-muted">{t('dashboard.you_can_change_your_mind_before')} <TBC>{t('tbc.cutoff')}</TBC></p>
        </div>
        <StickyBar><Button full onClick={() => nav('/app')}>{t('dashboard.back_to_home')}</Button></StickyBar>
      </Screen>
    )
  }

  return (
    <Screen>
      <TopBar back="/app" title="JVS · House repair" />
      <section className="px-5 pt-6">
        <span className="stone grid size-14 -rotate-6 place-items-center bg-mangga text-ink"><Sun size={26} /></span>
        <h1 className="mt-4 text-[30px] font-extrabold leading-tight">{t('dashboard.your_money_is_awake')}</h1>
        <p className="mt-1 text-[15px] text-muted">{t('dashboard.your_jvs_term_has_ended')}</p>
      </section>

      <Card className="mx-4 mt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[13.5px] text-muted">{t('dashboard.jvs_amount')}</span>
          <span className="font-display text-[22px] font-bold">{peso(15000)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between text-[13.5px]">
          <span className="text-muted">Term</span><span>{t('dashboard.1_year_ended_oct_15_2026')}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2 text-[12.5px]">
          <span className="text-muted">{t('dashboard.returns')}</span><TBC>{t('tbc.actual_dividends')}</TBC>
        </div>
      </Card>

      <section className="px-4 pb-6 pt-6">
        <h2 className="px-1 text-[18px] font-bold">{t('dashboard.what_would_you_like_to_do')}</h2>
        <p className="px-1 text-[13.5px] text-muted">{t('dashboard.all_of_these_are_fine_it')}</p>
        <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label={t('dashboard.options')}>
          {choices.map(c => (
            <ChoiceCard key={c.id} selected={choice === c.id} onClick={() => setChoice(c.id)} className="flex min-h-[132px] flex-col items-start gap-2 p-3">
              <span className="grid size-10 place-items-center rounded-full bg-teal-tint text-teal"><c.icon size={19} /></span>
              <span className="text-[15.5px] font-bold">{tx(c.title)}</span>
              <span className="text-[12.5px] leading-snug text-muted">{tx(c.body)}</span>
            </ChoiceCard>
          ))}
        </div>

        {choice && (
          <div key={choice} className="rise mt-4 rounded-3xl border border-line bg-card p-4">
            {choice !== 'withdraw' ? (
              <>
                {choice === 'dagdagan' && (
                  <div className="mb-4">
                    <label htmlFor="add" className="text-[14px] font-semibold">{t('dashboard.how_much_will_you_add')}</label>
                    <div className="mt-1.5 flex items-center rounded-2xl border-2 border-line px-3 focus-within:border-teal">
                      <span className="font-semibold text-muted">₱</span>
                      <input id="add" inputMode="numeric" value={add} onChange={e => { const n = Number(e.target.value.replace(/\D/g, '')); setAdd(n ? n.toLocaleString('en-PH') : '') }} className="h-12 w-full bg-transparent px-2 text-[17px] font-semibold outline-none" />
                    </div>
                    <p className="mt-1 text-[12.5px] text-muted">{t('dashboard.new_total')} {peso(15000 + (Number(add.replace(/\D/g, '')) || 0))}</p>
                  </div>
                )}
                <p className="text-[14px] font-semibold">{t('dashboard.new_term_2')}</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[6, 12, 24].map(m => (
                    <button key={m} onClick={() => setTerm(m)} aria-pressed={term === m} className={`min-h-11 rounded-xl border-2 text-[14px] font-semibold ${term === m ? 'border-teal bg-teal text-white' : 'border-line'}`}>{termLabel(m, lang)}</button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-[14px] font-semibold">{t(`Saan ipapadala ang ${peso(15000)}?`, `Where should we send ${peso(15000)}?`)}</p>
                <div className="mt-2 rounded-2xl bg-placeholder p-3 text-[13px] text-muted">{t('tbc.withdrawal_channel')}</div>
                <p className="mt-2 text-[12.5px] text-muted">{t('dashboard.no_questions_no_hassle_its_your')}</p>
              </>
            )}
          </div>
        )}
      </section>

      <StickyBar>
        <Button full disabled={!picked} onClick={() => setConfirmed(true)}>{picked ? tx(picked.cta) : t('dashboard.choose_one')}</Button>
      </StickyBar>
    </Screen>
  )
}

export function Ako() {
  const { state, set, reset, toast } = useDemo()
  const { t, tx } = useT()
  return (
    <Screen>
      <AppHeader />
      <section className="px-5 pt-5">
        <h1 className="text-[28px] font-extrabold">{t('settings.title')}</h1>
        <Card className="mt-4 flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mangga font-display text-[20px] font-bold">B</span>
          <div className="min-w-0">
            <p className="text-[15px] font-semibold">{state.profile.name}</p>
            <p className="truncate text-[13.5px] text-muted">{state.profile.email}</p>
          </div>
        </Card>
      </section>

      <section className="px-4 pt-5">
        <Card>
          <p className="text-[15px] font-semibold">{t('settings.language')}</p>
          <p className="mt-0.5 text-[13px] text-muted">{t('settings.language_hint')}</p>
          <LangToggle className="mt-3 h-11 w-fit [&>button]:px-5 [&>button]:text-[14px]" />
        </Card>
      </section>

      <section className="px-4 pt-3">
        <Card>
          <p className="text-[15px] font-semibold">{t('settings.badges')}</p>
          <Badges />
        </Card>
      </section>

      <section className="grid gap-3 px-4 pt-3">
        <label className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-teal-tint text-teal"><MessageCircle size={20} /></span>
          <span className="flex-1">
            <span className="block text-[15px] font-semibold">{t('settings.reminders')}</span>
            <span className="block text-[13px] text-muted">{t('settings.reminders_desc')}</span>
          </span>
          <input type="checkbox" className="size-6 accent-teal" checked={state.messengerOptIn} onChange={e => set({ messengerOptIn: e.target.checked })} />
        </label>
      </section>

      {/* Pitch controls, kept out of the way at the bottom of settings */}
      <section className="px-4 pb-8 pt-6">
        <p className="px-1 text-[12px] font-bold uppercase tracking-wide text-muted">{t('settings.demo_title')}</p>
        <div className="mt-2 rounded-2xl border border-dashed border-line p-4">
          <p className="text-[13.5px] text-muted">{t('settings.demo_desc')}</p>
          <div role="radiogroup" className="mt-2 grid gap-2">
            {(['viewer', 'member'] as const).map(j => (
              <ChoiceCard key={j} selected={state.journey === j} onClick={() => set({ journey: j })} className="min-h-12">
                <span className="text-[14px] font-semibold">{t(j === 'viewer' ? 'settings.demo_viewer' : 'settings.demo_member')}</span>
              </ChoiceCard>
            ))}
          </div>
          <Button variant="ghost" full className="mt-2" onClick={() => { reset(); toast(t('settings.reset_done')) }}>{t('settings.reset')}</Button>
        </div>
      </section>
    </Screen>
  )
}
