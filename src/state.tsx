import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
// Site wording, copied from the project's content/site.json (scripts/copy-content.mjs).
import copy from './content/site.json'

export type Lang = 'tl' | 'en'

/** A piece of copy in both languages. */
export type Txt = { tl: string; en: string }

/** Everything the prototype remembers. No backend: it lives in localStorage. */
export type DemoState = {
  lang: Lang
  lessonsDone: string[]
  unitsPassed: string[]
  goal: { label: string; amount: number }
  streakWeeks: number
  chaptersDone: number[]
  profile: { name: string; email: string; mobile: string; sfi: boolean }
  agreed: boolean
  receipt: string | null
  messengerOptIn: boolean
  jvs: { goal: 'near' | 'medium' | 'far'; termMonths: number; amount: number } | null
  /** Pitch demo: a brand-new Usapang Pera viewer, or a member who joined but never invested. */
  journey: 'viewer' | 'member'
  /** Opened the SEDPI explainer from the tutorial island. */
  watched: boolean
  /** Saw the beginners' guide that opens on the first visit. */
  guided: boolean
  /** Islands whose guide has already been shown from the SEDPI first-steps buttons. */
  toured: string[]
  /** Chose Taglish or English on the first open. */
  langPicked: boolean
  /** Unang Hakbang Challenge: units whose ₱50 the player marked as set aside (a tally only, never money). */
  saved: string[]
  /** Talks the person said they will join (prototype only). */
  rsvp: string[]
}

export const KEY = 'kasosyo-game-v1'

export const initialState: DemoState = {
  lang: 'tl',
  lessonsDone: ['1-1'],
  unitsPassed: [],
  goal: { label: 'Emergency fund', amount: 30000 },
  streakWeeks: 3,
  chaptersDone: [0, 1],
  profile: { name: 'Beatriz Cruz', email: 'bea.cruz@example.com', mobile: '+639170000000', sfi: false },
  agreed: false,
  receipt: null,
  messengerOptIn: false,
  jvs: null,
  journey: 'viewer',
  watched: false,
  guided: false,
  toured: [],
  langPicked: false,
  saved: [],
  rsvp: [],
}

/** KaNegosyo and KaSosyo open after the challenge or after joining. */
/** Unang Hakbang's 7 lessons (see data/lms.ts); a day counts when its lesson is done, the small step is separate. */
export const DAY_LESSONS = ['1-2', '1-3', '1-4', '2-1', '2-4', '1-5', '4-2']
export const daysDone = (s: DemoState) => DAY_LESSONS.filter(l => s.lessonsDone.includes(l)).length
export const opened = (s: DemoState) => daysDone(s) >= 7 || treeStage(s) >= 3

/** Tree of Wisdom stage, 1 (seed) to 4 (tree): grows with lessons, joining and a first JVS. */
export function treeStage(s: DemoState): 1 | 2 | 3 | 4 {
  if (s.jvs) return 4
  if (s.journey === 'member' || (s.receipt && s.agreed)) return 3
  return s.lessonsDone.length >= 2 ? 2 : 1
}

const ALL_LESSONS = ['1-1', '1-2', '1-3', '1-4', '1-5', '2-1', '2-2', '2-3', '2-4', '3-1', '3-2', '3-3', '3-4', '4-1', '4-2', '4-3']
/** The four moments of Bea's journey, for showing the pitch. */
export const DEMOS = {
  viewer: { journey: 'viewer', lessonsDone: ['1-1'], unitsPassed: [], jvs: null, watched: false, saved: [] },
  learned: { journey: 'viewer', lessonsDone: ALL_LESSONS, unitsPassed: ['1', '2', '3', '4'], jvs: null, watched: true, saved: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'] },
  member: { journey: 'member', lessonsDone: ALL_LESSONS, unitsPassed: ['1', '2', '3', '4'], jvs: null, watched: true, saved: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'] },
  invested: { journey: 'member', lessonsDone: ALL_LESSONS, unitsPassed: ['1', '2', '3', '4'], jvs: { goal: 'near', termMonths: 6, amount: 10000 }, watched: true, saved: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'] },
} satisfies Record<string, Partial<DemoState>>
export type Demo = keyof typeof DEMOS
export function demoOf(s: DemoState): Demo {
  if (s.jvs) return 'invested'
  if (s.journey === 'member') return 'member'
  return s.lessonsDone.length >= ALL_LESSONS.length ? 'learned' : 'viewer'
}

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initialState, ...JSON.parse(raw) }
  } catch { /* storage unavailable: use defaults */ }
  return initialState
}

type Ctx = {
  state: DemoState
  set: (patch: Partial<DemoState> | ((s: DemoState) => Partial<DemoState>)) => void
  reset: () => void
  toast: (msg: string) => void
}

const StateContext = createContext<Ctx | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(load)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'fil'
  }, [state])

  // Keep every open tab (and every gallery frame) in sync, e.g. when the language changes.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) setState(load()) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const set: Ctx['set'] = useCallback(patch => {
    setState(s => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }))
  }, [])

  // langPicked resets too, so the language question comes back like a fresh start
  const reset = useCallback(() => setState(s => ({ ...initialState, lang: s.lang })), [])

  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToastMsg(null), 2800)
  }, [])

  return (
    <StateContext.Provider value={{ state, set, reset, toast }}>
      {children}
      {toastMsg && (
        <div role="status" className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
          <div className="rise max-w-[358px] rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg">
            {toastMsg}
          </div>
        </div>
      )}
    </StateContext.Provider>
  )
}

export function useDemo() {
  const ctx = useContext(StateContext)
  if (!ctx) throw new Error('useDemo outside DemoProvider')
  return ctx
}

export const peso = (n: number) => '₱' + n.toLocaleString('en-PH')

type Copy = typeof copy
/** A key into site.json, such as 'landing.take_the_first_step'. Unknown keys fail the build. */
export type CopyKey = { [G in keyof Copy]: `${G & string}.${keyof Copy[G] & string}` }[keyof Copy]

export function copyText(key: CopyKey): Txt {
  const [group, name] = key.split('.') as [keyof Copy, string]
  return (copy[group] as Record<string, Txt>)[name]
}

/**
 * Language helpers: t('screen.key') reads site.json; t(tl, en) picks between two values
 * (only for wording built from live numbers); tx({ tl, en }) picks from a pair.
 */
export function useT() {
  const { state, set } = useDemo()
  const en = state.lang === 'en'
  function t(key: CopyKey): string
  function t<T>(tl: T, eng: T): T
  function t(...args: unknown[]) {
    if (args.length === 1) { const x = copyText(args[0] as CopyKey); return en ? x.en : x.tl }
    return en ? args[1] : args[0]
  }
  return {
    lang: state.lang,
    setLang: (lang: Lang) => set({ lang }),
    t,
    tx: (x: Txt) => (en ? x.en : x.tl),
  }
}
