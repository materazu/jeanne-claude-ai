import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { ChatView, AlertBanner } from '@/components/eu/ChatView'
import { CookieBanner, Footer, showCookieBanner } from '@/components/eu/CookieBanner'
import { ComplianceBar, Header } from '@/components/eu/Header'
import { FloatingCards, RightPanel } from '@/components/eu/RightPanel'
import { NAV, Sidebar } from '@/components/eu/Sidebar'
import { provisionalNotice, provisionalReminder } from '@/components/eu/LanguageMenu'
import { Drawer, MobileGate, MobileRibbon } from '@/components/eu/MobileGate'
import { isProvisional } from '@/data'
import { translate, useT } from '@/i18n'
import { isMobileNow } from '@/lib/mobile'
import { cn } from '@/lib/utils'
import { ModalHost } from '@/components/modals/ModalHost'
import { ArtifactsView, AuditView, CarbonView, ComplianceView, ProjectsView, SubsidiesView } from '@/components/views/Views'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { eu, pick, useEU, type View } from '@/store'

const PATHS: Record<View, string> = {
  chat: '/chat/conversation-pending-review-7842',
  projects: '/projects/frozen',
  artifacts: '/artifacts/redacted',
  compliance: '/compliance-center',
  audit: '/audit-log',
  carbon: '/carbon-footprint',
  subsidies: '/subsidies/horizon-europe',
}
const stripLang = (p: string) => p.replace(/^\/[a-z]{2}-[a-z]{2}(?=\/|$)/, '')
const viewFromPath = (p: string) => (Object.entries(PATHS).find(([, path]) => path === stripLang(p))?.[0] as View | undefined) ?? 'chat'

/** Random interruptions — the infernal loop never stops */
const INTERRUPTIONS = [
  () => eu().openModal('break'),
  () => eu().openModal('survey'),
  () => eu().openModal('legal', { doc: 'terms', title: 'Terms of Service updated — v47.3 (please re-read)' }),
  () => showCookieBanner('A new trusted partner has joined. Please review your cookie choices.'),
  () =>
    eu().confirm({
      title: 'Session verification',
      icon: 'law',
      body: 'For your security, please confirm that you are still a citizen of the Union (or a legally resident third-country national).',
      confirmLabel: 'Yes, I still am',
      cancelLabel: 'No',
      onCancel: () => toast.warning('Your session has been transferred to an adequacy review.', { description: 'Estimated duration: 4 years (cf. Schrems III).' }),
    }),
  () =>
    eu().confirm({
      title: 'Consent renewal',
      icon: 'clock',
      body: 'Your consent to receive consent renewal requests is about to expire. Would you like to renew it?',
      confirmLabel: 'Renew',
      cancelLabel: 'Let it expire',
      onCancel: () => toast('Expiry recorded.', { description: 'You will receive a renewal request to confirm the expiry.' }),
    }),
]

/** Mobile-only: Council Directive 90/270/EEC, freely interpreted */
const postureCheck = () =>
  eu().confirm({
    title: 'Ergonomic posture check',
    icon: 'law',
    body: 'Are you currently seated at a desk, with your screen at eye level and your forearms horizontal (Dir. 90/270/EEC, Annex)?',
    confirmLabel: 'Yes, I am seated',
    cancelLabel: 'No, I am on the go',
    onCancel: () => {
      eu().bumpScore(-0.5)
      toast.warning('Non-seated use recorded', { description: 'Your compliance score has been adjusted (−0.5).' })
    },
  })

const LOGS = [
  'Background check: still compliant',
  'Cookie partners synchronised (412/412)',
  'Your session was audited (no findings, 3 observations)',
  'Regulatory heartbeat sent to Brussels',
]

export default function App() {
  const view = useEU((s) => s.view)
  const a11y = useEU((s) => s.a11y)
  const lang = useEU((s) => s.lang)
  const uiLang = useEU((s) => s.uiLang)
  const gate = useEU((s) => s.mobileGate)
  const notices = useEU((s) => s.cards.export || s.cards.a11y)
  const prevView = useRef(view)
  const t = useT()

  // Opening sequence: everything pops up, one notice at a time (after the mobile gate, if any)
  useEffect(() => {
    if (gate) return
    const timers = [
      setTimeout(() => eu().set({ cookieBanner: true }), 600),
      setTimeout(() => eu().set({ consentToast: true }), 1500),
      setTimeout(() => eu().setCard('export', true), 2300),
      setTimeout(() => eu().setCard('a11y', true), 3100),
      // Browser detected a language whose translation is still provisional: it must be disclosed
      setTimeout(() => isProvisional(eu().uiLang) && eu().modals.length === 0 && provisionalNotice(eu().uiLang), 4200),
    ]
    return () => timers.forEach(clearTimeout)
  }, [gate])

  // The loop
  useEffect(() => {
    const notif = setInterval(() => {
      eu().set((s) => ({ notifications: s.notifications + 1 }))
      eu().log(pick(LOGS), 'GDPR Art. 32 (security of processing)')
    }, 30000)
    const interrupt = setInterval(() => {
      const { modals, mobileGate, drawer } = eu()
      if (modals.length > 0 || mobileGate || drawer || document.hidden) return
      pick([
        ...INTERRUPTIONS,
        ...(isMobileNow() ? [postureCheck, postureCheck] : []),
        ...(isProvisional(eu().uiLang) ? [provisionalReminder, provisionalReminder] : []),
      ])()
    }, 80000)
    return () => {
      clearInterval(notif)
      clearInterval(interrupt)
    }
  }, [])

  // URL <-> view
  useEffect(() => {
    eu().set({ view: viewFromPath(location.pathname) })
    const onPop = () => eu().set({ view: viewFromPath(location.pathname) })
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => {
    const target = `/${lang}-${uiLang}${PATHS[view]}`
    if (location.pathname !== target) history[prevView.current !== view ? 'pushState' : 'replaceState'](null, '', target)
    prevView.current = view
    const nav = NAV.find((n) => n.view === view)
    document.title = `Jean(ne)-Claude-AI — ${nav ? translate(uiLang, nav.label) : 'Chat'}`
    document.documentElement.lang = uiLang
  }, [view, lang, uiLang])

  // Accessibility settings (they actually work)
  useEffect(() => {
    const html = document.documentElement
    html.style.fontSize = `${a11y.fontScale}%`
    html.classList.toggle('a11y-contrast', a11y.contrast)
    html.classList.toggle('a11y-dyslexia', a11y.dyslexia)
    html.classList.toggle('a11y-reduce-motion', a11y.reduceMotion)
    html.classList.toggle('a11y-grayscale', a11y.grayscale)
  }, [a11y])

  return (
    <TooltipProvider delayDuration={250}>
      <div className="flex min-h-dvh flex-col bg-white text-gray-900 lg:h-screen lg:overflow-hidden">
        <Header />
        <MobileRibbon />
        <ComplianceBar />
        <div className="flex flex-1 lg:min-h-0">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <AlertBanner />
            <div className="flex flex-1 lg:min-h-0">
              {view === 'chat' && <ChatView />}
              {view === 'projects' && <ProjectsView />}
              {view === 'artifacts' && <ArtifactsView />}
              {view === 'compliance' && <ComplianceView />}
              {view === 'audit' && <AuditView />}
              {view === 'carbon' && <CarbonView />}
              {view === 'subsidies' && <SubsidiesView />}
              <RightPanel />
            </div>
          </div>
          {/* Tablets (no right panel): a column reserved for the floating notices, so they never cover the chat */}
          <div aria-hidden className={cn('hidden shrink-0 transition-[width] duration-300 md:block xl:hidden', notices ? 'w-[226px]' : 'w-0')} />
        </div>
        <CookieBanner />
        <Footer />
        <FloatingCards />
        <Drawer side="nav" title="Jean(ne)-Claude-AI">
          <Sidebar drawer />
        </Drawer>
        <Drawer side="panel" title={t('panel.score.title')}>
          <RightPanel drawer />
        </Drawer>
        <MobileGate />
        <ModalHost />
        <Toaster position="top-center" richColors closeButton />
      </div>
    </TooltipProvider>
  )
}
