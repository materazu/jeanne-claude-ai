import type { IconType } from 'react-icons'
import { FiBox, FiExternalLink, FiFileText, FiFolder, FiHelpCircle, FiMessageSquare, FiPlus, FiShield } from 'react-icons/fi'
import { HiOutlineShieldCheck } from 'react-icons/hi2'
import { LuLeaf } from 'react-icons/lu'
import { PiBank } from 'react-icons/pi'
import { EuFlag } from './EuLogo'
import { cn } from '@/lib/utils'
import { hasKey, useT, type TKey } from '@/i18n'
import { eu, useEU, type ConvStatus, type Conversation, type View } from '@/store'

const STATUS: Record<ConvStatus, string> = {
  consent: 'bg-[#f5eba3] text-[#7a6300]',
  assessment: 'bg-[#f5eba3] text-[#7a6300]',
  highrisk: 'bg-[#fbd9d9] text-[#b42318]',
  consultation: 'bg-[#fde3cf] text-[#b54708]',
  compliant: 'bg-[#d4ecd9] text-[#1f7a3a]',
  dpia: 'bg-[#e6e0fb] text-[#5b3fc4]',
  current: 'bg-[#fbd9d9] text-[#b42318]',
}

export const NAV: { view: View; label: TKey; icon: IconType; badge?: [TKey, string] }[] = [
  { view: 'chat', label: 'nav.chat', icon: FiMessageSquare },
  { view: 'projects', label: 'nav.projects', icon: FiFolder, badge: ['nav.badge.frozen', 'bg-[#d6e4ff] text-[#1f3f99]'] },
  { view: 'artifacts', label: 'nav.artifacts', icon: FiBox, badge: ['nav.badge.compliant', 'bg-[#d4ecd9] text-[#1f7a3a]'] },
  { view: 'compliance', label: 'nav.compliance', icon: FiShield, badge: ['nav.badge.new', 'bg-[#e6e0fb] text-[#5b3fc4]'] },
  { view: 'audit', label: 'nav.audit', icon: FiFileText, badge: ['nav.badge.beta', 'bg-[#d6e4ff] text-[#1f3f99]'] },
  { view: 'carbon', label: 'nav.carbon', icon: LuLeaf },
  { view: 'subsidies', label: 'nav.subsidies', icon: PiBank },
]

function openConversation(c: Conversation) {
  const { log, openModal, confirm, chain } = eu()
  log(`Conversation access requested: "${c.title}"`, 'GDPR Art. 15 (right of access)')
  switch (c.status) {
    case 'consent':
      return confirm({
        title: `“${c.title}” requires consent`,
        icon: 'law',
        body: (
          <>
            This conversation mentions a <b>protected pastry</b> and is currently awaiting moderation by the Comité d'éthique numérique.
            Access requires a fresh, specific, informed and unambiguous consent.
          </>
        ),
        confirmLabel: 'Start consent procedure',
        onConfirm: () => openModal('consent'),
      })
    case 'assessment':
      return openModal('legalReview', { title: c.title })
    case 'highrisk':
      return chain([
        {
          title: 'Contact your Data Protection Officer',
          icon: 'warning',
          body: 'This conversation is classified High-Risk (AI Act Annex III). It can only be reopened with the written approval of your DPO.',
          confirmLabel: 'Email the DPO',
        },
        {
          title: 'Automatic reply from the DPO',
          icon: 'clock',
          body: (
            <div className="rounded-md border bg-muted/50 p-3 font-mono text-[12px] leading-relaxed">
              Bonjour,
              <br />
              Je suis absent(e) du bureau jusqu'au 2 janvier inclus (congés + RTT + pont).
              <br />
              Pour toute urgence, merci de contacter mon suppléant, lui-même absent jusqu'au 9 janvier.
              <br />
              Cordialement,
              <br />— DPO, Jean(ne)-Claude EU SA
            </div>
          ),
          confirmLabel: 'OK',
          cancelLabel: null,
        },
      ])
    case 'consultation':
      return openModal('consultation', { title: c.title })
    case 'compliant':
      return openModal('redacted', {
        title: `${c.title} — Result`,
        intro: 'Your PDF has been summarised in full compliance with Art. 5(1)(c) GDPR (data minimisation):',
      })
    case 'dpia':
      return confirm({
        title: `“${c.title}” — DPIA pending`,
        icon: 'clock',
        body: 'Your Data Protection Impact Assessment is being assessed. A DPIA of the DPIA has been requested. Estimated time: 3 months.',
        confirmLabel: 'OK',
        cancelLabel: null,
      })
    default:
      eu().setView('chat')
  }
}

export function Sidebar({ drawer = false }: { drawer?: boolean }) {
  const view = useEU((s) => s.view)
  const score = useEU((s) => s.score)
  const conversations = useEU((s) => s.conversations)
  const t = useT()
  const tr = (key: string, fallback: string) => (hasKey(key) ? t(key) : fallback)
  const time = (raw: string) => {
    const d = raw.match(/^(\d+)d ago$/)
    if (d) return t('time.daysAgo', { n: d[1] })
    return raw === 'Yesterday' ? t('time.yesterday') : raw === 'now' ? t('time.now') : raw
  }

  return (
    <aside className={cn('shrink-0 flex-col bg-[#fafbfd]', drawer ? 'flex min-h-0 w-full flex-1' : 'hidden w-[220px] border-r md:flex')}>
      <div className="flex items-center justify-between px-3 pt-4 pb-3">
        <h2 className="text-[16px] font-semibold">{t('sidebar.conversations')}</h2>
        <button
          onClick={() => eu().openModal('dpia')}
          className="flex items-center gap-1 rounded-md border bg-white px-2.5 py-1 text-[12px] shadow-xs hover:bg-muted"
        >
          <FiPlus /> {t('sidebar.new')}
        </button>
      </div>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
        {conversations.map((c) => (
          <button
            key={c.id}
            onClick={() => openConversation(c)}
            className="flex w-full gap-2 border-t px-3 py-2 text-left transition hover:bg-eu-sky/60"
          >
            <FiFileText className="mt-0.5 size-4 shrink-0 text-gray-500" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-1">
                <span className="truncate text-[12px] font-semibold text-gray-900">{tr(`conv.${c.id}.title`, c.title)}</span>
                <span className="shrink-0 text-[10px] text-gray-500">{time(c.time)}</span>
              </div>
              <div className="truncate text-[11px] text-gray-500">{tr(`conv.${c.id}.subtitle`, c.subtitle)}</div>
              <span className={cn('mt-1 inline-block max-w-full truncate rounded px-1.5 py-[1px] align-top text-[10px] font-medium', STATUS[c.status])}>
                {t(`status.${c.status}`)}
              </span>
            </div>
          </button>
        ))}

        <nav className="mt-2 border-t px-2 pt-2">
          {NAV.map(({ view: v, label, icon: Icon, badge }) => (
            <button
              key={v}
              title={t(label)}
              onClick={() => eu().setView(v)}
              className={cn(
                'mb-0.5 flex w-full items-center gap-2.5 rounded-md px-2 py-[7px] text-[13px] whitespace-nowrap transition',
                view === v ? 'bg-eu-sky font-semibold text-eu' : 'text-gray-800 hover:bg-gray-100',
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{t(label)}</span>
              {badge && <span className={cn('ml-auto shrink-0 rounded px-1.5 py-[1px] text-[10px] font-semibold', badge[1])}>{t(badge[0])}</span>}
            </button>
          ))}
          {drawer && (
            <>
              <button
                onClick={() => eu().set({ drawer: 'panel' })}
                className="mb-0.5 flex w-full items-center gap-2.5 rounded-md px-2 py-[7px] text-[13px] whitespace-nowrap text-gray-800 hover:bg-gray-100 xl:hidden"
              >
                <HiOutlineShieldCheck className="size-4 shrink-0" />
                <span className="truncate">{t('panel.score.title')}</span>
                <span className="ml-auto shrink-0 rounded bg-[#d4ecd9] px-1.5 py-[1px] text-[10px] font-semibold text-[#1f7a3a]">{Math.round(score)}%</span>
              </button>
              <button
                onClick={() => eu().openModal('help')}
                className="mb-0.5 flex w-full items-center gap-2.5 rounded-md px-2 py-[7px] text-[13px] whitespace-nowrap text-gray-800 hover:bg-gray-100 md:hidden"
              >
                <FiHelpCircle className="size-4 shrink-0" />
                <span className="truncate">{t('nav.help')}</span>
              </button>
            </>
          )}
        </nav>
      </div>

      <div className="m-2 rounded-md border bg-white p-2 shadow-xs">
        <div className="flex gap-2">
          <EuFlag className="h-[52px] w-[70px] shrink-0 rounded-[2px]" />
          <p className="text-[9.5px] leading-snug text-gray-700">
            {t('sidebar.funding')}
          </p>
        </div>
        <button
          onClick={() =>
            eu().chain([
              {
                title: 'Funding transparency',
                icon: 'info',
                wide: true,
                body: (
                  <div className="space-y-2">
                    <p>Jean(ne)-Claude has received <b>€ 2.4 billion</b> in public funding, allocated as follows:</p>
                    <ul className="space-y-1 text-[13px]">
                      <li>• Consent banners & modals — 61%</li>
                      <li>• Translation of consent banners into 24 languages — 22%</li>
                      <li>• Committees overseeing the above — 14%</li>
                      <li>• Catering for committees — 2.7%</li>
                      <li>• Answering user questions — 0.3%</li>
                    </ul>
                  </div>
                ),
                confirmLabel: 'Apply for funding too',
                onConfirm: () => eu().setView('subsidies'),
              },
            ])
          }
          className="mt-1.5 flex items-center gap-1 text-[10.5px] text-eu underline"
        >
          {t('sidebar.fundingLink')} <FiExternalLink />
        </button>
      </div>
    </aside>
  )
}

