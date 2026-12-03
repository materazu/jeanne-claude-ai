import type { ReactNode } from 'react'
import { create } from 'zustand'
import { LANGUAGES } from '@/data'
import { isMobileNow } from '@/lib/mobile'

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export const now = () =>
  new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

export const ref = (prefix: string) =>
  `${prefix}-2026-${Math.floor(100000 + Math.random() * 899999)}`

export const hash = () =>
  Array.from({ length: 12 }, () => Math.floor(Math.random() * 16).toString(16)).join('')

export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ConfirmStep = {
  title: string
  body?: ReactNode
  icon?: 'warning' | 'info' | 'law' | 'success' | 'danger' | 'clock' | 'stamp'
  confirmLabel?: string
  cancelLabel?: string | null
  danger?: boolean
  /** A checkbox that must be ticked before confirming */
  checkbox?: string
  /** User must type this exact text */
  typeToConfirm?: string
  /** Mandatory reading time (seconds) before confirm is enabled */
  readingTime?: number
  /** Fake processing time (seconds) shown after confirm */
  processing?: number
  processingLabel?: string
  footnote?: string
  wide?: boolean
  onConfirm?: () => void
  onCancel?: () => void
}

export type ModalKind =
  | 'confirm'
  | 'consent'
  | 'cookieCustomize'
  | 'cookieReject'
  | 'dpia'
  | 'export'
  | 'erase'
  | 'governance'
  | 'legal'
  | 'invoice'
  | 'a11y'
  | 'help'
  | 'certificate'
  | 'modelCard'
  | 'footnotes'
  | 'vote'
  | 'break'
  | 'survey'
  | 'status'
  | 'redacted'
  | 'consultation'
  | 'legalReview'
  | 'scoreInfo'
  | 'langConfirm'

export type ModalEntry = { id: number; kind: ModalKind; props?: any }

export type View =
  | 'chat'
  | 'projects'
  | 'artifacts'
  | 'compliance'
  | 'audit'
  | 'carbon'
  | 'subsidies'

export type ReviewStep = { i: number; state: 'todo' | 'doing' | 'done' | 'warn' }

export type Message =
  | { id: number; role: 'user'; text: string; time: string; status: 'pending' | 'read' }
  | { id: number; role: 'pending'; time: string }
  | { id: number; role: 'disclosure'; time: string }
  | { id: number; role: 'assistant'; time: string; answer: number; word?: string }
  | { id: number; role: 'review'; time: string; steps: ReviewStep[]; ref: string }

export type ConvStatus = 'consent' | 'assessment' | 'highrisk' | 'consultation' | 'compliant' | 'dpia' | 'current'

export type Conversation = {
  id: string
  title: string
  time: string
  subtitle: string
  status: ConvStatus
}

export type AuditEntry = { id: number; time: string; action: string; article: string; hash: string }

type State = {
  view: View
  modals: ModalEntry[]
  audit: AuditEntry[]
  score: number
  promptsLeft: number
  consent: boolean
  consentId: string | null
  cookieBanner: boolean
  cookieShake: number
  consentToast: boolean
  consentShake: number
  consentReminders: number
  cards: { export: boolean; a11y: boolean }
  alertBanner: boolean
  alertVariant: number
  notifications: number
  /** Language selected in the picker */
  lang: string
  /** Language the interface is actually rendered in (EN until the user picks one) */
  uiLang: string
  messages: Message[]
  conversations: Conversation[]
  activeConv: string
  a11y: { fontScale: number; contrast: boolean; dyslexia: boolean; reduceMotion: boolean; grayscale: boolean }
  reviewing: boolean
  /** Phones must go through the degraded-experience gate first */
  mobileGate: boolean
  /** Off-canvas menus (mobile / narrow screens) */
  drawer: 'nav' | 'panel' | null
}

type Actions = {
  setView: (v: View) => void
  openModal: (kind: ModalKind, props?: any) => void
  closeModal: (id: number) => void
  closeAllModals: () => void
  confirm: (step: ConfirmStep) => void
  chain: (steps: ConfirmStep[], done?: () => void) => void
  log: (action: string, article?: string) => void
  bumpScore: (delta: number) => void
  set: (partial: Partial<State> | ((s: State) => Partial<State>)) => void
  setCard: (card: keyof State['cards'], v: boolean) => void
  addMessage: (m: Message) => void
  updateMessage: (id: number, patch: Partial<Message>) => void
}

/* ------------------------------------------------------------------ */
/* Initial language: URL prefix > stored choice > browser > English    */
/* ------------------------------------------------------------------ */

const SUPPORTED = LANGUAGES.map((l) => l.code)
const ok = (c?: string | null): c is string => !!c && SUPPORTED.includes(c)

function initialLang(): { lang: string; uiLang: string } {
  // /fr-en/... → picker "fr", interface "en" (the original mock-up URL)
  const m = location.pathname.match(/^\/([a-z]{2})-([a-z]{2})(\/|$)/)
  if (m && ok(m[2])) return { lang: ok(m[1]) ? m[1] : m[2], uiLang: m[2] }
  try {
    const stored = localStorage.getItem('jc.lang')
    if (ok(stored)) return { lang: stored, uiLang: stored }
  } catch {
    /* storage unavailable */
  }
  for (const l of navigator.languages ?? [navigator.language]) {
    const c = l.slice(0, 2).toLowerCase()
    if (ok(c)) return { lang: c, uiLang: c }
  }
  return { lang: 'en', uiLang: 'en' }
}

let modalId = 1
let auditId = 1
let msgId = 100

export const nextMsgId = () => ++msgId

const initialAudit: AuditEntry[] = [
  { id: auditId++, time: '09:10', action: 'Session opened (cookie wall displayed)', article: 'ePrivacy Dir. 2002/58/EC Art. 5(3)', hash: hash() },
  { id: auditId++, time: '09:10', action: 'AI disclosure delivered in 24 languages', article: 'AI Act Art. 50(1)', hash: hash() },
  { id: auditId++, time: '09:11', action: 'Prompt received: "Hello, can you help me write an email?"', article: 'GDPR Art. 6(1)(a)', hash: hash() },
  { id: auditId++, time: '09:11', action: 'Prompt forwarded to CNIL, BfDI, AEPD, Garante', article: 'GDPR Art. 60', hash: hash() },
  { id: auditId++, time: '09:11', action: 'Response generation blocked (ethics committee)', article: 'AI Act Art. 27(3)', hash: hash() },
]

export const useEU = create<State & Actions>()((set, get) => ({
  view: 'chat',
  modals: [],
  audit: initialAudit,
  score: 98,
  promptsLeft: 3,
  consent: false,
  consentId: null,
  cookieBanner: false,
  cookieShake: 0,
  consentToast: false,
  consentShake: 0,
  consentReminders: 0,
  cards: { export: false, a11y: false },
  alertBanner: true,
  alertVariant: 0,
  notifications: 27,
  ...initialLang(),
  reviewing: false,
  mobileGate: isMobileNow(),
  drawer: null,
  activeConv: 'current',
  messages: [
    { id: 1, role: 'user', text: 'Hello, can you help me write an email?', time: '09:11', status: 'read' },
    { id: 2, role: 'pending', time: '09:11' },
    { id: 3, role: 'disclosure', time: '09:10' },
  ],
  conversations: [
    { id: 'croissants', title: 'Discussion about croissants', time: '09:12', subtitle: 'Awaiting moderation', status: 'consent' },
    { id: 'tax', title: 'Tax question', time: 'Yesterday', subtitle: 'Under legal review — Day 14/30', status: 'assessment' },
    { id: 'translate', title: 'Translate document', time: '2d ago', subtitle: 'Pending DPO approval', status: 'highrisk' },
    { id: 'marketing', title: 'Marketing strategy', time: '3d ago', subtitle: 'Under consultation with EDPS', status: 'consultation' },
    { id: 'pdf', title: 'Summarize PDF', time: '4d ago', subtitle: 'Completed', status: 'compliant' },
  ],
  a11y: { fontScale: 100, contrast: false, dyslexia: false, reduceMotion: false, grayscale: false },

  setView: (view) => {
    set({ view, drawer: null })
    get().log(`Navigated to "${view}"`, 'DSA Art. 27 (recommender transparency)')
  },
  openModal: (kind, props) => set((s) => ({ modals: [...s.modals, { id: modalId++, kind, props }], drawer: null })),
  closeModal: (id) => set((s) => ({ modals: s.modals.filter((m) => m.id !== id) })),
  closeAllModals: () => set({ modals: [] }),
  confirm: (step) => {
    get().log(`Notice displayed: ${step.title}`, 'GDPR Art. 12 (transparent information)')
    get().openModal('confirm', step)
  },
  chain: (steps, done) => {
    const [first, ...rest] = steps
    if (!first) return done?.()
    get().confirm({
      ...first,
      onConfirm: () => {
        first.onConfirm?.()
        setTimeout(() => get().chain(rest, done), 180)
      },
    })
  },
  log: (action, article = 'GDPR Art. 30 (records of processing)') =>
    set((s) => ({
      audit: [{ id: auditId++, time: now(), action, article, hash: hash() }, ...s.audit].slice(0, 400),
    })),
  bumpScore: (delta) => set((s) => ({ score: Math.max(41, Math.min(99.4, +(s.score + delta).toFixed(1))) })),
  set: (partial) => set(partial as any),
  setCard: (card, v) => set((s) => ({ cards: { ...s.cards, [card]: v } })),
  addMessage: (m) => set((s) => ({ messages: [...s.messages, m] })),
  updateMessage: (id, patch) =>
    set((s) => ({ messages: s.messages.map((m) => (m.id === id ? ({ ...m, ...patch } as Message) : m)) })),
}))

/** Imperative access outside React */
export const eu = () => useEU.getState()
