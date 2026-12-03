import { useEffect, useState, type ReactNode } from 'react'
import { FiCheck, FiHelpCircle, FiInfo, FiSmartphone, FiX } from 'react-icons/fi'
import { toast } from 'sonner'
import { EuLogo, Stars } from './EuLogo'
import { useT } from '@/i18n'
import { diagonalInches } from '@/lib/mobile'
import { cn } from '@/lib/utils'
import { eu, ref, useEU } from '@/store'

/* ------------------------------------------------------------------ */
/* The (entirely fictional) law                                        */
/* ------------------------------------------------------------------ */

const LAW = 'Regulation (EU) 2026/0412 on seated interaction with AI systems'

function DegradedNotice() {
  const d = diagonalInches()
  return (
    <div className="space-y-2.5">
      <p>
        You are accessing Jean(ne)-Claude-AI from a <b>portable terminal</b>. Under {LAW} (the “Seated AI Regulation”), read in conjunction with Council
        Directive 90/270/EEC on work with display screen equipment:
      </p>
      <blockquote className="border-l-2 border-eu/40 pl-3 text-[12.5px] italic">
        “Interactions with an artificial intelligence system shall preferably be carried out from a personal computer with a screen diagonal of at least
        13.3 inches (33.78 cm), by a user in a seated position, during office hours.” — Art. 3(1)
      </blockquote>
      <p>
        The mobile experience is therefore <b>heavily degraded</b>:
      </p>
      <ul className="space-y-1 text-[12.5px]">
        <li>• Your screen (≈ {d.toFixed(1)}″) is {Math.max(0, Math.round((1 - d / 13.3) * 100))}% below the recommended diagonal.</li>
        <li>• Each modal occupies a proportionally larger share of your field of vision.</li>
        <li>• The cookie banner covers about half of your screen (by design).</li>
        <li>• A 3-point mobility penalty applies to your compliance score.</li>
        <li>• Translations of this notice are available on personal computers only.</li>
      </ul>
    </div>
  )
}

/** Shown on demand from the ribbon */
export const explainDegraded = () =>
  eu().confirm({
    title: 'Why is my experience degraded?',
    icon: 'warning',
    body: <DegradedNotice />,
    confirmLabel: 'Noted (still degraded)',
    cancelLabel: null,
  })

/* ------------------------------------------------------------------ */
/* Ribbon (mobile only)                                                */
/* ------------------------------------------------------------------ */

export function MobileRibbon() {
  const t = useT()
  return (
    <button
      onClick={explainDegraded}
      className="flex h-6 shrink-0 items-center justify-center gap-1.5 bg-[repeating-linear-gradient(135deg,#f8d347_0_12px,#f1c40f_12px_24px)] text-[10.5px] font-semibold tracking-wide text-[#3b3410] uppercase md:hidden"
    >
      <FiSmartphone /> {t('mobile.ribbon')} · Reg. (EU) 2026/0412 <FiInfo />
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Off-canvas drawer                                                   */
/* ------------------------------------------------------------------ */

export function Drawer({ side, title, children }: { side: 'nav' | 'panel'; title: ReactNode; children: ReactNode }) {
  const open = useEU((s) => s.drawer === side)
  const close = () => eu().set({ drawer: null })
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])
  if (!open) return null
  const left = side === 'nav'
  return (
    <div className="fixed inset-0 z-[46]" role="dialog" aria-modal aria-label={typeof title === 'string' ? title : undefined}>
      <div className="absolute inset-0 animate-in bg-black/45 fade-in-0" onClick={close} />
      <div
        className={cn(
          'absolute inset-y-0 flex w-[86vw] max-w-[360px] animate-in flex-col bg-white shadow-2xl duration-200',
          left ? 'left-0 slide-in-from-left' : 'right-0 slide-in-from-right',
        )}
      >
        <div className="flex h-12 shrink-0 items-center gap-2 bg-eu px-3 text-white">
          <Stars size={26} />
          <span className="truncate text-[15px] font-semibold">{title}</span>
          <button onClick={close} className="ml-auto rounded p-1 hover:bg-white/10" aria-label="Close">
            <FiX className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* The gate                                                            */
/* ------------------------------------------------------------------ */

const officeHours = () => {
  const d = new Date()
  const h = d.getHours() + d.getMinutes() / 60
  return d.getDay() > 0 && d.getDay() < 6 && h >= 9 && h < 17
}

function openNotice(onAck: () => void) {
  eu().log('Portable terminal detected', 'Reg. (EU) 2026/0412 Art. 3(1)')
  eu().confirm({
    title: 'Degraded mobile experience',
    icon: 'warning',
    wide: true,
    body: <DegradedNotice />,
    readingTime: 6,
    checkbox: 'I acknowledge that I am using a non-recommended terminal, at my own risk and possibly in a non-seated position',
    confirmLabel: 'Accept the degraded experience',
    cancelLabel: 'I will use a computer',
    onConfirm: onAck,
    onCancel: () =>
      toast('Excellent choice.', {
        description: 'This page will wait for you. Walking time to the nearest computer: unknown (no consent to geolocation).',
      }),
  })
}

const enterDegradedMode = () =>
  eu().confirm({
    title: 'Last confirmation before degradation',
    icon: 'stamp',
    processing: 2.5,
    processingLabel: 'Measuring your screen with a certified ruler…',
    body: (
      <>
        You are about to enter the degraded mobile version. Estimated degradation rate: <b>73%</b> (±4%, methodology pending).
        <br />
        <br />
        Your choice will be entered in the <b>Register of Mobile Users</b> (Art. 9 of the Seated AI Regulation).
      </>
    ),
    confirmLabel: 'Enter degraded mode',
    cancelLabel: 'Wait',
    onConfirm: () => {
      eu().set({ mobileGate: false })
      eu().bumpScore(-3)
      eu().log('Degraded mobile mode entered (mobility penalty −3)', 'Reg. (EU) 2026/0412 Art. 9')
      toast.warning('Degraded mode activated', { description: 'Mobility penalty applied: −3 compliance points.' })
      if (matchMedia('(orientation: portrait)').matches)
        setTimeout(
          () => toast.info('Landscape orientation recommended', { description: 'Per EN ISO 9241-303, portrait mode is tolerated on a transitional basis.' }),
          4000,
        )
    },
  })

const sendToComputer = () =>
  eu().chain([
    {
      title: 'Send the link to your computer?',
      icon: 'law',
      body: 'Email, SMS and messaging apps are not sovereign channels. The link will be sent by registered post with acknowledgement of receipt (eIDAS, Reg. (EU) No 910/2014).',
      confirmLabel: 'Send by registered post',
    },
    {
      title: 'Postage',
      icon: 'stamp',
      processing: 3,
      processingLabel: 'Printing the link on certified paper (300 dpi)…',
      body: (
        <>
          Postage: <b>€4.20</b>, payable on delivery. Estimated delivery: <b>6–8 weeks</b>.
          <br />
          <br />
          Once received, please type the link into your computer manually. Copy-pasting from a letter is not supported.
        </>
      ),
      confirmLabel: 'Agree to pay on delivery',
      onConfirm: () => {
        navigator.clipboard?.writeText(`${location.origin}/`).catch(() => {})
        toast.success(`Letter ${ref('REG')} queued`, {
          description: 'Meanwhile, the link was copied to your clipboard (unofficial channel, not recommended).',
        })
      },
    },
  ])

const findComputer = () =>
  eu().confirm({
    title: 'Approved computer locator',
    icon: 'info',
    body: (
      <>
        Your location was not used (no consent). The nearest approved personal computer was therefore determined by default:
        <br />
        <br />
        <b>Berlaymont building</b>, Rue de la Loi 200, 1049 Brussels. Public access on Tuesdays, 9:30–11:30, by appointment only (Form PC-7, in triplicate).
      </>
    ),
    confirmLabel: 'Book an appointment',
    onConfirm: () => toast.success('Appointment request filed', { description: 'Next available slot: 14 March 2028, 10:15.' }),
  })

export function MobileGate() {
  const visible = useEU((s) => s.mobileGate)
  const [ack, setAck] = useState(false)
  const [progress, setProgress] = useState(12.4)

  useEffect(() => {
    if (!visible) return
    const html = document.documentElement
    html.style.overflow = 'hidden'
    const notice = setTimeout(() => openNotice(() => setAck(true)), 500)
    // Harmonisation progresses… and regresses
    const tick = setInterval(() => setProgress((p) => Math.max(11.2, Math.min(13.9, p + (Math.random() < 0.45 ? 0.1 : -0.1)))), 1400)
    return () => {
      html.style.overflow = ''
      clearTimeout(notice)
      clearInterval(tick)
    }
  }, [visible])

  if (!visible) return null

  const d = diagonalInches()
  const office = officeHours()
  const checks: [boolean | null, string, string][] = [
    [false, 'Screen diagonal', `≈ ${d.toFixed(1)}″ (minimum 13.3″)`],
    [false, 'Keyboard', 'virtual — not ergonomic (Dir. 90/270/EEC)'],
    [null, 'Posture', 'seated position not verified'],
    [office, 'Office hours', office ? 'within 09:00–17:00 CET' : 'outside 09:00–17:00 CET'],
  ]

  return (
    <div className="fixed inset-0 z-[48] overflow-y-auto overscroll-contain bg-eu text-white">
      <Stars size={420} color="rgba(248,211,71,0.06)" className="pointer-events-none absolute -top-24 -right-40" />
      <div className="relative mx-auto flex min-h-full max-w-md flex-col px-5 pt-5 pb-6">
        <div className="flex items-center gap-2.5">
          <EuLogo size={34} />
          <span className="text-[18px] font-semibold tracking-tight">Jean(ne)-Claude-AI</span>
          <span className="ml-auto rounded-full border border-eu-yellow/70 px-2 py-0.5 text-[9.5px] font-semibold tracking-wide text-eu-yellow uppercase">
            Mobile · degraded
          </span>
        </div>

        <div className="relative mx-auto mt-8 grid size-28 place-items-center rounded-full bg-white/10">
          <FiSmartphone className="size-16 text-white/90" strokeWidth={1.3} />
          <span className="absolute -right-10 bottom-3 rotate-[-14deg] rounded border-2 border-[#ff8a80] bg-eu/80 px-1.5 py-0.5 text-[10px] font-black tracking-wider text-[#ff8a80] uppercase">
            Not harmonised
          </span>
        </div>

        <h1 className="mt-6 text-center text-[22px] leading-tight font-semibold">Mobile version under impact assessment</h1>
        <p className="mt-2 text-center text-[13px] leading-relaxed text-white/80">
          The mobile version is being assessed by the Committee on Small Screens (CoSS). Pending its opinion, a degraded version is made available on a
          transitional basis.
        </p>

        <div className="mt-5 rounded-lg bg-white/10 p-3.5">
          <div className="flex items-center justify-between text-[12px]">
            <span>Harmonisation of mobile access</span>
            <b className="tabular-nums">{progress.toFixed(1)}%</b>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-eu-yellow transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-1.5 text-[10.5px] text-white/60">Expected completion: Q3 2047 · subject to trilogue</div>
        </div>

        <ul className="mt-4 space-y-2 text-[12.5px]">
          {checks.map(([ok, label, detail]) => (
            <li key={label} className="flex items-start gap-2">
              <span
                className={cn(
                  'mt-px grid size-4 shrink-0 place-items-center rounded-full text-[10px]',
                  ok === true ? 'bg-emerald-500' : ok === false ? 'bg-[#e5484d]' : 'bg-white/30',
                )}
              >
                {ok === true ? <FiCheck strokeWidth={4} /> : ok === false ? <FiX strokeWidth={4} /> : <FiHelpCircle />}
              </span>
              <span>
                <b className="font-semibold">{label}:</b> <span className="text-white/80">{detail}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-auto space-y-2.5 pt-7">
          <button
            onClick={() => (ack ? enterDegradedMode() : openNotice(() => setAck(true)))}
            className="w-full rounded-[4px] bg-eu-yellow py-2.5 text-[14px] font-semibold text-[#1b2a55] shadow active:brightness-95"
          >
            Continue in degraded mode
          </button>
          <button onClick={sendToComputer} className="w-full rounded-[4px] border border-white/70 py-2.5 text-[14px] active:bg-white/10">
            Send the link to my computer
          </button>
          <button onClick={findComputer} className="mx-auto block pt-1 text-[12.5px] text-white/85 underline underline-offset-2">
            Find an approved computer near me
          </button>
        </div>
        <p className="mt-4 text-center text-[10.5px] text-white/50">This notice is available in 24 official languages on personal computers only.</p>
      </div>
    </div>
  )
}
