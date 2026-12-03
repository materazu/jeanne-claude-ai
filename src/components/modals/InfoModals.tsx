import { useEffect, useRef, useState } from 'react'
import { FiArrowDown, FiCoffee, FiSend, FiStar } from 'react-icons/fi'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip as RTooltip, XAxis } from 'recharts'
import { toast } from 'sonner'
import { Countdown, EuDialog, useFakeProgress } from './base'
import { Stars } from '@/components/eu/EuLogo'
import { Flag } from '@/components/eu/Flag'
import { scoreLabel } from '@/components/eu/RightPanel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { FOOTNOTES, LEGAL_CLAUSES, LEGAL_DOCS, MEMBER_STATES, STATUS_SERVICES, SURVEY_QUESTIONS } from '@/data'
import { cn } from '@/lib/utils'
import { eu, pick, ref, useEU } from '@/store'

/* ------------------------------------------------------------------ */
/* Governance process                                                  */
/* ------------------------------------------------------------------ */

const GOV = [
  ['Your prompt', 'instant'],
  ['DPO pre-screening', '5 working days'],
  ["Comité d'éthique numérique", 'next session: Thursday (monthly)'],
  ['National authorities (CNIL, BfDI, AEPD, Garante)', '6–10 working days'],
  ['EDPB consistency mechanism (Art. 63 GDPR)', '8 weeks (+6)'],
  ['European AI Office (Brussels)', '3 months'],
  ['Council working party on Digital Questions', '2 meetings'],
  ['Trilogue', 'until 4 a.m.'],
  ['Publication in the Official Journal (series L)', '20 days'],
  ['Transposition period', '24 months'],
  ['Your answer', '✨'],
]

export function GovernanceModal({ id }: { id: number }) {
  return (
    <EuDialog
      id={id}
      size="md"
      icon="law"
      title="Governance process"
      description="How your prompt becomes an answer, in 11 simple steps."
      footer={
        <>
          <Button
            variant="outline"
            onClick={() =>
              eu().confirm({
                title: 'Lodge an appeal',
                icon: 'law',
                body: 'Appeals follow the same governance process (11 steps), starting from step 1.',
                confirmLabel: 'Lodge appeal',
                onConfirm: () => toast.success(`Appeal ${ref('APL')} lodged`, { description: 'Estimated outcome: 2031.' }),
              })
            }
          >
            Appeal
          </Button>
          <Button onClick={() => eu().closeModal(id)}>Understood</Button>
        </>
      }
    >
      <ol className="space-y-0">
        {GOV.map(([label, time], i) => (
          <li key={label}>
            <div
              className={cn(
                'flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-[13px]',
                i === 0 || i === GOV.length - 1 ? 'border-eu bg-eu text-white' : 'bg-white',
                i === 2 && 'border-red-300 bg-red-50',
              )}
            >
              <span className="font-medium">
                {i + 1}. {label}
                {i === 2 && <span className="ml-2 inline-block rounded bg-red-600 px-1.5 align-middle text-[10px] whitespace-nowrap text-white">YOU ARE HERE</span>}
              </span>
              <span className={cn('shrink-0 text-right text-[11px]', i === 0 || i === GOV.length - 1 ? 'text-white/80' : 'text-muted-foreground')}>{time}</span>
            </div>
            {i < GOV.length - 1 && <FiArrowDown className="mx-auto my-0.5 text-muted-foreground" />}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-center text-[12px] font-semibold">Total estimated time: 4 years, 7 months and 1 trilogue night.</p>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Legal documents (scroll to bottom to accept)                        */
/* ------------------------------------------------------------------ */

export function LegalModal({ id, doc = 'terms', title }: { id: number; doc?: string; title?: string }) {
  const meta = LEGAL_DOCS[doc] ?? LEGAL_DOCS.terms
  const [page, setPage] = useState(1)
  const [bottom, setBottom] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    box.current?.scrollTo({ top: 0 })
    setBottom(false)
  }, [page])

  return (
    <EuDialog
      id={id}
      size="lg"
      icon="law"
      title={title ?? meta.title}
      description={`Page ${page} of ${meta.pages.toLocaleString('en')} · Consolidated version · All 24 language versions equally authentic`}
      footer={
        <>
          <Button variant="outline" onClick={() => toast(`Download started: ${meta.pages} pages (1.2 GB, PDF/A-3)`, { description: 'Estimated time: 3 h 40 min on a 4G connection.' })}>
            Download PDF
          </Button>
          <Button disabled={!bottom} onClick={() => setPage(page + 1)}>
            {bottom ? `I have read page ${page} — continue to page ${page + 1}` : 'Scroll to the bottom to continue'}
          </Button>
        </>
      }
    >
      <div ref={box} onScroll={(e) => {
        const el = e.currentTarget
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setBottom(true)
      }} className="thin-scroll max-h-[50vh] space-y-3 overflow-y-auto rounded-md border bg-[#fcfcfa] p-4 font-serif text-[13px] text-gray-800">
        {doc === 'legal' && page === 1 && <RealNotice />}
        {Array.from({ length: 14 }, (_, i) => {
          const n = (page - 1) * 14 + i + 1
          return (
            <p key={n}>
              <b>Article {n}.</b> {LEGAL_CLAUSES[(n * 5 + page) % LEGAL_CLAUSES.length]}
            </p>
          )
        })}
        <p className="text-center text-[11px] text-muted-foreground italic">— end of page {page} —</p>
      </div>
    </EuDialog>
  )
}

/** The only non-parodic content of the site */
function RealNotice() {
  const link = 'text-eu underline underline-offset-2'
  return (
    <div className="rounded-md border border-eu/25 bg-eu-sky/50 p-3 font-sans text-[12.5px] leading-relaxed text-gray-800">
      <p className="mb-1 font-semibold text-eu">Real information (no parody in this box, we promise)</p>
      <p>
        Jean(ne)-Claude-AI is a parody. It is not affiliated with, endorsed by or connected to the European Union, its institutions or any AI provider.
      </p>
      <p className="mt-1.5">
        Designed and built by{' '}
        <a href="https://supralab.fr" target="_blank" rel="noopener" className={link}>
          Supralab.fr
        </a>
        . Source code:{' '}
        <a href="https://github.com/materazu/jeanne-claude-ai" target="_blank" rel="noopener" className={link}>
          github.com/materazu/jeanne-claude-ai
        </a>
        .
      </p>
      <p className="mt-1.5">
        Hosting: Firebase Hosting (Google). Audience measurement: Cloudflare Web Analytics, without cookies or personal data. Nothing you type is sent
        anywhere: prompts never leave your browser.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Accessibility settings (they actually work)                         */
/* ------------------------------------------------------------------ */

export function A11yModal({ id }: { id: number }) {
  const a11y = useEU((s) => s.a11y)
  const set = (patch: Partial<typeof a11y>) => {
    eu().set((s) => ({ a11y: { ...s.a11y, ...patch } }))
    eu().log(`Accessibility setting changed: ${Object.keys(patch).join(', ')}`, 'EAA Dir. (EU) 2019/882')
  }
  const row = (label: string, hint: string, control: React.ReactNode) => (
    <div className="flex items-center justify-between gap-4 border-b py-2.5 last:border-0">
      <div>
        <div className="text-[13px] font-medium text-gray-900">{label}</div>
        <div className="text-[11.5px] text-muted-foreground">{hint}</div>
      </div>
      {control}
    </div>
  )
  return (
    <EuDialog id={id} icon="info" title="Accessibility settings" description="European Accessibility Act (Dir. (EU) 2019/882) · EN 301 549 v3.2.1">
      {row(
        `Text size: ${a11y.fontScale}%`,
        'Enlarges everything, including the small print.',
        <Slider className="w-36" value={[a11y.fontScale]} min={85} max={130} step={5} onValueChange={(v) => set({ fontScale: v[0] })} />,
      )}
      {row('High contrast', 'Makes the red banners even redder.', <Switch checked={a11y.contrast} onCheckedChange={(v) => set({ contrast: v })} />)}
      {row('Dyslexia-friendly font', 'Approved by the Comité typographique européen.', <Switch checked={a11y.dyslexia} onCheckedChange={(v) => set({ dyslexia: v })} />)}
      {row('Reduce motion', 'Stops the banners from shaking (not from appearing).', <Switch checked={a11y.reduceMotion} onCheckedChange={(v) => set({ reduceMotion: v })} />)}
      {row('Bureaucratic mode', 'Grayscale, like a 1987 photocopy.', <Switch checked={a11y.grayscale} onCheckedChange={(v) => set({ grayscale: v })} />)}
      {row(
        'Plain language',
        'Explains legal texts in simple words.',
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <Switch disabled />
            </span>
          </TooltipTrigger>
          <TooltipContent>Not available: no legal text can be expressed in plain language.</TooltipContent>
        </Tooltip>,
      )}
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Help desk                                                           */
/* ------------------------------------------------------------------ */

const AGENT_REPLIES = [
  'Bonjour, merci de remplir le formulaire H-27b.',
  'Votre demande relève du service compétent. Le service compétent n\'est pas compétent.',
  'I have forwarded your question to the unit responsible for forwarding questions.',
  'Please note our office is closed on Mondays, Fridays and Wednesday afternoons.',
  'Could you please resend your message in one of the other 23 languages?',
  'Your ticket has been escalated to level 2. Level 2 is on a training seminar in Lisbon.',
  'Have you tried accepting the cookies?',
]

export function HelpModal({ id }: { id: number }) {
  const [queue, setQueue] = useState(4812)
  const [msgs, setMsgs] = useState<{ me: boolean; text: string }[]>([
    { me: false, text: 'Bienvenue au service d\'assistance. Un agent va vous répondre (heures d\'ouverture : mardi et jeudi, 10h00–11h30 CET).' },
  ])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setQueue((q) => q + Math.floor(Math.random() * 4)), 1200)
    return () => clearInterval(t)
  }, [])

  const send = () => {
    if (!text.trim()) return
    setMsgs((m) => [...m, { me: true, text: text.trim() }])
    setText('')
    setTyping(true)
    eu().log('Help request sent', 'Dir. 2011/83/EU Art. 21')
    setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { me: false, text: pick(AGENT_REPLIES) }])
    }, 1800 + Math.random() * 1500)
  }

  return (
    <EuDialog id={id} icon="info" title="Help & Support" description={`You are number ${queue.toLocaleString('en')} in the queue (and rising).`}>
      <div className="space-y-2">
        <div className="thin-scroll h-56 space-y-2 overflow-y-auto rounded-md border bg-muted/30 p-2.5">
          {msgs.map((m, i) => (
            <div key={i} className={cn('max-w-[85%] rounded-lg px-3 py-1.5 text-[12.5px]', m.me ? 'ml-auto bg-eu text-white' : 'bg-white shadow-xs')}>
              {!m.me && <div className="text-[10px] font-semibold text-eu">Claude-Marie, Agent (Grade AST3)</div>}
              {m.text}
            </div>
          ))}
          {typing && <div className="text-[11px] text-muted-foreground italic">Claude-Marie is typing (in triplicate)…</div>}
        </div>
        <div className="flex gap-2">
          <Input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Describe your problem…" />
          <Button size="icon" onClick={send} aria-label="Send">
            <FiSend />
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">Phone: +32 2 000 00 00 (€2.99/min + VAT). Closed on the 47 EU public holidays and during plenary sessions.</p>
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Certificate                                                         */
/* ------------------------------------------------------------------ */

export function CertificateModal({ id }: { id: number }) {
  return (
    <EuDialog
      id={id}
      size="lg"
      title="Certificate of Conformity"
      footer={
        <Button
          onClick={() =>
            eu().confirm({
              title: 'Verifying authenticity…',
              icon: 'stamp',
              processing: 3,
              processingLabel: 'Contacting the issuing authority…',
              body: '✓ Authenticity confirmed by the issuing authority, which is us.',
              confirmLabel: 'Reassuring',
              cancelLabel: null,
            })
          }
        >
          Verify authenticity
        </Button>
      }
    >
      <div className="relative rounded-md border-[6px] border-double border-[#c9a227] bg-[#fffdf3] p-6 text-center font-serif">
        <Stars size={64} color="#c9a227" className="mx-auto" />
        <div className="mt-2 text-[11px] tracking-[0.3em] text-gray-500 uppercase">European Union · Digital Europe</div>
        <h3 className="mt-2 text-2xl font-bold text-eu">Certificate of Digital Europe Compliance</h3>
        <p className="mt-3 text-[13px]">This is to certify that</p>
        <p className="text-xl font-semibold">Jean(ne)-Claude EU SA</p>
        <p className="mx-auto mt-2 max-w-md text-[13px]">
          has demonstrated full compliance with 412 regulations, 96 implementing acts and the general spirit of hesitation that defines our Union.
        </p>
        <div className="mt-5 flex items-end justify-between text-[11px]">
          <div>
            <div className="font-[cursive] text-lg text-eu">J.-C. Dupont</div>
            <div className="border-t border-gray-400 pt-0.5">Head of Certification</div>
          </div>
          <div className="grid size-20 place-items-center rounded-full border-4 border-red-700 text-[9px] font-bold text-red-700 rotate-[-12deg]">
            APPROVED
            <br />
            (pending)
          </div>
          <div>
            <div className="font-[cursive] text-lg text-eu">J.-C. Dupont</div>
            <div className="border-t border-gray-400 pt-0.5">Head of Certification Oversight</div>
          </div>
        </div>
        <p className="mt-3 text-[10px] text-gray-500">Certificate No. DEC-2024-000001 · Valid until revoked · Not valid in Switzerland</p>
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Model card                                                          */
/* ------------------------------------------------------------------ */

const CARD: [string, string][] = [
  ['Model', 'Jean(ne)-Claude Opus 4.7 — Schengen Edition'],
  ['Provider', 'Jean(ne)-Claude EU SA (Luxembourg)'],
  ['Parameters', '27 × 1.2 B (one per Member State, harmonised)'],
  ['Training data', 'Official Journal of the EU, 1952–2026 (all series)'],
  ['Context window', '280 characters (Directive 2024/0204)'],
  ['Knowledge cutoff', 'Pending approval'],
  ['Languages', '24 official + Latin (for legal maxims)'],
  ['Risk classification', 'High (Annex III), precautionary'],
  ['Intended use', 'Hesitation, deliberation, consultation'],
  ['Prohibited uses', 'Answering quickly; answering'],
  ['Energy label', 'A+++ (mostly idle)'],
  ['Human oversight', 'Patrick'],
]

export function ModelCardModal({ id }: { id: number }) {
  return (
    <EuDialog id={id} size="md" icon="info" title="Model card (AI Act Annex IV, abridged — 14,000 pages)">
      <table className="w-full text-[12.5px]">
        <tbody>
          {CARD.map(([k, v]) => (
            <tr key={k} className="border-b last:border-0">
              <td className="py-1.5 pr-4 align-top whitespace-nowrap text-muted-foreground">{k}</td>
              <td className="py-1.5 font-medium text-gray-900">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Footnotes                                                           */
/* ------------------------------------------------------------------ */

export function FootnotesModal({ id }: { id: number }) {
  return (
    <EuDialog id={id} size="md" icon="law" title="Footnotes 1–47">
      <ol className="list-decimal space-y-1 pl-6 text-[12.5px]">
        {FOOTNOTES.map((f, i) => (
          <li key={i}>{f}</li>
        ))}
      </ol>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Council vote (unfreeze project)                                     */
/* ------------------------------------------------------------------ */

export function VoteModal({ id, project }: { id: number; project: string }) {
  const [vetoer] = useState(() => 18 + Math.floor(Math.random() * 9))
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= MEMBER_STATES.length) return
    const t = setTimeout(() => setN(n + 1), 160)
    return () => clearTimeout(t)
  }, [n])
  const done = n >= MEMBER_STATES.length

  return (
    <EuDialog id={id} size="lg" icon="law" title={`Council vote — Unfreeze “${project}”`} description="Unanimity required (Art. 24 TEU, applied by analogy).">
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
        {MEMBER_STATES.map(([code, name], i) => {
          const voted = i < n
          const veto = i === vetoer
          return (
            <div
              key={code}
              className={cn(
                'flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] transition',
                !voted && 'opacity-40',
                voted && !veto && 'border-emerald-300 bg-emerald-50',
                voted && veto && 'border-red-400 bg-red-100 font-semibold text-red-700',
              )}
            >
              <Flag code={code} />
              <span className="truncate">{name}</span>
              <span className="ml-auto">{voted ? (veto ? 'VETO' : '✓') : '…'}</span>
            </div>
          )
        })}
      </div>
      {done && (
        <div className="mt-3 animate-pop rounded-md border border-red-200 bg-red-50 p-3 text-[13px] text-red-800">
          <b>Unanimity not reached</b> ({MEMBER_STATES.length - 1} in favour, 1 veto: {MEMBER_STATES[vetoer][1]}). The project remains frozen. The matter will be
          put back on the agenda of the next European Council (in 3 months), subject to a package deal.
        </div>
      )}
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Mandatory break (Working Time Directive)                            */
/* ------------------------------------------------------------------ */

export function BreakModal({ id }: { id: number }) {
  const [over, setOver] = useState(false)
  const p = useFakeProgress(15, true, () => setOver(true))
  return (
    <EuDialog
      id={id}
      icon="clock"
      title="Mandatory rest break"
      locked={!over}
      footer={over ? <Button onClick={() => eu().closeModal(id)}>Resume work</Button> : undefined}
    >
      <div className="space-y-3 text-center">
        <FiCoffee className="mx-auto size-12 text-eu" />
        <p>
          In accordance with the <b>Working Time Directive 2003/88/EC</b>, Jean(ne)-Claude is entitled to a rest break. Please do not disturb them (pronoun pending harmonisation).
        </p>
        <Progress value={p} />
        <p className="text-[12px] text-muted-foreground">
          {over ? 'Break completed. Next break in 4 minutes.' : (
            <>
              Remaining: <Countdown seconds={15} />s
            </>
          )}
        </p>
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Satisfaction survey                                                 */
/* ------------------------------------------------------------------ */

export function SurveyModal({ id }: { id: number }) {
  const [ratings, setRatings] = useState<number[]>(SURVEY_QUESTIONS.map(() => 0))
  return (
    <EuDialog
      id={id}
      icon="info"
      title="Mandatory satisfaction survey"
      description="Under the Better Regulation guidelines, your satisfaction must be measured."
      footer={
        <Button
          disabled={ratings.some((r) => !r)}
          onClick={() => {
            eu().closeModal(id)
            eu().log('Satisfaction survey submitted (anonymised to 3/5)', 'Better Regulation Toolbox #38')
            toast.success('Thank you for your feedback!', { description: 'Your ratings have been harmonised to 3/5 across all Member States.' })
          }}
        >
          Submit
        </Button>
      }
    >
      <div className="space-y-4">
        {SURVEY_QUESTIONS.map((q, i) => (
          <div key={q}>
            <p className="mb-1 text-[13px]">{q}</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onClick={() => setRatings(ratings.map((r, j) => (j === i ? s : r)))} aria-label={`${s} stars`}>
                  <FiStar className={cn('size-6', s <= ratings[i] ? 'fill-eu-yellow text-amber-500' : 'text-gray-300')} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Status page                                                         */
/* ------------------------------------------------------------------ */

const UPTIME = Array.from({ length: 30 }, (_, i) => ({ d: i + 1, v: [3, 7, 11, 14, 19, 24, 27].includes(i) ? 40 : 100 }))

export function StatusModal({ id }: { id: number }) {
  return (
    <EuDialog id={id} size="md" icon="success" title="System status — All systems compliant">
      <div className="space-y-1.5">
        {STATUS_SERVICES.map((s) => (
          <div key={s.name} className="flex items-center justify-between border-b py-1.5 text-[13px] last:border-0">
            {s.name}
            <span className={cn('rounded px-2 py-0.5 text-[11px] font-medium', s.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800')}>{s.status}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 mb-1 text-[12px] font-medium">Last 30 days (red = scheduled regulatory pause)</p>
      <div className="h-20">
        <ResponsiveContainer>
          <BarChart data={UPTIME}>
            <XAxis dataKey="d" hide />
            <RTooltip formatter={(v) => (v === 100 ? 'Compliant' : 'Regulatory pause')} labelFormatter={(l) => `Day ${l}`} />
            <Bar dataKey="v" radius={2}>
              {UPTIME.map((u) => (
                <Cell key={u.d} fill={u.v === 100 ? '#22a04b' : '#dc2626'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Compliance score explanation                                        */
/* ------------------------------------------------------------------ */

export function ScoreInfoModal({ id }: { id: number }) {
  const score = useEU((s) => s.score)
  const parts: [string, number][] = [
    ['GDPR', 99.1],
    ['AI Act', 98.4],
    ['DSA', 97.9],
    ['Ecodesign', 100],
    ['Your behaviour', Math.max(0, score * 2 - 99)],
  ]
  return (
    <EuDialog id={id} icon="info" title={`Compliance Score: ${score.toFixed(1)}% — ${scoreLabel(score)}`}>
      <div className="space-y-2.5">
        {parts.map(([k, v]) => (
          <div key={k}>
            <div className="flex justify-between text-[12.5px]">
              <span className={cn(k === 'Your behaviour' && 'font-semibold')}>{k}</span>
              <span className="tabular-nums">{v.toFixed(1)}%</span>
            </div>
            <Progress value={v} />
          </div>
        ))}
        <div className="rounded-md bg-eu-sky/60 p-3 text-[12.5px]">
          <b>How to improve your score:</b>
          <ul className="mt-1 list-disc pl-5">
            <li>Consent more often</li>
            <li>Stop closing regulatory notices</li>
            <li>Read the Terms of Service (1,184 pages)</li>
            <li>Avoid mentioning protected pastries</li>
          </ul>
        </div>
      </div>
    </EuDialog>
  )
}
