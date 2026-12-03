import { useState } from 'react'
import { EuDialog } from './base'
import { Flag } from '@/components/eu/Flag'
import { setLanguage } from '@/components/eu/LanguageMenu'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { LANGUAGES } from '@/data'
import { LANG_CONFIRM } from '@/i18n/langConfirm'
import { cn } from '@/lib/utils'
import { eu } from '@/store'

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

/** Language switch confirmation — written in the target language, to check you'll understand it */
export function LangConfirmModal({ id, code }: { id: number; code: string }) {
  const l = LANGUAGES.find((x) => x.code === code)!
  const c = LANG_CONFIRM[code] ?? LANG_CONFIRM.en
  const [level, setLevel] = useState('')
  const [checked, setChecked] = useState(false)
  const tooLow = !!level && level < 'B2'
  const ok = !!level && !tooLow && checked

  const pickLevel = (lv: string) => {
    setLevel(lv)
    eu().log(`Self-declared CEFR level in ${l.name}: ${lv}`, 'Council Recommendation 2019/C 189/03')
    if (lv < 'B2') setChecked(false)
  }

  return (
    <EuDialog
      id={id}
      icon="law"
      title={<span lang={code}>{c.title.replace('{name}', l.name)}</span>}
      footer={
        <>
          <Button variant="outline" onClick={() => eu().closeModal(id)}>
            <span lang={code}>{c.cancel}</span>
          </Button>
          <Button
            disabled={!ok}
            onClick={() => {
              eu().closeModal(id)
              setLanguage(code)
            }}
          >
            <Flag code={l.flag} className="h-3 w-[17px]" />
            <span lang={code}>{c.button}</span>
          </Button>
        </>
      }
    >
      <div lang={code} className="space-y-3">
        <p>{c.body}</p>

        <div className="grid grid-cols-6 gap-1.5">
          {LEVELS.map((lv) => (
            <button
              key={lv}
              onClick={() => pickLevel(lv)}
              className={cn(
                'rounded-md border py-2 text-center text-[13px] font-semibold transition',
                level === lv
                  ? lv < 'B2'
                    ? 'border-red-400 bg-red-50 text-red-700'
                    : 'border-eu bg-eu text-white'
                  : 'bg-white hover:border-eu/40 hover:bg-eu-sky/50',
              )}
            >
              {lv}
            </button>
          ))}
        </div>

        {tooLow && <p className="rounded-md bg-red-50 p-2.5 text-[12.5px] text-red-700">{c.insufficient}</p>}

        <label
          className={cn(
            'flex cursor-pointer items-start gap-2 rounded-md border bg-muted/40 p-2.5 text-[12.5px]',
            (!level || tooLow) && 'pointer-events-none opacity-50',
          )}
        >
          <Checkbox checked={checked} disabled={!level || tooLow} onCheckedChange={(v) => setChecked(!!v)} className="mt-0.5" />
          {c.check}
        </label>
      </div>
      <p lang="en" className="mt-3 text-[10.5px] text-muted-foreground">
        This notice is displayed in the target language to verify your understanding (Art. 12(1) GDPR — “in an intelligible form”).
      </p>
    </EuDialog>
  )
}
