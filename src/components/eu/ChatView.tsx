import { useEffect, useRef, useState } from 'react'
import { FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiInfo, FiLock, FiThumbsDown, FiThumbsUp, FiX } from 'react-icons/fi'
import { BsCheck2All, BsHourglassSplit } from 'react-icons/bs'
import { ImSpinner2 } from 'react-icons/im'
import { toast } from 'sonner'
import { EuLogo } from './EuLogo'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { LANGUAGES, detectFlags, riskLevel } from '@/data'
import { rich, useT, type TKey } from '@/i18n'
import { feedback, submitPrompt } from '@/flows'
import { useIsMobile } from '@/lib/mobile'
import { cn } from '@/lib/utils'
import { eu, useEU, type Message } from '@/store'

/* ------------------------------------------------------------------ */
/* Red banner                                                          */
/* ------------------------------------------------------------------ */

const ALERT_COUNT = 3

export function AlertBanner() {
  const visible = useEU((s) => s.alertBanner)
  const variant = useEU((s) => s.alertVariant)
  const t = useT()
  if (!visible) return null

  const close = () =>
    eu().confirm({
      title: 'Dismiss regulatory notice?',
      icon: 'warning',
      body: 'Dismissing a regulatory notice does not dismiss the regulation. The notice will be displayed again in accordance with the duty to inform (Art. 13 GDPR).',
      checkbox: 'I acknowledge that I have been informed of my rights and of this acknowledgement',
      confirmLabel: 'Dismiss temporarily',
      onConfirm: () => {
        eu().set({ alertBanner: false })
        eu().bumpScore(-0.5)
        setTimeout(() => eu().set((s) => ({ alertBanner: true, alertVariant: (s.alertVariant + 1) % ALERT_COUNT })), 25000)
      },
    })

  return (
    <div className="flex min-h-[34px] shrink-0 items-start gap-2 border-b border-[#f1c6bd] bg-[#fbe4df] px-3 py-1.5 text-[12px] text-[#b42318] md:items-center md:py-1 md:text-[12.5px]">
      <FiAlertCircle className="size-5 shrink-0 fill-[#d92d20] text-white" />
      <p className="min-w-0 flex-1 leading-tight xl:flex-initial">
        <b className="font-semibold">{t(`alert.${variant}.title` as TKey)}</b> {t(`alert.${variant}.body` as TKey)}{' '}
        <button onClick={() => eu().openModal('governance')} className="text-eu underline xl:hidden">
          {t('alert.governance')}
        </button>
      </p>
      <button
        onClick={() => eu().openModal('governance')}
        className="hidden shrink-0 rounded-sm border border-[#b9c3e3] bg-white/60 px-1.5 text-[11.5px] text-eu underline hover:bg-white xl:block"
      >
        {t('alert.governance')}
      </button>
      <button onClick={close} className="ml-auto rounded p-0.5 text-[#b42318] hover:bg-red-100" aria-label="Dismiss">
        <FiX />
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[\[.*?\]\])/g)
  return (
    <span className="whitespace-pre-line">
      {parts.map((p, i) =>
        p.startsWith('[[') ? (
          <span
            key={i}
            className="redacted cursor-help"
            onClick={() => toast('This content is redacted', { description: 'Unredaction requests: Form R-23, by fax only.' })}
          >
            {p.slice(2, -2)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  )
}

const isBot = (m?: Message) => !!m && m.role !== 'user'

function MessageRow({ m, prev }: { m: Message; prev?: Message }) {
  const lang = useEU((s) => s.lang)
  const mobile = useIsMobile()
  const t = useT()
  const showAvatar = isBot(m) && !isBot(prev)

  if (m.role === 'user')
    return (
      <div className="flex justify-end animate-pop">
        <div className="max-w-[85%] rounded-lg bg-[#e3e9f9] px-3.5 py-2.5 text-[14px] text-gray-900 shadow-xs md:max-w-[80%] md:px-4 md:text-[14.5px]">
          <p className="whitespace-pre-line">{m.text}</p>
          <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-gray-500">
            {m.time}
            <Tooltip>
              <TooltipTrigger>
                <BsCheck2All className={cn('size-4', m.status === 'read' ? 'text-eu' : 'text-gray-400')} />
              </TooltipTrigger>
              <TooltipContent>{m.status === 'read' ? t('chat.read.tip') : t('chat.delivered.tip')}</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    )

  return (
    <div className="flex gap-2 animate-pop md:gap-3">
      <div className="w-8 shrink-0 md:w-11">{showAvatar && <EuLogo size={mobile ? 30 : 40} className="ring-2 ring-white shadow" />}</div>
      <div className="min-w-0 max-w-[86%] md:max-w-[70%]">
        {m.role === 'pending' && (
          <div className="rounded-lg border bg-[#f4f5f7] px-4 py-3 text-[14px] text-gray-800 italic">
            <BsHourglassSplit className="mr-1.5 inline animate-hourglass not-italic" />
            {t('chat.pending')}
            <div className="mt-1 text-right text-[10px] text-gray-500 not-italic">{m.time}</div>
          </div>
        )}
        {m.role === 'disclosure' && (
          <div className="rounded-lg border bg-[#f4f5f7] px-4 py-3 text-[14px] text-gray-800">
            {t('chat.disclosure', { greeting: LANGUAGES.find((l) => l.code === lang)?.greeting ?? 'Bonjour' })}{' '}
            <i>
              {rich(t('chat.disclosure.more'), (txt) => (
                <button className="text-eu underline" onClick={() => eu().openModal('footnotes')}>
                  {txt}
                </button>
              ))}
            </i>
            <div className="mt-1 text-right text-[10px] text-gray-500">{m.time}</div>
          </div>
        )}
        {m.role === 'review' && (
          <div className="rounded-lg border border-[#d6dcef] bg-white px-4 py-3 text-[13px] shadow-xs">
            <div className="mb-2 flex items-center justify-between gap-4">
              <span className="font-semibold text-eu">{t('chat.review.title')}</span>
              <span className="font-mono text-[10px] text-gray-500">{m.ref}</span>
            </div>
            <ol className="space-y-1.5">
              {m.steps.map((s, i) => (
                <li key={i} className={cn('flex gap-2', s.state === 'todo' && 'opacity-40')}>
                  <span className="mt-0.5">
                    {s.state === 'done' && <FiCheckCircle className="text-emerald-600" />}
                    {s.state === 'warn' && <FiAlertTriangle className="text-amber-500" />}
                    {s.state === 'doing' && <ImSpinner2 className="animate-spin text-eu" />}
                    {s.state === 'todo' && <span className="block size-3.5 rounded-full border border-gray-400" />}
                  </span>
                  <span>
                    {t(`review.${s.i}.label` as TKey)}
                    {(s.state === 'done' || s.state === 'warn') && (
                      <span className="block text-[11px] text-gray-500 italic">{t(`review.${s.i}.detail` as TKey)}</span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {m.role === 'assistant' && (
          <div className="rounded-lg border bg-[#f4f5f7] px-4 py-3 text-[14px] text-gray-800">
            <RichText text={t(`answer.${m.answer}` as TKey, { word: m.word ?? '' })} />
            <div className="mt-2 flex items-center gap-2 border-t pt-1.5 text-[10px] text-gray-500">
              <span>{t('chat.aiFooter')}</span>
              <button className="ml-auto rounded p-1 hover:bg-gray-200" onClick={() => feedback('up')} aria-label="Helpful">
                <FiThumbsUp />
              </button>
              <button className="rounded p-1 hover:bg-gray-200" onClick={() => feedback('down')} aria-label="Not helpful">
                <FiThumbsDown />
              </button>
              <span>{m.time}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Composer                                                            */
/* ------------------------------------------------------------------ */

function Composer() {
  const [text, setText] = useState('')
  const consent = useEU((s) => s.consent)
  const promptsLeft = useEU((s) => s.promptsLeft)
  const reviewing = useEU((s) => s.reviewing)
  const t = useT()
  const flags = detectFlags(text)
  const risk = riskLevel(flags)
  const ready = consent && text.trim().length > 0 && !reviewing

  const submit = async () => {
    if (!text.trim()) {
      toast.warning('Empty prompt', { description: 'Submitting nothing still requires a legal basis.' })
      return
    }
    if (flags.some((f) => f.level === 'unacceptable')) {
      eu().confirm({
        title: 'Prohibited AI practice detected',
        icon: 'danger',
        body: (
          <>
            Your prompt falls under <b>Article 5 of the AI Act</b> (prohibited practices). It has been reported to the AI Office.
            Fines may reach €35,000,000 or 7% of your worldwide annual turnover.
          </>
        ),
        confirmLabel: 'I will reflect on my actions',
        cancelLabel: null,
        onConfirm: () => eu().bumpScore(-4),
      })
      return
    }
    const ok = await submitPrompt(text.trim())
    if (ok) setText('')
  }

  return (
    <div className="@container rounded-lg border bg-white p-3 shadow-xs">
      <div className="flex flex-col gap-2 @md:flex-row @md:items-start @md:gap-3">
        <div className="relative w-full flex-1">
          <textarea
            value={text}
            maxLength={280}
            rows={2}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => !consent && eu().set({ consentToast: true })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder={t('composer.placeholder')}
            className="w-full resize-none rounded-md border border-gray-300 px-2.5 pt-1.5 pb-5 text-[13px] @2xl:pb-1.5 outline-none placeholder:text-gray-400 placeholder:italic focus:border-eu focus:ring-2 focus:ring-eu/15"
          />
          <span className={cn('absolute right-2 bottom-2 text-[10px]', text.length > 250 ? 'text-red-600' : 'text-gray-400')}>
            {text.length}/280
          </span>
        </div>
        <button
          onClick={submit}
          className={cn(
            'flex h-9 shrink-0 items-center justify-center gap-2 self-end rounded-md px-3 text-[13px] font-medium transition @md:self-auto',
            ready ? 'bg-eu text-white hover:bg-eu-dark' : 'bg-[#8b8d93] text-white/90 hover:bg-[#7c7e84]',
          )}
        >
          {reviewing ? t('composer.reviewing') : t('composer.submit')}
          {reviewing ? <ImSpinner2 className="animate-spin" /> : !consent && <FiLock />}
        </button>
      </div>

      {text && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px]">
          <span className={cn('rounded px-1.5 py-0.5 font-semibold', risk.color)}>{t('risk.prefix', { level: t(risk.key) })}</span>
          {flags.map((f, i) => (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                <span className="cursor-help rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-amber-800">⚠ {t(f.key)}</span>
              </TooltipTrigger>
              <TooltipContent>{f.article}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center text-[12px] text-gray-600">
        <span>{t('composer.remaining', { n: promptsLeft })}</span>
        <span className="hidden @md:inline">·</span>
        <span>{t('composer.resets')}</span>
        <Tooltip>
          <TooltipTrigger>
            <FiInfo className="text-gray-500" />
          </TooltipTrigger>
          <TooltipContent className="max-w-64">
            {t('composer.resets.tip')}
          </TooltipContent>
        </Tooltip>
      </div>
      <p className="mt-2 text-[11px] text-gray-500 italic">
        {rich(t('composer.legal'), (txt) => (
          <button className="text-eu underline" onClick={() => eu().openModal('legal', { doc: 'terms', title: 'AI Pact — Code of Conduct (voluntary, mandatory)' })}>
            {txt}
          </button>
        ))}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Consent toast (bottom of chat)                                      */
/* ------------------------------------------------------------------ */

function ConsentNotice() {
  const visible = useEU((s) => s.consentToast)
  const shake = useEU((s) => s.consentShake)
  const reminders = useEU((s) => s.consentReminders)
  const consent = useEU((s) => s.consent)
  const t = useT()

  const later = (closing: boolean) => {
    eu().set((s) => ({ consentToast: false, consentReminders: s.consentReminders + 1 }))
    eu().log(closing ? 'Consent notice closed (neither consent nor refusal)' : 'Consent refused ("Not now")', 'GDPR Art. 7(3)')
    toast(closing ? 'Closing is neither consent nor refusal' : `Refusal recorded (${Math.random().toString(36).slice(2, 8).toUpperCase()})`, {
      description: closing ? 'A reminder has been scheduled.' : 'A copy of your refusal will be sent to you by post. Sending it requires consent.',
    })
    setTimeout(() => !eu().consent && eu().set((s) => ({ consentToast: true, consentShake: s.consentShake + 1 })), 15000)
  }

  if (!visible || consent)
    return (
      <div className="grid w-full place-items-center rounded-md border border-dashed border-gray-300 text-[11px] text-gray-400 italic">
        {consent ? t('consent.active') : t('consent.reserved')}
      </div>
    )

  return (
    <div key={shake} className={cn('w-[380px] max-w-full self-start rounded-lg border bg-white px-3 py-2.5 shadow-lg', shake ? 'animate-shake' : 'animate-pop')}>
      <div className="flex gap-2.5">
        <FiAlertTriangle className="mt-0.5 size-6 shrink-0 fill-amber-400 text-amber-600" />
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <h4 className="text-[12.5px] font-semibold">
              {t('consent.title')}
              {reminders > 0 && <span className="ml-1 text-[10px] font-normal text-gray-500">{t('consent.reminder', { n: reminders + 1 })}</span>}
            </h4>
            <button onClick={() => later(true)} className="-mt-1 -mr-1 rounded p-0.5 text-gray-500 hover:bg-gray-100" aria-label="Close">
              <FiX />
            </button>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-gray-600">
            {t('consent.body')}
          </p>
          <div className="mt-2 flex gap-2">
            <button onClick={() => eu().openModal('consent')} className="rounded-md bg-eu px-4 py-1.5 text-[12px] font-medium text-white hover:bg-eu-dark">
              {t('consent.give')}
            </button>
            <button onClick={() => later(false)} className="rounded-md border px-4 py-1.5 text-[12px] hover:bg-gray-50">
              {t('consent.later')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Chat view                                                           */
/* ------------------------------------------------------------------ */

export function ChatView() {
  const messages = useEU((s) => s.messages)
  const scroller = useRef<HTMLDivElement>(null)
  const t = useT()

  const lastId = useRef(messages.at(-1)?.id)
  useEffect(() => {
    const id = messages.at(-1)?.id
    const added = id !== lastId.current
    lastId.current = id
    const el = scroller.current
    if (!el) return
    // Desktop: the message list is its own scroll container
    if (getComputedStyle(el).overflowY === 'auto') el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    // Phones and portrait tablets scroll the page itself: follow new messages only
    else if (added) el.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [messages])

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-[#fafbfd] px-2 pt-3 md:px-3">
      <div className="pl-1">
        <h1 className="text-[17px] font-semibold text-gray-900">{t('chat.title')}</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] font-medium">
          <button
            onClick={() => eu().openModal('modelCard')}
            className="flex items-center gap-1 rounded border border-[#f3b1ab] bg-[#fdecea] px-1.5 py-0.5 text-[#b42318]"
          >
            <FiAlertTriangle /> {t('chat.badge.risk')}
          </button>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex cursor-help items-center gap-1 rounded border border-[#a6d8b6] bg-[#ecf8ef] px-1.5 py-0.5 text-[#1f7a3a]">
                <FiCheckCircle /> {t('chat.badge.oversight')}
              </span>
            </TooltipTrigger>
            <TooltipContent>{t('chat.badge.oversight.tip')}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help rounded border border-[#b9c8ef] bg-[#eef3ff] px-1.5 py-0.5 text-[#1f3f99]">
                {t('chat.badge.audit')}
              </span>
            </TooltipTrigger>
            <TooltipContent>{t('chat.badge.audit.tip')}</TooltipContent>
          </Tooltip>
          <button onClick={() => eu().openModal('modelCard')} className="text-gray-500 hover:text-eu" aria-label="Model info">
            <FiInfo className="size-4" />
          </button>
        </div>
      </div>

      <div ref={scroller} className="thin-scroll mt-3 space-y-3 pb-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-2">
        {messages.map((m, i) => (
          <MessageRow key={m.id} m={m} prev={messages[i - 1]} />
        ))}
      </div>

      <Composer />
      <div className="flex min-h-[134px] shrink-0 py-2 [&>*]:min-h-[118px]">
        <ConsentNotice />
      </div>
    </section>
  )
}

