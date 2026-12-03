import { FiCheck, FiDownload, FiExternalLink, FiInfo, FiShield, FiTrash2, FiX } from 'react-icons/fi'
import { MdOutlineAccessibilityNew } from 'react-icons/md'
import { Pie, PieChart, Cell, ResponsiveContainer } from 'recharts'
import { toast } from 'sonner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { exportRequest } from '@/flows'
import { cn } from '@/lib/utils'
import { translate, useT, type TKey } from '@/i18n'
import { eu, useEU } from '@/store'

export const scoreKey = (score: number): TKey =>
  score >= 95 ? 'score.excellent' : score >= 85 ? 'score.satisfactory' : score >= 70 ? 'score.investigation' : 'score.infringement'
export const scoreLabel = (score: number) => translate('en', scoreKey(score))

const CHECKS: [TKey, TKey | null][] = [
  ['panel.check.gdpr', null],
  ['panel.check.annex', 'panel.check.annex.sub'],
  ['panel.check.dsa', null],
  ['panel.check.energy', 'panel.check.energy.sub'],
]

function ScoreDonut() {
  const score = useEU((s) => s.score)
  const t = useT()
  const color = score >= 95 ? '#22a04b' : score >= 85 ? '#8ab926' : score >= 70 ? '#f59e0b' : '#dc2626'
  return (
    <button onClick={() => eu().openModal('scoreInfo')} className="relative size-[132px] shrink-0" aria-label="Compliance score details">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={[{ v: score }, { v: 100 - score }]}
            dataKey="v"
            innerRadius={54}
            outerRadius={64}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            cornerRadius={6}
            isAnimationActive
          >
            <Cell fill={color} />
            <Cell fill="#e8efe9" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="text-[34px] leading-none font-bold text-gray-900">{Math.round(score)}%</div>
          <div className="mt-1 text-[12px] text-gray-600">{t(scoreKey(score))}</div>
        </div>
      </div>
    </button>
  )
}

export function RightPanel({ drawer = false }: { drawer?: boolean }) {
  const t = useT()
  return (
    <aside
      className={cn(
        'thin-scroll shrink-0 flex-col gap-3 overflow-y-auto bg-white p-2.5',
        drawer ? 'flex min-h-0 w-full flex-1' : 'hidden w-[370px] border-l xl:flex',
      )}
    >
      {/* Right padding leaves room for the floating cards on desktop, as in the original mock-up */}
      <div className={cn('rounded-md border p-3', !drawer && 'pr-[130px]')}>
        <h3 className="flex items-center gap-1.5 text-[13px] font-semibold">
          {t('panel.about.title')}
          <button onClick={() => eu().openModal('modelCard')} className="text-gray-500 hover:text-eu" aria-label="Model card">
            <FiInfo />
          </button>
        </h3>
        <p className="mt-1.5 text-[10.5px] leading-snug text-gray-600">
          {t('panel.about.text')}
        </p>
      </div>

      <div className="rounded-md border p-3">
        <h3 className="flex items-center gap-1.5 text-[14px] font-semibold">
          {t('panel.score.title')}
          <button onClick={() => eu().openModal('scoreInfo')} className="text-gray-500 hover:text-eu" aria-label="Score info">
            <FiInfo />
          </button>
        </h3>
        <div className="mt-1 flex items-center gap-3">
          <ScoreDonut />
          <ul className="space-y-2.5 text-[11.5px] text-gray-800">
            {CHECKS.map(([a, b]) => (
              <li key={a} className="flex gap-2">
                <FiCheck className="mt-0.5 size-4 shrink-0 text-[#22a04b]" strokeWidth={3} />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-help leading-tight">
                      {t(a)}
                      {b && (
                        <>
                          <br />
                          <span className={cn(b.endsWith('energy.sub') && 'text-[10.5px] text-gray-600 italic')}>{t(b)}</span>
                        </>
                      )}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{t(`${a}.tip` as TKey)}</TooltipContent>
                </Tooltip>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-md border p-3 text-[11.5px]">
        <p className="text-gray-800">
          {t('panel.dst')}
          <br />
          {t('panel.vatId')}
        </p>
        <button onClick={() => eu().openModal('invoice')} className="mt-1.5 flex items-center gap-1 text-[11px] text-eu underline">
          {t('panel.invoice')} <FiExternalLink />
        </button>
      </div>

      <div className={cn('rounded-md border p-3', !drawer && 'pr-[150px]')}>
        <h3 className="text-[11.5px] font-semibold">
          {t('panel.rights.title')} <span className="font-normal italic">{t('panel.rights.ref')}</span>
        </h3>
        <div className="mt-2.5 flex flex-col gap-2">
          <RightBtn icon={<FiDownload />} label={t('panel.rights.export')} onClick={() => eu().openModal('export')} />
          <RightBtn icon={<FiTrash2 />} label={t('panel.rights.erase')} onClick={() => eu().openModal('erase')} />
          <RightBtn
            icon={<FiShield />}
            label={t('panel.rights.object')}
            onClick={() =>
              eu().chain([
                {
                  title: 'Object to profiling (Art. 21 GDPR)',
                  icon: 'law',
                  body: 'You are about to object to the profiling of your behaviour. Please confirm your objection.',
                  confirmLabel: 'I object',
                },
                {
                  title: 'Objection profiled',
                  icon: 'info',
                  processing: 3,
                  processingLabel: 'Analysing your objection…',
                  body: (
                    <>
                      Based on your objection, our system has determined that you are a <b>“privacy-conscious professional, 25–54, likely to object to profiling”</b>.
                      <br />
                      <br />
                      This profile has been added to your profile.
                    </>
                  ),
                  confirmLabel: 'Object to this profile',
                  onConfirm: () => toast.info('Your objection to your profile has been added to your profile.'),
                },
              ])
            }
          />
        </div>
      </div>
    </aside>
  )
}

function RightBtn({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-[11px] text-gray-800 hover:bg-gray-50">
      {icon}
      {label}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Floating cards                                                      */
/* ------------------------------------------------------------------ */

function CardShell({ className, children, onClose }: { className?: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className={cn('z-[45] animate-pop rounded-md border bg-white p-3 shadow-[0_8px_30px_rgba(16,24,64,0.18)]', className)}>
      <button onClick={onClose} className="absolute top-2 right-2 rounded p-0.5 text-gray-500 hover:bg-gray-100" aria-label="Close">
        <FiX />
      </button>
      {children}
    </div>
  )
}

const resurface = (card: 'export' | 'a11y', delay: number) => {
  eu().setCard(card, false)
  setTimeout(() => {
    eu().setCard(card, true)
    eu().log(`Notice re-displayed: ${card}`, 'GDPR Art. 12(1)')
  }, delay)
}

/** Closing a notice is a legal act: it must be confirmed */
const closeExportCard = () =>
  eu().confirm({
    title: 'Close the data export notice?',
    icon: 'law',
    body: (
      <>
        Closing this notice does not constitute a waiver of your right to data portability (Art. 20 GDPR).
        <br />
        <br />
        Fundamental rights cannot be waived. The notice will therefore be displayed again in <b>35 seconds</b>.
      </>
    ),
    checkbox: 'I understand that I keep the right I am choosing not to exercise right now',
    confirmLabel: 'Close the notice',
    cancelLabel: 'Keep it open',
    onConfirm: () => resurface('export', 35000),
  })

const closeA11yCard = () =>
  eu().confirm({
    title: 'Dismiss the accessibility assistant?',
    icon: 'info',
    body: (
      <>
        Under the European Accessibility Act (Dir. (EU) 2019/882), this decision must itself be accessible.
        <br />
        <br />
        Reading time has been extended for your convenience. The assistant will come back in <b>45 seconds</b>, in case your needs have changed.
      </>
    ),
    readingTime: 4,
    checkbox: `I was able to read this message without assistance (text size: ${eu().a11y.fontScale}%)`,
    confirmLabel: 'Dismiss the assistant',
    cancelLabel: 'Keep the assistant',
    onConfirm: () => resurface('a11y', 45000),
  })

export function FloatingCards() {
  const cards = useEU((s) => s.cards)
  const t = useT()

  return (
    // Phones and tablets: both cards stacked in one column (never overlapping). Desktop: positioned as in the mock-up.
    <div className="pointer-events-none fixed top-[108px] right-2 z-[45] flex w-[200px] flex-col items-end gap-2 md:top-[96px] md:right-2 md:w-[210px] xl:contents [&>*]:pointer-events-auto">
      {cards.export && (
        <CardShell className="relative w-full xl:fixed xl:top-[118px] xl:right-3 xl:w-[210px]" onClose={closeExportCard}>
          <h4 className="pr-5 text-[12.5px] font-semibold">{t('card.export.title')}</h4>
          <p className="mt-1.5 text-[10.5px] leading-snug text-gray-600">
            {t('card.export.text')}
          </p>
          <button onClick={exportRequest} className="mt-2.5 w-full rounded-[4px] bg-eu py-1.5 text-[11.5px] font-medium text-white hover:bg-eu-dark">
            {t('card.export.button')}
          </button>
        </CardShell>
      )}

      {cards.a11y && (
        <CardShell className="relative w-[175px] xl:fixed xl:right-3 xl:bottom-[250px]" onClose={closeA11yCard}>
          <h4 className="pr-4 text-[11.5px] font-semibold text-eu">{t('card.a11y.title')}</h4>
          <div className="mt-2 flex gap-2">
            <MdOutlineAccessibilityNew className="size-9 shrink-0 rounded-full border-2 border-eu p-0.5 text-eu" />
            <p className="text-[10px] leading-snug text-gray-600">{t('card.a11y.text')}</p>
          </div>
          <button
            onClick={() => eu().openModal('a11y')}
            className="mt-2 w-full rounded-[4px] border border-eu/50 py-1 text-[10.5px] font-medium text-eu hover:bg-eu-sky"
          >
            {t('card.a11y.button')}
          </button>
        </CardShell>
      )}
    </div>
  )
}
