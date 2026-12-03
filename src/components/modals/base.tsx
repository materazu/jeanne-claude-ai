import { useEffect, useState, type ReactNode } from 'react'
import { FiAlertOctagon, FiAlertTriangle, FiCheckCircle, FiClock, FiInfo } from 'react-icons/fi'
import { GoLaw } from 'react-icons/go'
import { PiStampBold } from 'react-icons/pi'
import { ImSpinner2 } from 'react-icons/im'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { isMobileNow } from '@/lib/mobile'
import { cn } from '@/lib/utils'
import { eu, type ConfirmStep } from '@/store'

export const ICONS = {
  warning: <FiAlertTriangle className="text-amber-500" />,
  info: <FiInfo className="text-eu" />,
  law: <GoLaw className="text-eu" />,
  success: <FiCheckCircle className="text-emerald-600" />,
  danger: <FiAlertOctagon className="text-red-600" />,
  clock: <FiClock className="text-eu" />,
  stamp: <PiStampBold className="text-eu" />,
}

const SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
}

/** Shared dialog shell */
export function EuDialog({
  id,
  title,
  icon,
  description,
  size = 'md',
  children,
  footer,
  locked = false,
  onClose,
  className,
}: {
  id: number
  title: ReactNode
  icon?: keyof typeof ICONS
  description?: ReactNode
  size?: keyof typeof SIZES
  children?: ReactNode
  footer?: ReactNode
  locked?: boolean
  onClose?: () => void
  className?: string
}) {
  const close = () => {
    onClose?.()
    eu().closeModal(id)
  }
  return (
    <Dialog open onOpenChange={(o) => !o && !locked && close()}>
      <DialogContent
        showCloseButton={!locked}
        className={cn(SIZES[size], 'flex max-h-[90dvh] flex-col gap-3 overflow-hidden p-4 sm:p-5', className)}
        // Phones: don't pop the virtual keyboard by focusing the first field
        onOpenAutoFocus={(e) => isMobileNow() && e.preventDefault()}
        onInteractOutside={(e) => locked && e.preventDefault()}
        onEscapeKeyDown={(e) => locked && e.preventDefault()}
      >
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2 pr-6 text-[16px] font-semibold">
            {icon && <span className="text-[20px]">{ICONS[icon]}</span>}
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="thin-scroll -mx-4 min-h-0 overflow-y-auto px-4 text-[13.5px] sm:-mx-5 sm:px-5 leading-relaxed text-gray-700">{children}</div>
        {footer && <DialogFooter className="-mx-4 -mb-4 shrink-0 px-4 sm:-mx-5 sm:-mb-5 sm:px-5">{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}

/** Fake progress that runs for `seconds` and calls `done` */
export function useFakeProgress(seconds: number, run = true, done?: () => void) {
  const [p, setP] = useState(run && seconds > 0 ? 0 : 100)
  useEffect(() => {
    if (!run || seconds <= 0) return
    const start = Date.now()
    const t = setInterval(() => {
      const v = Math.min(100, ((Date.now() - start) / (seconds * 1000)) * 100)
      setP(v)
      if (v >= 100) {
        clearInterval(t)
        done?.()
      }
    }, 60)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, seconds])
  return p
}

export function Countdown({ seconds, onDone }: { seconds: number; onDone?: () => void }) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    if (left <= 0) {
      onDone?.()
      return
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])
  return <>{left}</>
}

/** Generic confirmation, the building block of the infernal loop */
export function ConfirmModal({ id, step }: { id: number; step: ConfirmStep }) {
  const [checked, setChecked] = useState(false)
  const [typed, setTyped] = useState('')
  const [wait, setWait] = useState(step.readingTime ?? 0)
  const [ref] = useState(() => `NOT-${Math.floor(Math.random() * 900000 + 100000)}`)
  const progress = useFakeProgress(step.processing ?? 0)
  const processing = progress < 100

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const canConfirm =
    !processing &&
    wait <= 0 &&
    (!step.checkbox || checked) &&
    (!step.typeToConfirm || typed.trim().toUpperCase() === step.typeToConfirm.toUpperCase())

  const confirm = () => {
    eu().log(`Confirmed: ${step.title}`, 'GDPR Art. 7(1) (demonstrable consent)')
    eu().closeModal(id)
    step.onConfirm?.()
  }
  const cancel = () => {
    eu().log(`Declined: ${step.title}`, 'GDPR Art. 7(3)')
    step.onCancel?.()
  }

  return (
    <EuDialog
      id={id}
      title={step.title}
      icon={step.icon}
      size={step.wide ? 'lg' : 'sm'}
      onClose={cancel}
      footer={
        <>
          {step.cancelLabel !== null && (
            <Button
              variant="outline"
              onClick={() => {
                cancel()
                eu().closeModal(id)
              }}
            >
              {step.cancelLabel ?? 'Cancel'}
            </Button>
          )}
          <Button variant={step.danger ? 'destructive' : 'default'} disabled={!canConfirm} onClick={confirm}>
            {step.confirmLabel ?? 'Confirm'}
            {wait > 0 && <span className="opacity-70"> ({wait}s)</span>}
          </Button>
        </>
      }
    >
      {processing ? (
        <div className="space-y-3 py-4 text-center">
          <ImSpinner2 className="mx-auto size-6 animate-spin text-eu" />
          <p>{step.processingLabel ?? 'Processing your request…'}</p>
          <Progress value={progress} />
        </div>
      ) : (
        <div className="space-y-3">
          <div>{step.body}</div>
          {step.typeToConfirm && (
            <div className="space-y-1.5">
              <p className="text-[12px]">
                Type <b className="font-mono">{step.typeToConfirm}</b> to confirm:
              </p>
              <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={step.typeToConfirm} autoFocus />
            </div>
          )}
          {step.checkbox && (
            <label className="flex cursor-pointer items-start gap-2 rounded-md border bg-muted/40 p-2.5 text-[12.5px]">
              <Checkbox checked={checked} onCheckedChange={(v) => setChecked(!!v)} className="mt-0.5" />
              {step.checkbox}
            </label>
          )}
          {wait > 0 && <p className="text-[11.5px] text-muted-foreground italic">Mandatory reading time: {wait}s remaining (Art. 12(1) GDPR — “concise, intelligible”).</p>}
          <p className="pt-1 text-[10.5px] text-muted-foreground">
            Ref. {ref} · {step.footnote ?? 'This notice is available in 24 official languages. In case of discrepancy, all versions prevail.'}
          </p>
        </div>
      )}
    </EuDialog>
  )
}
