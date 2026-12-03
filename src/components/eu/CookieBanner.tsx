import { FiCheck, FiGithub, FiX } from 'react-icons/fi'
import { toast } from 'sonner'
import lady from '@/assets/cookie-eu-640.png'
import { Stars } from './EuLogo'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { rich, useT, type TKey } from '@/i18n'
import { eu, useEU } from '@/store'

/** Re-displays the cookie banner. An expiry must be notified by a modal (silent re-display is not compliant). */
export const showCookieBanner = (reason?: string) => {
  if (!reason) return eu().set({ cookieBanner: true })
  if (eu().cookieBanner) return
  eu().log(`Cookie notice re-displayed: ${reason}`, 'ePrivacy Dir. Art. 5(3)')
  eu().confirm({
    title: 'Cookie consent notification',
    icon: 'warning',
    body: (
      <>
        <p>{reason}</p>
        <p className="mt-2 text-[12px] text-muted-foreground">
          In accordance with EDPB Guidelines 05/2020, you are hereby informed that the cookie banner is about to be displayed again. Displaying it
          without prior notice would not be compliant.
        </p>
      </>
    ),
    checkbox: 'I acknowledge that the cookie banner will be displayed again',
    confirmLabel: 'Display the cookie banner',
    cancelLabel: null,
    onConfirm: () => eu().set({ cookieBanner: true }),
    onCancel: () => {
      eu().set({ cookieBanner: true })
      toast('Your refusal to be notified has been noted.', { description: 'The cookie banner is displayed anyway (legal obligation).' })
    },
  })
}

const hideFor = (ms: number, reason: string) => {
  eu().set({ cookieBanner: false })
  setTimeout(() => showCookieBanner(reason), ms)
}

function accept() {
  eu().chain(
    [
      {
        title: 'Accept essential cookies?',
        icon: 'info',
        body: (
          <>
            Essential cookies are cookies that are essential to the functioning of the service.
            <br />
            <br />
            Please note that each of our <b>412 trusted regulatory partners</b> considers their own cookies essential to the functioning of the
            Union.
          </>
        ),
        checkbox: 'I understand that “essential” includes 412 partners',
        confirmLabel: 'Accept essential cookies',
      },
      {
        title: 'Remember your choice?',
        icon: 'law',
        body: 'To remember your cookie preferences, we need to store a cookie. This cookie is not essential. Do you accept the cookie-preference cookie?',
        confirmLabel: 'Accept the cookie cookie',
        cancelLabel: 'Refuse',
        onCancel: () => {
          eu().log('Cookie-preference cookie refused', 'ePrivacy Dir. Art. 5(3)')
          hideFor(20000, 'We could not remember your cookie choice (you refused the cookie cookie).')
        },
      },
    ],
    () => {
      eu().log('Essential cookies accepted (412 partners)', 'ePrivacy Dir. Art. 5(3)')
      eu().bumpScore(+1)
      toast.success('Cookie preferences saved', { description: 'Valid for 60 seconds, per EDPB Guidelines 05/2020 (strict reading).' })
      hideFor(60000, 'Your cookie consent has expired. Please consent again.')
    },
  )
}

export function CookieBanner() {
  const visible = useEU((s) => s.cookieBanner)
  const shake = useEU((s) => s.cookieShake)
  const t = useT()
  if (!visible) return null

  const close = () => {
    eu().set((s) => ({ cookieShake: s.cookieShake + 1 }))
    eu().bumpScore(-0.5)
    eu().log('Attempt to close the cookie banner without choosing', 'CJEU C-673/17 (Planet49)')
    toast.error('Closing the banner is not a valid choice', {
      description: 'Silence, pre-ticked boxes or inactivity do not constitute consent (CJEU, Planet49, C-673/17).',
    })
  }

  return (
    // Phones and portrait tablets: sticky at the bottom of the screen (about half of it, as announced)
    <div className="sticky bottom-0 z-40 shrink-0 animate-slide-up lg:relative">
      <div key={shake} className={cn('relative bg-[#0e2e81] text-white shadow-[0_-10px_30px_rgba(0,0,0,0.25)] lg:h-[172px]', shake && 'animate-shake')}>
        <Stars size={150} color="rgba(248,211,71,0.08)" className="pointer-events-none absolute top-1 left-[640px] hidden lg:block" />
        <Tooltip>
          <TooltipTrigger asChild>
            <img
              src={lady}
              alt="Compliance officer holding a cookie and Form A-38"
              className="absolute bottom-full left-1 h-[92px] w-auto cursor-help lg:bottom-0 lg:left-3 lg:h-[236px] select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.4)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-[-1.5deg]"
              draggable={false}
            />
          </TooltipTrigger>
          <TooltipContent side="right">{t('cookie.lady.tip')}</TooltipContent>
        </Tooltip>

        <div className="flex flex-col gap-3 p-4 lg:h-full lg:flex-row lg:items-center lg:gap-[70px] lg:py-0 lg:pr-0 lg:pl-[260px]">
          <div className="max-w-[470px]">
            <h2 className="pr-7 text-[19px] font-semibold tracking-tight lg:pr-0 lg:text-[23px]">{t('cookie.title')}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/95 lg:mt-2 lg:text-[14.5px]">
              {rich(t('cookie.text'), (txt) => (
                <button className="underline decoration-white/40 underline-offset-2 hover:decoration-white" onClick={() => eu().openModal('cookieCustomize')}>
                  {txt}
                </button>
              ))}
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2 lg:flex lg:w-[180px] lg:flex-col lg:gap-3">
            <button onClick={accept} className="col-span-2 rounded-[3px] bg-eu-yellow py-2 text-[13.5px] font-semibold text-[#1b2a55] shadow hover:brightness-105">
              {t('cookie.accept')}
            </button>
            <button onClick={() => eu().openModal('cookieReject')} className="rounded-[3px] border border-white/80 py-1.5 text-[13.5px] hover:bg-white/10">
              {t('cookie.reject')}
            </button>
            <button onClick={() => eu().openModal('cookieCustomize')} className="rounded-[3px] border border-white/80 py-1.5 text-[13.5px] hover:bg-white/10">
              {t('cookie.customize')}
            </button>
          </div>

          <button
            onClick={close}
            className="absolute top-3.5 right-3 text-white/90 hover:text-white lg:static lg:-ml-10 lg:self-start lg:pt-5"
            aria-label="Close cookie banner"
          >
            <FiX className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

const LINKS: [TKey, string][] = [
  ['footer.legal', 'legal'],
  ['footer.terms', 'terms'],
  ['footer.privacy', 'privacy'],
  ['footer.cookies', 'cookies'],
  ['footer.transparency', 'transparency'],
  ['footer.sitemap', 'sitemap'],
  ['footer.dsa', 'dsa'],
]

export function Footer() {
  const t = useT()
  return (
    <footer className="relative z-[41] flex shrink-0 items-center gap-4 bg-eu-night px-4 py-3 text-[12px] text-white/90 md:px-5 md:text-[12.5px] xl:h-[62px] xl:py-0">
      <Stars size={46} className="hidden shrink-0 md:block" />
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-white">{t('footer.secure')}</span>
          <span className="hidden xl:inline">·</span>
          <Tooltip>
            <TooltipTrigger className="flex cursor-help items-center gap-1">
              {t('footer.hosting')} <FiCheck className="text-emerald-400" strokeWidth={3} />
            </TooltipTrigger>
            <TooltipContent>{t('footer.hosting.tip')}</TooltipContent>
          </Tooltip>
          <span className="hidden xl:inline">·</span>
          <Tooltip>
            <TooltipTrigger className="cursor-help">{t('footer.uptime')}</TooltipTrigger>
            <TooltipContent>{t('footer.uptime.tip')}</TooltipContent>
          </Tooltip>
          <span className="hidden xl:inline">·</span>
          <button className="flex items-center gap-1 hover:underline" onClick={() => eu().openModal('status')}>
            {t('footer.status')} <FiCheck className="text-emerald-400" strokeWidth={3} />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-white/80">
          <span>{t('footer.copyright')}</span>
          {LINKS.map(([label, doc]) => (
            <span key={doc} className="flex items-center gap-2">
              <span className="hidden xl:inline">·</span>
              <button
                className="underline underline-offset-2 hover:text-white"
                onClick={() => {
                  if (doc === 'cookies') showCookieBanner()
                  eu().openModal('legal', { doc })
                }}
              >
                {t(label)}
              </button>
            </span>
          ))}
          <span className="hidden xl:inline">·</span>
          <a href="https://supralab.fr" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">
            Supralab.fr
          </a>
          <a
            href="https://github.com/materazu/jeanne-claude-ai"
            target="_blank"
            rel="noopener"
            aria-label="Source code on GitHub"
            title="Source code on GitHub"
            className="hover:text-white"
          >
            <FiGithub />
          </a>
        </div>
      </div>
    </footer>
  )
}
