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
            </button>
          ))}
        </div>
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
}
