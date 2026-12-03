import { useState } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import { toast } from 'sonner'
import { Stars } from './EuLogo'
import { Flag } from './Flag'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { LANGUAGES } from '@/data'
import { translate, useT } from '@/i18n'
import { cn } from '@/lib/utils'
import { eu, useEU } from '@/store'

/** Header language button + popover (opens on click only) */
export function LanguageMenu() {
  const [open, setOpen] = useState(false)
  const lang = useEU((s) => s.lang)
  const uiLang = useEU((s) => s.uiLang)
  const t = useT()

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-1.5 rounded-md border border-white/50 px-2 py-1 text-[13px] hover:bg-white/10 aria-expanded:bg-white/15 md:gap-2 md:px-2.5 md:py-1.5">
          <Stars size={20} className="hidden md:block" />
          {lang.toUpperCase()}
          <FiChevronDown className={cn('hidden transition md:block', open && 'rotate-180')} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" collisionPadding={8} className="w-[352px] max-w-[calc(100vw-16px)] p-2.5">
        <h4 className="text-[12.5px] font-semibold">{t('card.lang.title')}</h4>
        <div className="mt-2 grid grid-cols-3 gap-x-1 gap-y-0.5">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              lang={l.code}
              onClick={() => {
                setOpen(false)
                chooseLanguage(l.code)
              }}
              className={cn(
                'flex items-center gap-1.5 rounded-[3px] border border-transparent px-1 py-1 text-[11px] whitespace-nowrap hover:bg-gray-100',
                uiLang === l.code && 'border-eu/30 bg-eu-sky font-semibold',
                lang === l.code && uiLang !== l.code && 'border-dashed border-eu/40',
              )}
            >
              <Flag code={l.flag} className="h-3 w-[17px]" />
              <span className="truncate">{l.name}</span>
              {l.provisional && <span className="-ml-1 text-amber-600">*</span>}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[10px] leading-snug text-gray-500">{t('card.lang.provisional')}</p>
        <button
          onClick={() => {
            setOpen(false)
            eu().confirm({
              title: 'Show all 24 languages?',
              icon: 'info',
              body: 'You were viewing all 24 languages. Would you like to view all 24 languages?',
              confirmLabel: 'Show all 24 languages',
              onConfirm: () => {
                setOpen(true)
                toast.success('All 24 languages are now displayed.', { description: 'As they were before.' })
              },
            })
          }}
          className="mx-auto mt-2 block text-[11px] text-eu underline"
        >
          {t('card.lang.all')}
        </button>
      </PopoverContent>
    </Popover>
  )
}

export function chooseLanguage(code: string) {
  const l = LANGUAGES.find((x) => x.code === code)!
  const { lang, uiLang } = eu()
  if (code === lang && code === uiLang) {
    toast(`${l.name} ✓`, { description: translate(code, 'toast.langChanged.desc') })
    eu().log(`Language re-selected: ${l.name}`)
    return
  }
  eu().log(`Language change requested: ${l.name}`, 'Reg. 1/1958 (language regime)')
  eu().openModal('langConfirm', { code })
}

export function setLanguage(code: string) {
  const l = LANGUAGES.find((x) => x.code === code)
  if (!l) return
  eu().set({ lang: code, uiLang: code })
  try {
    localStorage.setItem('jc.lang', code)
  } catch {
    /* storage refused: very compliant */
  }
  eu().log(`Interface language changed to ${l.name}`, 'Reg. 1/1958 (language regime)')
  toast.success(translate(code, 'toast.langChanged', { greeting: l.greeting, name: l.name }), {
    description: translate(code, 'toast.langChanged.desc'),
  })
  if (l.provisional) setTimeout(() => provisionalNotice(code), 900)
}

/* ------------------------------------------------------------------ */
/* Provisional translations (fi, et, lv, mt, ga): real disclaimer       */
/* ------------------------------------------------------------------ */

const issueUrl = (name: string) =>
  `https://github.com/materazu/jeanne-claude-ai/issues/new?title=${encodeURIComponent(`Translation (${name}): `)}`

const ReportLink = ({ name }: { name: string }) => (
  <p className="mt-3 rounded-md border border-eu/20 bg-eu-sky/60 p-2.5 text-[12.5px]">
    Native {name} speaker? Report a translation error{' '}
    <a href={issueUrl(name)} target="_blank" rel="noopener" className="font-medium text-eu underline">
      on GitHub
    </a>
    . This link is real, and faster than an EPSO competition.
  </p>
)

/** Shown after switching to a language whose translation has not been reviewed by a native speaker */
export function provisionalNotice(code: string) {
  const l = LANGUAGES.find((x) => x.code === code)
  if (!l?.provisional) return
  eu().log(`Provisional language version displayed: ${l.name}`, 'Reg. 1/1958 (language regime)')
  eu().confirm({
    title: `Provisional language version: ${l.name}`,
    icon: 'warning',
    body: (
      <>
        The {l.name} version of this interface was produced under the provisional translation procedure. It has not yet been reviewed by a
        native lawyer-linguist of the Union.
        <br />
        <br />
        Review is scheduled for <b>Q3 2031</b>, subject to the recruitment of said lawyer-linguist (competition EPSO/AD/412/26: 1 post, 38,000
        applicants). In case of discrepancy, the English version prevails.
        <ReportLink name={l.name} />
      </>
    ),
    checkbox: `I accept a provisional version of ${l.name}`,
    confirmLabel: `Continue in ${l.name} (provisional)`,
    cancelLabel: null,
    onConfirm: () => eu().log(`Provisional version accepted: ${l.name}`, 'Reg. 1/1958 (language regime)'),
  })
}

/** Periodic reminder for the infernal loop (only while a provisional language is active) */
export function provisionalReminder() {
  const l = LANGUAGES.find((x) => x.code === eu().uiLang)
  if (!l?.provisional) return
  const left = 38000 - Math.floor(Math.random() * 40) - 1
  eu().confirm({
    title: 'Reminder: provisional language version',
    icon: 'clock',
    body: (
      <>
        You are still using the provisional {l.name} version of this interface.
        <br />
        <br />
        No lawyer-linguist has been recruited since your last reminder. Competition EPSO/AD/412/26 is progressing normally:{' '}
        <b>{left.toLocaleString('en')} applicants</b> remaining.
        <ReportLink name={l.name} />
      </>
    ),
    confirmLabel: 'Noted (provisionally)',
    cancelLabel: null,
  })
}
