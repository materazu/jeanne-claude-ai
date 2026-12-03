import { useState, type ReactNode } from 'react'
import { FiBox, FiDownload, FiLock, FiTrash2 } from 'react-icons/fi'
import { LuSnowflake } from 'react-icons/lu'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Flag } from '@/components/eu/Flag'
import { MEMBER_STATES } from '@/data'
import { cn } from '@/lib/utils'
import { useT, type TKey } from '@/i18n'
import { eu, pick, ref, useEU } from '@/store'

/* Reference categorical palette (dataviz skill, light mode, fixed order) */
const S = ['#257de0', '#f47230', '#00b894', '#f2a600']
const EU_BLUE = '#113082'
const AXIS = { fontSize: 11, fill: '#666' }

function Page({ title, subtitle, actions, children }: { title: TKey; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  const t = useT()
  return (
    <section className="thin-scroll min-w-0 flex-1 bg-[#fafbfd] px-3 pt-4 pb-10 md:overflow-y-auto md:px-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h1 className="text-[19px] font-semibold text-gray-900">{t(title)}</h1>
          {subtitle && <p className="text-[12.5px] text-gray-500">{subtitle}</p>}
        </div>
        <div className="flex gap-2">{actions}</div>
      </div>
      {children}
    </section>
  )
}

function Card({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-lg border bg-white p-4 shadow-xs', className)}>
      {title && <h3 className="mb-3 text-[13px] font-semibold text-gray-900">{title}</h3>}
      {children}
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card>
      <div className="text-[11.5px] text-gray-500">{label}</div>
      <div className="mt-1 text-[26px] leading-none font-bold text-gray-900 tabular-nums">{value}</div>
      <div className="mt-1.5 text-[11px] text-gray-500">{hint}</div>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* Projects (frozen)                                                   */
/* ------------------------------------------------------------------ */

const PROJECTS = [
  { name: 'Email to grandma', since: 'Frozen since 12/03/2025', reason: 'Disagreement on the definition of “grandma” (Art. 4(1) vs national law)' },
  { name: 'Croissant recipe', since: 'Frozen since 01/09/2025', reason: 'PGI application pending (France vs Austria, “Kipferl” dispute)' },
  { name: 'Weekend plans', since: 'Frozen since 18/11/2025', reason: 'Working Time Directive: weekends are out of scope' },
]

export function ProjectsView() {
  return (
    <Page title="nav.projects" subtitle="3 projects · 3 frozen · 0 thawed (record: 0)">
      <div className="grid gap-3 md:grid-cols-3">
        {PROJECTS.map((p) => (
          <Card key={p.name} className="relative overflow-hidden border-sky-200 bg-gradient-to-b from-sky-50 to-white">
            <LuSnowflake className="absolute -top-3 -right-3 size-20 text-sky-200" />
            <h3 className="relative text-[15px] font-semibold">{p.name}</h3>
            <Badge className="relative mt-1 bg-sky-100 text-sky-800">
              <LuSnowflake /> Frozen
            </Badge>
            <p className="relative mt-3 text-[12px] text-gray-600">{p.since}</p>
            <p className="relative mt-1 text-[12px] text-gray-600 italic">{p.reason}</p>
            <Button className="relative mt-4 w-full" variant="outline" onClick={() => eu().openModal('vote', { project: p.name })}>
              Request unfreeze (Council vote)
            </Button>
          </Card>
        ))}
      </div>
    </Page>
  )
}

/* ------------------------------------------------------------------ */
/* Artifacts                                                           */
/* ------------------------------------------------------------------ */

const ARTIFACTS = ['Email draft (v1)', 'Email draft (v1) — certified copy', 'Email draft (v1) — translation (MT)', 'Meeting minutes of the email meeting', 'Annex IV technical documentation', 'Footnote 47']

export function ArtifactsView() {
  return (
    <Page title="nav.artifacts" subtitle="All artifacts are 100% compliant. All artifacts are 100% redacted.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ARTIFACTS.map((a, i) => (
          <button
            key={a}
            onClick={() => eu().openModal('redacted', { title: a })}
            className="rounded-lg border bg-white p-4 text-left shadow-xs transition hover:border-eu/40 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <FiBox className="size-5 text-eu" />
              <span className="rounded bg-[#d4ecd9] px-1.5 py-0.5 text-[10px] font-semibold text-[#1f7a3a]">Compliant</span>
            </div>
            <div className="mt-3 text-[13px] font-semibold">{a}</div>
            <div className="mt-2 space-y-1">
              {[90, 70, 82].map((w, j) => (
                <div key={j} className="h-2 rounded-[1px] bg-gray-900" style={{ width: `${w - i * 4}%` }} />
              ))}
            </div>
            <div className="mt-2 text-[10.5px] text-gray-500">Classification: RESTREINT UE/EU RESTRICTED</div>
          </button>
        ))}
      </div>
    </Page>
  )
}

/* ------------------------------------------------------------------ */
/* Compliance Center                                                   */
/* ------------------------------------------------------------------ */

const BY_REG = [
  { reg: 'GDPR', v: 99.1 },
  { reg: 'AI Act', v: 98.4 },
  { reg: 'DSA', v: 97.9 },
  { reg: 'DMA', v: 96.2 },
  { reg: 'NIS2', v: 95.7 },
  { reg: 'Data Act', v: 94.8 },
  { reg: 'eIDAS 2', v: 93.1 },
  { reg: 'Ecodesign', v: 100 },
]

const PENDING = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({
  m,
  reviews: Math.round(12 * Math.pow(1.55, i)),
}))

const TIME = [
  { k: 'Filling consent forms', v: 62 },
  { k: 'Waiting for review', v: 30 },
  { k: 'Reading notices', v: 7.7 },
  { k: 'Receiving answers', v: 0.3 },
]

const FORMS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => ({
  d,
  Consent: 14 + i * 3,
  DPIA: 4 + ((i * 7) % 5),
  Objections: 6 + ((i * 3) % 4),
}))

const OBLIGATIONS = [
  'Update the record of processing activities',
  'Renew consent for consent renewal',
  'Appoint a deputy DPO for the DPO',
  'Translate the cookie banner into Gaeilge',
  'Archive the archive',
]

export function ComplianceView() {
  const score = useEU((s) => s.score)
  const [done, setDone] = useState<string[]>([])
  const [obligations, setObligations] = useState(OBLIGATIONS)

  const tick = (o: string) => {
    setDone([...done, o])
    eu().log(`Obligation fulfilled: ${o}`, 'GDPR Art. 24')
    setTimeout(() => {
      const extra = pick([
        'Document the fulfilment of the previous obligation',
        'Notify 27 authorities of the fulfilment',
        'Conduct a DPIA on the obligation checklist',
        'Translate the fulfilment notice into 24 languages',
        'Have the fulfilment certified by a notary',
      ])
      setObligations((l) => [...l, `${extra} (#${l.length + 1})`])
      toast.info('New obligation created', { description: 'Fulfilling an obligation creates an obligation to document it.' })
    }, 700)
  }

  return (
    <Page
      title="nav.compliance"
      subtitle="Real-time overview of everything you are complying with."
      actions={
        <Button
          variant="outline"
          onClick={() =>
            eu().confirm({
              title: 'Export compliance report?',
              icon: 'info',
              body: 'The compliance report (529 pages) will be generated, signed, sealed and delivered by diplomatic pouch.',
              confirmLabel: 'Export',
              onConfirm: () => toast.success(`Report ${ref('CMP')} queued`, { description: 'Position in the diplomatic pouch: 1,204.' }),
            })
          }
        >
          <FiDownload /> Export report
        </Button>
      }
    >
      <div className="mb-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Compliance score" value={`${score.toFixed(1)}%`} hint="Target: 100% (unreachable by design)" />
        <Stat label="Applicable regulations" value="412" hint="+7 this week" />
        <Stat label="Open procedures" value="37" hint="Of which 36 about other procedures" />
        <Stat label="Answers delivered" value="0" hint="Fully compliant" />
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="obligations">Obligations ({obligations.length - done.length})</TabsTrigger>
          <TabsTrigger value="certs">Certificates</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-3 grid gap-3 xl:grid-cols-2">
          <Card title="Compliance by regulation (%)">
            <div className="h-60">
              <ResponsiveContainer>
                <BarChart data={BY_REG} layout="vertical" margin={{ left: 10, right: 30 }}>
                  <CartesianGrid horizontal={false} stroke="#eee" />
                  <XAxis type="number" domain={[90, 100]} tick={AXIS} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="reg" tick={AXIS} width={70} axisLine={false} tickLine={false} />
                  <RTooltip cursor={{ fill: '#f2f4fa' }} formatter={(v) => [`${v}%`, 'Compliance']} />
                  <Bar dataKey="v" fill={EU_BLUE} radius={[0, 4, 4, 0]} barSize={14} label={{ position: 'right', fontSize: 10, fill: '#444', formatter: (v: unknown) => `${v}%` }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Pending reviews (2026)">
            <div className="h-60">
              <ResponsiveContainer>
                <AreaChart data={PENDING} margin={{ left: -10, right: 10 }}>
                  <defs>
                    <linearGradient id="pend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={EU_BLUE} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={EU_BLUE} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#eee" />
                  <XAxis dataKey="m" tick={AXIS} axisLine={false} tickLine={false} />
                  <YAxis tick={AXIS} axisLine={false} tickLine={false} />
                  <RTooltip formatter={(v) => [Number(v).toLocaleString('en'), 'Pending reviews']} />
                  <Area type="monotone" dataKey="reviews" stroke={EU_BLUE} strokeWidth={2} fill="url(#pend)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-gray-500">Growth is in line with the Commission's projections (exponential).</p>
          </Card>

          <Card title="How your time is spent">
            <div className="flex items-center gap-4">
              <div className="h-48 w-48 shrink-0">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={TIME} dataKey="v" nameKey="k" innerRadius={52} outerRadius={80} paddingAngle={1} stroke="#fff" strokeWidth={2}>
                      {TIME.map((t, i) => (
                        <Cell key={t.k} fill={S[i]} />
                      ))}
                    </Pie>
                    <RTooltip formatter={(v, n) => [`${v}%`, n]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="space-y-2 text-[12.5px]">
                {TIME.map((t, i) => (
                  <li key={t.k} className="flex items-center gap-2">
                    <span className="size-3 rounded-sm" style={{ background: S[i] }} />
                    <span className="text-gray-700">{t.k}</span>
                    <span className="ml-auto pl-3 font-semibold tabular-nums">{t.v}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card title="Forms submitted this week">
            <div className="h-48">
              <ResponsiveContainer>
                <BarChart data={FORMS} margin={{ left: -15, right: 10 }}>
                  <CartesianGrid vertical={false} stroke="#eee" />
                  <XAxis dataKey="d" tick={AXIS} axisLine={false} tickLine={false} />
                  <YAxis tick={AXIS} axisLine={false} tickLine={false} />
                  <RTooltip cursor={{ fill: '#f2f4fa' }} />
                  <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Consent" stackId="a" fill={S[0]} stroke="#fff" strokeWidth={1} />
                  <Bar dataKey="DPIA" stackId="a" fill={S[1]} stroke="#fff" strokeWidth={1} />
                  <Bar dataKey="Objections" stackId="a" fill={S[2]} stroke="#fff" strokeWidth={1} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="obligations" className="mt-3">
          <Card title="Pending obligations">
            <div className="space-y-1.5">
              {obligations.map((o) => (
                <label key={o} className={cn('flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-[13px]', done.includes(o) && 'bg-muted/50 text-gray-400 line-through')}>
                  <Checkbox checked={done.includes(o)} disabled={done.includes(o)} onCheckedChange={() => tick(o)} />
                  {o}
                </label>
              ))}
            </div>
            <Progress className="mt-3" value={(done.length / obligations.length) * 100} />
            <p className="mt-1 text-[11px] text-gray-500">
              {done.length} / {obligations.length} fulfilled — completion is asymptotic.
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="certs" className="mt-3 grid gap-3 md:grid-cols-3">
          {['ISO 27001 (Information security)', 'ISO 9001 (Quality of hesitation)', 'CE marking (like your toaster)', 'EN 301 549 (Accessibility)', 'EU Ecolabel (idle AI)', 'Certificate of Digital Europe Compliance'].map((c) => (
            <Card key={c}>
              <div className="text-[13px] font-semibold">{c}</div>
              <div className="mt-1 text-[11.5px] text-emerald-700">✓ Valid until revoked</div>
              <Button variant="link" className="h-auto p-0 text-[12px]" onClick={() => eu().openModal('certificate')}>
                View certificate
              </Button>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </Page>
  )
}

/* ------------------------------------------------------------------ */
/* Audit Log                                                           */
/* ------------------------------------------------------------------ */

export function AuditView() {
  const audit = useEU((s) => s.audit)
  return (
    <Page
      title="nav.audit"
      subtitle={`${audit.length} entries · Every action you take is logged here, transparently, for your protection.`}
      actions={
        <>
          <Button
            variant="outline"
            onClick={() =>
              eu().chain([
                {
                  title: 'Export audit log?',
                  icon: 'law',
                  body: 'The audit log contains personal data. Exporting it requires consent.',
                  checkbox: 'I consent to the export of the log of my consents',
                  confirmLabel: 'Export',
                  onConfirm: () => toast.success(`Export ${ref('AUD')} queued (CD-ROM, 30 days).`),
                },
              ])
            }
          >
            <FiDownload /> Export
          </Button>
          <Button
            variant="destructive"
            onClick={() =>
              eu().confirm({
                title: 'Delete the audit log?',
                icon: 'danger',
                danger: true,
                body: 'The audit log will be deleted. The deletion will be logged in the audit log.',
                confirmLabel: 'Delete log',
                onConfirm: () => {
                  eu().log('Audit log deletion requested — request logged, log retained (Art. 17(3)(b))', 'GDPR Art. 17(3)(b)')
                  toast.info('Deletion logged.', { description: 'The log was retained in order to log the deletion.' })
                },
              })
            }
          >
            <FiTrash2 /> Delete log
          </Button>
        </>
      }
    >
      <div className="rounded-lg border bg-white shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Time</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Legal basis</TableHead>
              <TableHead className="w-32">Hash (SHA-0)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {audit.map((a) => (
              <TableRow key={a.id} className="animate-pop text-[12.5px]">
                <TableCell className="font-mono text-gray-500">{a.time}</TableCell>
                <TableCell className="max-w-[380px] truncate whitespace-normal">{a.action}</TableCell>
                <TableCell className="text-gray-600">{a.article}</TableCell>
                <TableCell className="font-mono text-[11px] text-gray-400">{a.hash}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Page>
  )
}

/* ------------------------------------------------------------------ */
/* Carbon footprint                                                    */
/* ------------------------------------------------------------------ */

const CARBON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => ({
  d,
  Paperwork: 380 + ((i * 47) % 120) + i * 30,
  Answers: i === 2 ? 0.4 : 0,
}))

export function CarbonView() {
  const audit = useEU((s) => s.audit)
  return (
    <Page title="nav.carbon" subtitle="Corporate Sustainability Reporting Directive (CSRD) — ESRS E1 disclosure">
      <div className="mb-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="CO₂ per answer" value="0.002 g" hint="Because there are almost no answers" />
        <Stat label="CO₂ per consent form" value="412 g" hint="1 g per trusted partner" />
        <Stat label="Your session" value={`${(audit.length * 3.7).toFixed(0)} g`} hint={`${audit.length} logged actions × 3.7 g`} />
        <Stat label="Trees planted" value="−3" hint="We printed everything for archiving" />
      </div>
      <Card title="Daily emissions by activity (g CO₂e)">
        <div className="h-64">
          <ResponsiveContainer>
            <LineChart data={CARBON} margin={{ left: -10, right: 20 }}>
              <CartesianGrid vertical={false} stroke="#eee" />
              <XAxis dataKey="d" tick={AXIS} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS} axisLine={false} tickLine={false} />
              <RTooltip />
              <Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="Paperwork" stroke={S[0]} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Answers" stroke={S[1]} strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-[12px] text-gray-600">
          Jean(ne)-Claude is the most energy-efficient AI in the world: by not answering, they save up to 99.9% of the emissions of a conventional AI.
        </p>
      </Card>
      <div className="mt-3 flex gap-2">
        <Button onClick={() => eu().setView('subsidies')}>Offset my footprint (apply for a subsidy)</Button>
        <Button
          variant="outline"
          onClick={() =>
            eu().confirm({
              title: 'Plant a tree?',
              icon: 'info',
              body: 'Planting a tree requires a permit, an environmental impact assessment, and a public consultation (Dir. 2011/92/EU).',
              confirmLabel: 'Start the procedure',
              onConfirm: () => eu().openModal('consultation', { title: 'Planting one (1) tree' }),
            })
          }
        >
          Plant a tree
        </Button>
      </div>
    </Page>
  )
}

/* ------------------------------------------------------------------ */
/* Subsidies                                                           */
/* ------------------------------------------------------------------ */

export function SubsidiesView() {
  const [acronym, setAcronym] = useState('')
  const [summary, setSummary] = useState('')
  const [partners, setPartners] = useState<string[]>(['FR'])
  const [status, setStatus] = useState<'draft' | 'submitted'>('draft')

  const addPartner = () => {
    const next = MEMBER_STATES.map(([c]) => c as string).find((c) => !partners.includes(c) && Math.random() > 0.5) ?? 'MT'
    setPartners([...partners, next])
  }

  const submit = () => {
    if (partners.length < 3)
      return eu().confirm({
        title: 'Eligibility check failed',
        icon: 'warning',
        body: 'Consortia must include legal entities from at least 3 different Member States. Your consortium currently has ' + partners.length + '.',
        confirmLabel: 'Find partners',
        cancelLabel: null,
      })
    eu().chain(
      [
        {
          title: 'Declaration of honour',
          icon: 'law',
          body: 'I declare on my honour that I am not in a situation of bankruptcy, that I have not been convicted of fraud, and that I genuinely need €2.4M to write an email.',
          checkbox: 'I so declare',
          confirmLabel: 'Sign',
        },
        {
          title: 'Submitting to the Funding & Tenders Portal',
          icon: 'clock',
          processing: 4,
          processingLabel: 'Uploading Part B (max. 45 pages, Times New Roman 11, margins 15 mm)…',
          body: (
            <>
              ✓ Proposal <b>{acronym || 'EMAIL-4-ALL'}</b> submitted.
              <br />
              Evaluation: 8 months. Success rate: 0.4%. Please do not prompt in the meantime.
            </>
          ),
          confirmLabel: 'OK',
          cancelLabel: null,
          onConfirm: () => setStatus('submitted'),
        },
      ],
      () => eu().log(`Grant proposal ${acronym || 'EMAIL-4-ALL'} submitted`, 'Reg. (EU) 2021/695 (Horizon Europe)'),
    )
  }

  return (
    <Page title="nav.subsidies" subtitle="Horizon Europe — Call HORIZON-CL4-2027-PROMPT-01: “Writing one (1) email with AI”">
      <div className="grid gap-3 xl:grid-cols-[2fr_1fr]">
        <Card title="Proposal (Part A)">
          {status === 'submitted' ? (
            <div className="space-y-2 text-[13px]">
              <p className="font-semibold text-emerald-700">✓ Proposal submitted — under evaluation.</p>
              <Progress value={2} />
              <p className="text-gray-500">Evaluation progress: 2% (month 0 of 8). Next step: Evaluation Summary Report.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <Label>Project acronym (must be a pun)</Label>
                <Input value={acronym} onChange={(e) => setAcronym(e.target.value.toUpperCase())} placeholder="e.g. E-MAIL-ADE" />
              </div>
              <div className="space-y-1">
                <Label>Abstract (max. 2,000 characters, no line breaks, no hope)</Label>
                <Textarea value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="This project aims to leverage synergies to write one email…" />
              </div>
              <div className="space-y-2">
                <Label>Consortium ({partners.length} / min. 3 Member States)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {partners.map((p) => (
                    <span key={p} className="flex items-center gap-1 rounded border bg-muted/50 px-2 py-0.5 text-[12px]">
                      <Flag code={p} /> {MEMBER_STATES.find(([c]) => c === p)?.[1] ?? p}
                    </span>
                  ))}
                  <Button size="xs" variant="outline" onClick={addPartner}>
                    + Add partner
                  </Button>
                </div>
              </div>
              <Button onClick={submit}>Submit proposal</Button>
            </div>
          )}
        </Card>
        <Card title="Call information">
          <ul className="space-y-1.5 text-[12.5px] text-gray-700">
            <li>
              <b>Budget:</b> €2,400,000
            </li>
            <li>
              <b>Type of action:</b> Research & Innovation Action
            </li>
            <li>
              <b>TRL:</b> 2 → 3 (from “idea of an email” to “draft”)
            </li>
            <li>
              <b>Deadline:</b> 17:00:00.000 Brussels time
            </li>
            <li>
              <b>Expected impact:</b> one email, sent
            </li>
          </ul>
          <div className="mt-3 flex items-center gap-2 rounded bg-amber-50 p-2 text-[11.5px] text-amber-900">
            <FiLock /> Lump-sum funding: you will be paid only if the email is sent.
          </div>
        </Card>
      </div>
    </Page>
  )
}
