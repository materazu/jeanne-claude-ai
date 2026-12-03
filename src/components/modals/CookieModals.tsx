import { useEffect, useMemo, useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiSearch } from 'react-icons/fi'
import { toast } from 'sonner'
import { EuDialog } from './base'
import { Flag } from '@/components/eu/Flag'
import { showCookieBanner } from '@/components/eu/CookieBanner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { PARTNERS } from '@/data'
import { eu, ref } from '@/store'

const PER_PAGE = 20
const PAGES = Math.ceil(PARTNERS.length / PER_PAGE)

const closeBanner = (ms: number, reason: string) => {
  eu().set({ cookieBanner: false })
  setTimeout(() => showCookieBanner(reason), ms)
}

/* ------------------------------------------------------------------ */
/* Customize 412 partners                                              */
/* ------------------------------------------------------------------ */

export function CookieCustomize({ id }: { id: number }) {
  const [page, setPage] = useState(0)
  const [visited, setVisited] = useState<Set<number>>(new Set([0]))
  const [query, setQuery] = useState('')
  const [consent, setConsent] = useState<Record<number, boolean>>({})
  const [legit, setLegit] = useState<Record<number, boolean>>({})

  useEffect(() => setVisited((v) => new Set(v).add(page)), [page])

  const filtered = useMemo(
    () => PARTNERS.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())),
    [query],
  )
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const rows = filtered.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)

  const objectLegit = (pid: number, name: string) => {
    setLegit((l) => ({ ...l, [pid]: false }))
    eu().log(`Objection to legitimate interest of "${name}"`, 'GDPR Art. 21(1)')
    setTimeout(() => {
      setLegit((l) => ({ ...l, [pid]: true }))
      toast.error(`${name} rejected your objection`, {
        description: 'The partner demonstrated compelling legitimate grounds which override your interests (Art. 21(1) GDPR).',
      })
    }, 1300)
  }

  const save = () => {
    if (visited.size < PAGES)
      return eu().confirm({
        title: 'Informed choice required',
        icon: 'warning',
        body: (
          <>
            You have reviewed <b>{visited.size} of {PAGES}</b> pages of partners. Consent must be <i>informed</i> (Art. 4(11) GDPR): please review all 412
            partners before saving your choices.
          </>
        ),
        confirmLabel: 'Continue reviewing',
        cancelLabel: null,
      })
    eu().closeModal(id)
    eu().log('Custom cookie choices saved (412 partners)', 'ePrivacy Dir. Art. 5(3)')
    eu().bumpScore(+2)
    toast.success('Your choices have been saved', {
      description: 'They will be communicated to the 412 partners by registered letter within 30 days.',
    })
    closeBanner(90000, 'One of the 412 partners has updated its purposes. Please review your choices again.')
  }

  const acceptAll = () => {
    eu().closeModal(id)
    eu().log('All 412 partners accepted', 'ePrivacy Dir. Art. 5(3)')
    toast.success('Thank you!', { description: 'Your prompts will now be shared with 412 trusted partners (as before).' })
    closeBanner(60000, 'Your cookie consent has expired. Please consent again.')
  }

  return (
    <EuDialog
      id={id}
      size="xl"
      icon="stamp"
      title="Customize 412 trusted regulatory partners"
      description="Manage your preferences for each partner individually. Bulk objection is not available in your jurisdiction."
      footer={
        <>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="sm:mr-auto">
                <Button variant="outline" disabled className="w-full sm:w-auto">
                  Object to all
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>Not available. Please object individually (412 times).</TooltipContent>
          </Tooltip>
          <Button variant="outline" onClick={save}>
            Save choices ({visited.size}/{PAGES} pages reviewed)
          </Button>
          <Button onClick={acceptAll} className="bg-eu-yellow font-semibold text-[#1b2a55] hover:bg-eu-yellow/90">
            Accept all 412
          </Button>
        </>
      }
    >
      <div className="sticky top-0 z-10 flex items-center gap-2 bg-popover pb-2">
        <div className="relative flex-1">
          <FiSearch className="absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Search among 412 partners…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
          />
        </div>
        <span className="text-[12px] whitespace-nowrap text-muted-foreground">
          Page {page + 1} / {pages}
        </span>
        <Button variant="outline" size="icon-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
          <FiChevronLeft />
        </Button>
        <Button variant="outline" size="icon-sm" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
          <FiChevronRight />
        </Button>
      </div>

      <div className="max-h-[52vh] overflow-y-auto rounded-md border thin-scroll">
        <table className="w-full text-[12px]">
          <thead className="sticky top-0 bg-muted text-left text-[11px] text-muted-foreground">
            <tr>
              <th className="px-2 py-1.5">#</th>
              <th className="px-2">Partner</th>
              <th className="px-2">Purpose</th>
              <th className="px-2">Retention</th>
              <th className="px-2 text-center">Consent</th>
              <th className="px-2 text-center">Legitimate interest</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t hover:bg-muted/40">
                <td className="px-2 py-1.5 text-muted-foreground">{p.id}</td>
                <td className="px-2">
                  <span className="flex items-center gap-1.5">
                    <Flag code={p.flag} />
                    {p.name}
                  </span>
                </td>
                <td className="px-2 text-muted-foreground">{p.purpose}</td>
                <td className="px-2 whitespace-nowrap">{p.retention}</td>
                <td className="px-2 text-center">
                  <Switch checked={!!consent[p.id]} onCheckedChange={(v) => setConsent({ ...consent, [p.id]: v })} />
                </td>
                <td className="px-2 text-center">
                  <Switch
                    checked={legit[p.id] ?? true}
                    onCheckedChange={(v) => (v ? setLegit({ ...legit, [p.id]: true }) : objectLegit(p.id, p.name))}
                  />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-muted-foreground">
                  No partner found. A request to create this partner has been forwarded to the Commission.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </EuDialog>
  )
}

/* ------------------------------------------------------------------ */
/* Reject all                                                          */
/* ------------------------------------------------------------------ */

const STUCK_AT = 397

export function CookieReject({ id }: { id: number }) {
  const [n, setN] = useState(0)
  const [phase, setPhase] = useState<'running' | 'stuck' | 'letter' | 'done'>('running')
  const [letterRef] = useState(() => ref('LTR'))
  const [letterSent, setLetterSent] = useState(false)

  useEffect(() => {
    if (phase !== 'running') return
    if (n === STUCK_AT && !letterSent) {
      setPhase('stuck')
      return
    }
    if (n >= PARTNERS.length) {
      setPhase('done')
      return
    }
    const t = setTimeout(() => setN((x) => x + 1), n > 380 ? 90 : 12)
    return () => clearTimeout(t)
  }, [n, phase, letterSent])

  const partner = PARTNERS[Math.min(n, PARTNERS.length - 1)]

  return (
    <EuDialog
      id={id}
      size="md"
      icon={phase === 'stuck' ? 'warning' : 'info'}
      title="Reject all cookies"
      locked={phase === 'running'}
      footer={
        phase === 'stuck' ? (
          <Button onClick={() => setPhase('letter')}>Generate objection letter</Button>
        ) : phase === 'letter' ? (
          <Button
            onClick={() => {
              setLetterSent(true)
              toast.success('Letter queued for printing', { description: 'Nearest certified EU printer: Luxembourg-Kirchberg.' })
              setPhase('running')
            }}
          >
            Send by registered mail & continue
          </Button>
        ) : phase === 'done' ? (
          <>
            <Button
              variant="outline"
              onClick={() => {
                eu().closeModal(id)
                toast.warning('Your rejection could not be remembered.', { description: 'The cookie banner will reappear to ask you again.' })
                closeBanner(8000, 'We forgot your rejection. Please reject again.')
              }}
            >
              Refuse
            </Button>
            <Button
              onClick={() => {
                eu().closeModal(id)
                eu().bumpScore(+0.5)
                eu().log('All cookies rejected (rejection cookie accepted)', 'ePrivacy Dir. Art. 5(3)')
                toast.success('All cookies rejected', { description: 'Except the rejection cookie, and the 412 legitimate-interest cookies.' })
                closeBanner(45000, 'Your rejection has expired. Please reject again.')
              }}
            >
              Accept the rejection cookie
            </Button>
          </>
        ) : undefined
      }
    >
      {(phase === 'running' || phase === 'stuck') && (
        <div className="space-y-3">
          <p>Rejection must be communicated individually to each partner.</p>
          <Progress value={(n / PARTNERS.length) * 100} />
          <div className="flex justify-between text-[12px]">
            <span className="flex items-center gap-1.5 truncate">
              <Flag code={partner.flag} /> {partner.name}
            </span>
            <span className="tabular-nums">
              {n} / {PARTNERS.length}
            </span>
          </div>
          {phase === 'stuck' && (
            <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-[12.5px] text-amber-900">
              <b>Partner #{STUCK_AT} ({partner.name})</b> does not accept electronic objections. Objections must be submitted by{' '}
              <i>Einschreiben mit Rückschein</i> (registered letter with acknowledgement of receipt), in German, on A4 paper (80 g/m²).
            </div>
          )}
        </div>
      )}
      {phase === 'letter' && (
        <div className="rounded-md border bg-[#fffdf5] p-4 font-serif text-[12.5px] leading-relaxed shadow-inner">
          <div className="text-right text-[11px]">Ref. {letterRef}</div>
          <p className="mt-2">Sehr geehrte Damen und Herren,</p>
          <p className="mt-2">
            hiermit widerspreche ich gemäß Art. 21 Abs. 1 DSGVO der Verarbeitung meiner Cookies durch Ihre Behörde, insbesondere der Verarbeitung meiner
            Kekse zu Zwecken der Keksaufsicht.
          </p>
          <p className="mt-2">Mit freundlichen Grüßen,</p>
          <p className="mt-4 font-[cursive] text-eu">Data Subject #48213</p>
        </div>
      )}
      {phase === 'done' && (
        <div className="space-y-2">
          <p className="font-semibold text-emerald-700">✓ 412 / 412 partners notified of your rejection.</p>
          <p>
            To remember that you rejected all cookies, we need to store a <b>rejection cookie</b>. Do you accept the rejection cookie?
          </p>
        </div>
      )}
    </EuDialog>
  )
}

