import { useEffect, useRef, useState } from 'react'
import { FiCheck } from 'react-icons/fi'
import { toast } from 'sonner'
import { Countdown, EuDialog } from './base'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { eu, ref } from '@/store'

const STEPS = ['Purposes', 'Legal basis', 'Retention', 'Identity', 'Signature', 'Cooling-off', 'Summary']

const PURPOSES = [
  'Recording your prompt',
  'Reading your prompt',
  'Understanding your prompt (not guaranteed)',
  'Forwarding your prompt to 4 supervisory authorities',
  'Translating your prompt into 24 official languages',
  'Archiving your prompt for 10 years',
  'Archiving the archive of your prompt',
  'Informing you about the above purposes',
]

const BASES = [
  ['a', 'Art. 6(1)(a) — Consent'],
  ['b', 'Art. 6(1)(b) — Performance of a contract'],
  ['c', 'Art. 6(1)(c) — Legal obligation'],
  ['d', 'Art. 6(1)(d) — Vital interests'],
  ['e', 'Art. 6(1)(e) — Public interest'],
  ['f', 'Art. 6(1)(f) — Legitimate interests'],
]

const TILES = ['🥐', '🥖', '🍪', '🥐', '🧀', '🥨', '🥐', '🍷', '🧇']
const CROISSANTS = [0, 3, 6]

function SignaturePad({ onInk }: { onInk: (v: boolean) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const ctx = () => canvas.current!.getContext('2d')!
  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }
  return (
    <div className="space-y-2">
      <canvas
        ref={canvas}
        width={440}
        height={140}
        className="w-full touch-none rounded-md border-2 border-dashed border-eu/30 bg-[repeating-linear-gradient(0deg,transparent,transparent_27px,#eef1f8_28px)]"
        onPointerDown={(e) => {
          drawing.current = true
          const c = ctx()
          c.strokeStyle = '#113082'
          c.lineWidth = 2.2
          c.lineCap = 'round'
          c.beginPath()
          c.moveTo(...pos(e))
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return
          ctx().lineTo(...pos(e))
          ctx().stroke()
          onInk(true)
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerLeave={() => (drawing.current = false)}
      />
      <div className="flex justify-between text-[11px] text-muted-foreground">
        <span>Sign above using a qualified signature creation device (your mouse has been provisionally qualified).</span>
        <button
          className="underline"
          onClick={() => {
            ctx().clearRect(0, 0, 440, 140)
            onInk(false)
          }}
        >
          Clear
        </button>
      </div>
    </div>
  )
}

export function ConsentWizard({ id }: { id: number }) {
  const [step, setStep] = useState(0)
  const [purposes, setPurposes] = useState<boolean[]>(PURPOSES.map(() => false))
  const [basis, setBasis] = useState('')
  const [retention, setRetention] = useState([30])
  const [dob, setDob] = useState('')
  const [natural, setNatural] = useState(false)
  const [tiles, setTiles] = useState<number[]>([])
  const [ink, setInk] = useState(false)
  const [cooled, setCooled] = useState(false)
  const [consentRef] = useState(() => ref('CNS'))

  useEffect(() => {
    eu().log(`Consent procedure step ${step + 1}/7: ${STEPS[step]}`, 'GDPR Art. 7')
  }, [step])

  const age = dob ? Math.floor((Date.now() - new Date(dob).getTime()) / 3.15576e10) : null
  const captchaOk = tiles.length === CROISSANTS.length && CROISSANTS.every((c) => tiles.includes(c))

  const valid = [
    purposes.every(Boolean),
    basis === 'a',
    true,
    age !== null && age >= 16 && age < 130 && natural && captchaOk,
    ink,
    cooled,
    true,
  ][step]

  const abandon = () =>
    eu().confirm({
      title: 'Abandon the consent procedure?',
      icon: 'warning',
      body: 'Your progress will not be saved, as saving it would require your consent.',
      confirmLabel: 'Abandon',
      cancelLabel: 'Continue procedure',
      danger: true,
      onConfirm: () => {
        eu().closeModal(id)
        eu().bumpScore(-0.5)
        toast('Consent procedure abandoned', { description: 'Your abandonment has been recorded (with your consent pending).' })
      },
    })

  const finish = () => {
    eu().closeModal(id)
    eu().set({ consent: true, consentId: consentRef, consentToast: false })
    eu().bumpScore(+1.5)
    eu().log(`Consent ${consentRef} granted (single-use)`, 'GDPR Art. 7(1)')
    toast.success(`Consent ${consentRef} granted`, { description: 'Valid for 1 (one) prompt or 15 minutes, whichever comes first.' })
  }

  return (
    <EuDialog
      id={id}
      size="lg"
      icon="law"
      title="Explicit consent procedure"
      description="Directive (EU) 2024/1024 on AI interactions — Annex VII, Form C-1 (electronic version)"
      locked
      footer={
        <>
          <Button variant="ghost" className="text-muted-foreground sm:mr-auto" onClick={abandon}>
            Abandon
          </Button>
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          {step < 6 ? (
            <Button disabled={!valid} onClick={() => setStep(step + 1)}>
              Next step
            </Button>
          ) : (
            <Button onClick={finish}>
              <FiCheck /> Grant consent
            </Button>
          )}
        </>
      }
    >
      {/* Stepper */}
      <div className="mb-4">
        <div className="mb-2 flex justify-between text-[10px] text-muted-foreground">
          {STEPS.map((s, i) => (
            <span key={s} className={cn('flex flex-col items-center gap-1', i === step && 'font-semibold text-eu', i < step && 'text-emerald-700')}>
              <span
                className={cn(
                  'grid size-6 place-items-center rounded-full border text-[11px]',
                  i < step ? 'border-emerald-600 bg-emerald-600 text-white' : i === step ? 'border-eu bg-eu text-white' : 'bg-white',
                )}
              >
                {i < step ? <FiCheck /> : i + 1}
              </span>
              {s}
            </span>
          ))}
        </div>
        <Progress value={(step / 6) * 100} />
      </div>

      {step === 0 && (
        <div className="space-y-2">
          <p>Please consent to each purpose of processing <b>individually</b>.</p>
          <div className="space-y-1.5">
            {PURPOSES.map((p, i) => (
              <label key={p} className="flex cursor-pointer items-center gap-2 rounded border px-2.5 py-1.5 hover:bg-muted/50">
                <Checkbox
                  checked={purposes[i]}
                  onCheckedChange={(v) => setPurposes((ps) => ps.map((x, j) => (j === i ? !!v : x)))}
                />
                <span className="text-[13px]">{p}</span>
              </label>
            ))}
          </div>
          <Button
            variant="link"
            className="h-auto p-0 text-[12px]"
            onClick={() => toast.error('“Select all” is not available', { description: 'Bundled consent is prohibited (Art. 7(2) GDPR). Please tick each box individually.' })}
          >
            Select all
          </Button>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-3">
          <p>Please select the appropriate legal basis for the processing of your prompt:</p>
          <RadioGroup value={basis} onValueChange={setBasis} className="gap-2">
            {BASES.map(([v, l]) => (
              <Label key={v} className="flex cursor-pointer items-center gap-2 rounded border px-2.5 py-2 font-normal hover:bg-muted/50">
                <RadioGroupItem value={v} />
                {l}
              </Label>
            ))}
          </RadioGroup>
          {basis && basis !== 'a' && (
            <p className="rounded bg-red-50 p-2 text-[12px] text-red-700">
              ✗ Incorrect legal basis. Choosing the wrong legal basis may result in an administrative fine of up to €20,000,000. Hint: this is a consent
              procedure.
            </p>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p>How long may we retain your prompt?</p>
          <Slider value={retention} onValueChange={setRetention} min={1} max={3650} step={1} />
          <div className="rounded-md border bg-muted/40 p-3 text-[13px]">
            <b>{retention[0]} day(s)</b> as requested
            <br />+ 10 years (statutory archiving, Art. 17(3)(b))
            <br />+ 30 years (historical archives of the Union, Reg. 354/83)
            <br />+ indefinitely (backups of the archives)
            <div className="mt-2 border-t pt-2 font-semibold">Effective retention: forever (and {retention[0]} day(s))</div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="dob">Date of birth</Label>
              <Input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
              {age !== null && age < 16 && (
                <p className="text-[11px] text-red-600">Below the digital age of consent (16). Please ask your parents to complete Form PC-16.</p>
              )}
            </div>
            <label className="flex cursor-pointer items-end gap-2 pb-2 text-[13px]">
              <Checkbox checked={natural} onCheckedChange={(v) => setNatural(!!v)} />
              I am a natural person (Art. 4(1) GDPR)
            </label>
          </div>
          <div>
            <p className="mb-2 font-medium">EU-CAPTCHA™ — Select all the croissants</p>
            <div className="grid w-fit grid-cols-3 gap-1.5">
              {TILES.map((t, i) => (
                <button
                  key={i}
                  onClick={() => setTiles((ts) => (ts.includes(i) ? ts.filter((x) => x !== i) : [...ts, i]))}
                  className={cn(
                    'grid size-16 place-items-center rounded-md border-2 bg-white text-3xl transition',
                    tiles.includes(i) ? 'scale-95 border-eu bg-eu-sky' : 'border-transparent bg-muted hover:border-gray-300',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <p className={cn('mt-2 text-[12px]', captchaOk ? 'text-emerald-700' : 'text-muted-foreground')}>
              {captchaOk
                ? '✓ Verified: you are a human (or an exceptionally well-trained croissant).'
                : tiles.length > 0
                  ? 'Note: a baguette is not a croissant, even in Strasbourg.'
                  : 'Accessible alternative available by post.'}
            </p>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3">
          <p>Please sign the consent form with an <b>advanced electronic signature</b> (eIDAS Reg. (EU) 910/2014, Art. 26).</p>
          <SignaturePad onInk={setInk} />
        </div>
      )}

      {step === 5 && (
        <div className="space-y-3">
          <p>
            You have the right to withdraw your consent at any time (Art. 7(3) GDPR). Before granting it, a <b>mandatory reflection period</b> applies.
          </p>
          <div className="rounded-md border bg-eu-sky/50 p-4 text-center">
            {cooled ? (
              <span className="font-semibold text-emerald-700">✓ Reflection period completed. You have reflected.</span>
            ) : (
              <>
                <div className="text-4xl font-bold text-eu tabular-nums">
                  <Countdown seconds={10} onDone={() => setCooled(true)} />s
                </div>
                <div className="text-[12px] text-muted-foreground">
                  remaining of your 14-day reflection period (accelerated procedure, Art. 16(a) Dir. 2011/83/EU)
                </div>
              </>
            )}
          </div>
          <p className="text-[12px] text-muted-foreground italic">Please use this time to reflect on whether you really want to write an email.</p>
        </div>
      )}

      {step === 6 && (
        <div className="space-y-3">
          <p>Please review the summary of your consent:</p>
          <table className="w-full text-[13px]">
            <tbody className="[&_td]:border-b [&_td]:py-1.5 [&_td:first-child]:pr-4 [&_td:first-child]:text-muted-foreground">
              <tr><td>Consent ID</td><td className="font-mono">{consentRef}</td></tr>
              <tr><td>Purposes</td><td>8 of 8 (individually)</td></tr>
              <tr><td>Legal basis</td><td>Art. 6(1)(a) GDPR</td></tr>
              <tr><td>Retention</td><td>Forever (and {retention[0]} day(s))</td></tr>
              <tr><td>Signature</td><td>Advanced (provisionally qualified mouse)</td></tr>
              <tr><td>Validity</td><td><b>1 prompt</b> or 15 minutes</td></tr>
            </tbody>
          </table>
          <p className="text-[11.5px] text-muted-foreground">
            A copy of this consent will be sent to you by registered mail. Receiving it will require a separate consent.
          </p>
        </div>
      )}
    </EuDialog>
  )
}
