import { useState } from 'react'
import { toast } from 'sonner'
import { EuDialog, useFakeProgress } from './base'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { exportRequest } from '@/flows'
import { cn } from '@/lib/utils'
import { eu, ref } from '@/store'

/* ------------------------------------------------------------------ */
/* Export my conversations                                             */
/* ------------------------------------------------------------------ */

const FORMATS = [
  ['pdfa', 'PDF/A-3 (archival, 1 page per character)'],
  ['xml', 'XML — ePrivacy schema v12.4 (XSD not provided)'],
  ['odf', 'OpenDocument (ODF 1.3, ISO/IEC 26300)'],
  ['fax', 'Fax (ITU-T Group 3)'],
  ['microfiche', 'Microfiche (24× reduction)'],
  ['pigeon', 'Carrier pigeon'],
]

export function ExportModal({ id }: { id: number }) {
  const [format, setFormat] = useState('pdfa')
  return (
    <EuDialog
      id={id}
      icon="info"
      title="Export my conversations (Art. 20 GDPR)"
      description="Right to data portability — structured, commonly used and machine-readable format."
      footer={
        <Button
          onClick={() => {
            if (format === 'pigeon') {
              toast.error('Carrier pigeon unavailable', { description: 'Suspended due to avian influenza restrictions (Reg. (EU) 2016/429).' })
              return
            }
            eu().closeModal(id)
            exportRequest()
          }}
        >
          Request export
        </Button>
      }
    >
      <p className="mb-3">Choose a portable format:</p>
      <RadioGroup value={format} onValueChange={setFormat} className="gap-2">
        {FORMATS.map(([v, l]) => (
          <Label key={v} className="flex cursor-pointer items-center gap-2 rounded border px-2.5 py-2 font-normal hover:bg-muted/50">
            <RadioGroupItem value={v} /> {l}
          </Label>
        ))}
      </RadioGroup>
      <p className="mt-3 text-[11.5px] text-muted-foreground">Estimated size: 1 prompt → 2,140 pages (including 47 footnotes and 24 translations).</p>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Erase me                                                            */
/* ------------------------------------------------------------------ */

export function EraseModal({ id }: { id: number }) {
  const [phase, setPhase] = useState<'intro' | 'erasing' | 'retain' | 'done'>('intro')
  const [attempt, setAttempt] = useState(1)
  const [typed, setTyped] = useState('')
  const progress = useFakeProgress(5, phase === 'erasing', () => setTimeout(() => setPhase('retain'), 600))
  const retained = 1247 * attempt + 3

  return (
    <EuDialog
      id={id}
      icon={phase === 'done' ? 'success' : 'danger'}
      title={`Right to erasure (Art. 17 GDPR)${attempt > 1 ? ` — attempt #${attempt}` : ''}`}
      locked={phase === 'erasing'}
      footer={
        phase === 'intro' ? (
          <Button variant="destructive" disabled={typed.trim().toUpperCase() !== 'OUBLIEZ-MOI'} onClick={() => setPhase('erasing')}>
            Erase me
          </Button>
        ) : phase === 'retain' ? (
          <>
            <Button variant="outline" onClick={() => eu().closeModal(id)}>
              Cancel erasure
            </Button>
            <Button onClick={() => setPhase('done')}>I understand</Button>
          </>
        ) : phase === 'done' ? (
          <>
            <Button variant="outline" onClick={() => eu().closeModal(id)}>
              Close
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setAttempt(attempt + 1)
                setTyped('')
                setPhase('intro')
              }}
            >
              Erase the retained items
            </Button>
          </>
        ) : undefined
      }
    >
      {phase === 'intro' && (
        <div className="space-y-3">
          <p>
            You are about to request the erasure of all your personal data. This action is <b>irreversible</b>, except where it is not.
          </p>
          <p className="text-[12.5px]">
            Type <b className="font-mono">OUBLIEZ-MOI</b> to confirm (French version authentic for this request):
          </p>
          <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="OUBLIEZ-MOI" />
        </div>
      )}
      {phase === 'erasing' && (
        <div className="space-y-3 py-2">
          <p>Erasing you from 412 partners, 4 supervisory authorities and 1 filing cabinet…</p>
          <Progress value={Math.min(progress, 99)} />
          <p className="text-right text-[12px] tabular-nums">{Math.min(99, Math.floor(progress))}%</p>
        </div>
      )}
      {phase === 'retain' && (
        <div className="space-y-2">
          <p>
            To complete your erasure, we must keep a <b>record of your erasure request</b>, including your name, email address, and a copy of the data you
            asked us to erase, for 10 years (Art. 17(3)(b) — compliance with a legal obligation).
          </p>
          <p className="text-[12px] text-muted-foreground">This record will also be shared with the 412 partners so that they know what to forget.</p>
        </div>
      )}
      {phase === 'done' && (
        <div className="space-y-2">
          <p className="font-semibold text-emerald-700">✓ Erasure completed successfully.</p>
          <table className="w-full text-[13px] [&_td]:border-b [&_td]:py-1">
            <tbody>
              <tr>
                <td>Items erased</td>
                <td className="text-right font-mono">0</td>
              </tr>
              <tr>
                <td>Items retained (legal obligation)</td>
                <td className="text-right font-mono">{retained.toLocaleString('en')}</td>
              </tr>
              <tr>
                <td>Records of your erasure request</td>
                <td className="text-right font-mono">{attempt}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* New conversation → DPIA                                             */
/* ------------------------------------------------------------------ */

const SUBJECTS = ['Me', 'The recipient of my email', 'People mentioned in my email', 'Jean(ne)-Claude himself', 'Third-country nationals']

export function DpiaModal({ id }: { id: number }) {
  const [title, setTitle] = useState('')
  const [purpose, setPurpose] = useState('')
  const [subjects, setSubjects] = useState<string[]>([])
  const [necessity, setNecessity] = useState('')
  const [risk, setRisk] = useState([3])
  const [submitting, setSubmitting] = useState(false)
  const valid = title.trim() && purpose && subjects.length > 0 && necessity.trim().length >= 50

  const progress = useFakeProgress(3, submitting, () => {
    const r = ref('DPIA')
    eu().closeModal(id)
    eu().set((s) => ({
      conversations: [
        { id: r, title: title.trim(), time: 'now', subtitle: `${r} — under assessment`, status: 'dpia' },
        ...s.conversations,
      ],
    }))
    eu().log(`DPIA ${r} submitted for new conversation "${title.trim()}"`, 'GDPR Art. 35')
    toast.success(`DPIA ${r} submitted`, { description: 'Your new conversation will be available after approval (est. 3 months).' })
  })

  return (
    <EuDialog
      id={id}
      size="lg"
      icon="law"
      title="New conversation — Data Protection Impact Assessment"
      description="Art. 35 GDPR: a DPIA is required before any processing likely to result in a high risk, such as starting a conversation."
      footer={
        <Button disabled={!valid || submitting} onClick={() => setSubmitting(true)}>
          Submit DPIA
        </Button>
      }
    >
      {submitting ? (
        <div className="space-y-3 py-4">
          <p>Submitting your DPIA to the DPIA review board…</p>
          <Progress value={progress} />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-1">
            <Label>1. Title of the processing operation</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Writing an email to my mother" />
          </div>
          <div className="space-y-1">
            <Label>2. Purpose of the processing</Label>
            <Select value={purpose} onValueChange={setPurpose}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a purpose" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">Writing an email</SelectItem>
                <SelectItem value="question">Asking a question</SelectItem>
                <SelectItem value="smalltalk">Small talk (requires justification)</SelectItem>
                <SelectItem value="croissant">Discussing croissants (ethics review)</SelectItem>
                <SelectItem value="other">Other (Annex XIV, Form O-1)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>3. Categories of data subjects</Label>
            <div className="grid grid-cols-2 gap-1.5">
              {SUBJECTS.map((s) => (
                <label key={s} className="flex cursor-pointer items-center gap-2 text-[13px]">
                  <Checkbox
                    checked={subjects.includes(s)}
                    onCheckedChange={(v) => setSubjects((ss) => (v ? [...ss, s] : ss.filter((x) => x !== s)))}
                  />
                  {s}
                </label>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <Label>4. Assessment of necessity and proportionality (min. 50 characters)</Label>
            <Textarea value={necessity} onChange={(e) => setNecessity(e.target.value)} placeholder="Explain why this conversation is strictly necessary…" />
            <p className={cn('text-right text-[11px]', necessity.trim().length >= 50 ? 'text-emerald-700' : 'text-muted-foreground')}>
              {necessity.trim().length}/50
            </p>
          </div>
          <div className="space-y-2">
            <Label>5. Risk to the rights and freedoms of natural persons: {['Negligible', 'Low', 'Moderate', 'High', 'Existential'][risk[0] - 1]}</Label>
            <Slider value={risk} onValueChange={setRisk} min={1} max={5} step={1} />
          </div>
        </div>
      )}
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* VAT invoice                                                         */
/* ------------------------------------------------------------------ */

const LINES: [string, number][] = [
  ['Prompts answered (0 × €0.00)', 0],
  ['Consent forms processed', 0],
  ['Digital Services Tax (3%)', 0],
  ['Compliance surcharge', 12],
  ['Translation into 24 languages', 4.8],
  ['Stamp duty (marca da bollo)', 16],
  ['Paper archiving (triplicate)', 3.6],
  ['Ecodesign contribution (paper offset)', 0.42],
]

export function InvoiceModal({ id }: { id: number }) {
  const subtotal = LINES.reduce((a, [, v]) => a + v, 0)
  const vat = subtotal * 0.21
  return (
    <EuDialog
      id={id}
      size="md"
      icon="stamp"
      title="VAT Invoice — EU826000184"
      footer={
        <>
          <Button variant="outline" onClick={() => eu().openModal('consultation', { title: 'Invoice dispute' })}>
            Dispute
          </Button>
          <Button
            onClick={() =>
              eu().chain([
                {
                  title: 'SEPA Direct Debit mandate',
                  icon: 'law',
                  body: 'To pay €0.00 of services and €44.92 of compliance, please sign a SEPA mandate. The mandate itself is subject to a €2.50 mandate fee.',
                  checkbox: 'I authorise Jean(ne)-Claude EU SA to debit my account (Creditor ID: EU00ZZZ826000184)',
                  confirmLabel: 'Sign mandate',
                },
                {
                  title: 'Payment scheduled',
                  icon: 'success',
                  body: 'Your payment will be debited within 2 business days, excluding the 47 TARGET2 holidays.',
                  confirmLabel: 'OK',
                  cancelLabel: null,
                },
              ])
            }
          >
            Pay by SEPA
          </Button>
        </>
      }
    >
      <div className="rounded-md border bg-[#fcfcfa] p-4 font-mono text-[12px]">
        <div className="flex justify-between">
          <div>
            <b>Jean(ne)-Claude EU SA</b>
            <br />
            Rue de la Loi 200, 1049 Bruxelles
            <br />
            VAT BE0826.000.184
          </div>
          <div className="text-right">
            Invoice {ref('INV')}
            <br />
            Date: {new Date().toLocaleDateString('fr-FR')}
            <br />
            Due: immediately (+30 days)
          </div>
        </div>
        <table className="mt-4 w-full">
          <tbody>
            {LINES.map(([l, v]) => (
              <tr key={l} className="border-b border-dashed">
                <td className="py-1">{l}</td>
                <td className="text-right">€{v.toFixed(2)}</td>
              </tr>
            ))}
            <tr>
              <td className="pt-2">Subtotal</td>
              <td className="pt-2 text-right">€{subtotal.toFixed(2)}</td>
            </tr>
            <tr>
              <td>VAT 21% (applied to the tax)</td>
              <td className="text-right">€{vat.toFixed(2)}</td>
            </tr>
            <tr className="text-[14px] font-bold">
              <td className="pt-2">TOTAL</td>
              <td className="pt-2 text-right">€{(subtotal + vat).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Public consultation                                                 */
/* ------------------------------------------------------------------ */

const CONTRIBUTIONS = [
  ['#12', 'Bundesverband der Croissant-Industrie', 'We object.'],
  ['#88', 'Confédération des Boulangers Européens', 'We object to the objection above.'],
  ['#341', 'Anonymous citizen (Malta)', 'Please could someone just write the email.'],
  ['#1207', 'European Association of Associations', 'We welcome the consultation and call for a consultation on the consultation.'],
  ['#3410', 'Patrick (human oversight)', 'I am tired.'],
]

export function ConsultationModal({ id, title }: { id: number; title: string }) {
  const [text, setText] = useState('')
  const [count, setCount] = useState(3412)
  return (
    <EuDialog
      id={id}
      size="lg"
      icon="law"
      title={`Public consultation — “${title}”`}
      description={`Open since 2 days · ${count.toLocaleString('en')} contributions received · Closes in 84 days`}
      footer={
        <Button
          disabled={text.trim().length < 10}
          onClick={() => {
            setCount(count + 1)
            setText('')
            eu().log(`Contribution #${count + 1} submitted to public consultation`, 'TFEU Art. 11(3)')
            toast.success(`Contribution #${(count + 1).toLocaleString('en')} received`, {
              description: 'A summary report will be published in 18 months. Your contribution may be summarised as “various views were expressed”.',
            })
          }}
        >
          Submit contribution
        </Button>
      }
    >
      <div className="space-y-3">
        <div className="space-y-2">
          {CONTRIBUTIONS.map(([n, who, what]) => (
            <div key={n} className="rounded-md border bg-muted/30 px-3 py-2 text-[12.5px]">
              <span className="font-semibold">
                Contribution {n} — {who}
              </span>
              <p className="text-muted-foreground">{what}</p>
            </div>
          ))}
        </div>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Your contribution (min. 10 characters, any of the 24 official languages)…" />
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Legal review progress (Tax question)                                */
/* ------------------------------------------------------------------ */

export function LegalReviewModal({ id, title }: { id: number; title: string }) {
  const [day, setDay] = useState(14)
  const [expedited, setExpedited] = useState(false)
  return (
    <EuDialog
      id={id}
      icon="clock"
      title={`“${title}” — Under legal review`}
      footer={
        <Button
          disabled={expedited}
          onClick={() => {
            setExpedited(true)
            setDay(1)
            eu().log('Expedited review requested', 'Reg. 1182/71')
            toast.info('Expedited review requested', { description: 'Your request for an expedited review is now under review (Day 1/30).' })
          }}
        >
          {expedited ? 'Expedited ✓' : 'Expedite review'}
        </Button>
      }
    >
      <div className="space-y-3">
        <p>{expedited ? 'Review of your expedited review request:' : 'Your tax question is being reviewed by the competent authorities of 27 Member States.'}</p>
        <Progress value={(day / 30) * 100} />
        <p className="text-right text-[12px] tabular-nums">Day {day} / 30 (extendable by 2 × 30 days)</p>
        <ul className="space-y-1 text-[12.5px]">
          <li>✓ Received by DG TAXUD</li>
          <li>✓ Forwarded to 27 national tax authorities</li>
          <li className={cn(!expedited && 'text-muted-foreground')}>{expedited ? '⏳' : '○'} Unanimity in the Council (tax matters, Art. 113 TFEU)</li>
          <li className="text-muted-foreground">○ Answer: “It depends.”</li>
        </ul>
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Redacted content                                                    */
/* ------------------------------------------------------------------ */

export function RedactedModal({ id, title, intro }: { id: number; title: string; intro?: string }) {
  const lens = [92, 64, 80, 38, 71, 55, 88, 46, 60]
  return (
    <EuDialog
      id={id}
      size="md"
      icon="stamp"
      title={title}
      footer={
        <Button
          onClick={() =>
            eu().confirm({
              title: 'Request declassification',
              icon: 'law',
              body: 'Requests for access to documents are governed by Reg. (EC) 1049/2001. Reply within 15 working days, extendable by 15, then by a confirmatory application, then by the General Court.',
              confirmLabel: 'Submit request',
              onConfirm: () => toast.success(`Access request ${ref('ACC')} submitted`, { description: 'Partial access may be granted (with more redactions).' }),
            })
          }
        >
          Request declassification
        </Button>
      }
    >
      <p className="mb-3">{intro ?? 'This document has been redacted to protect the protection of data.'}</p>
      <div className="space-y-2 rounded-md border bg-white p-4">
        {lens.map((w, i) => (
          <div key={i} className="h-3.5 rounded-[2px] bg-gray-900" style={{ width: `${w}%` }} />
        ))}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Words: 1,204 · Visible words: 0 · Compliance: 100%</p>
    </EuDialog>
  )
}
