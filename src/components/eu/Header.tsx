import { FiBell, FiCheck, FiHelpCircle, FiMenu } from 'react-icons/fi'
import { HiOutlineShieldCheck } from 'react-icons/hi2'
import { toast } from 'sonner'
import avatar from '@/assets/avatar-160.png'
import frFlag from '@/assets/France-Flag-Circle-Artistic-Element-PNG.png'
import { EuLogo } from './EuLogo'
import { LanguageMenu } from './LanguageMenu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { NOTIFICATIONS } from '@/data'
import { useT, type TKey } from '@/i18n'
import { useIsMobile } from '@/lib/mobile'
import { eu, ref, useEU } from '@/store'

export function Header() {
  const notifications = useEU((s) => s.notifications)
  const mobile = useIsMobile()
  const t = useT()

  const markAllRead = () =>
    eu().confirm({
      title: 'Mark all notifications as read?',
      icon: 'law',
      body: (
        <>
          Marking a notification as read constitutes an <b>acknowledgement of receipt</b> within the meaning of Art. 12(3) GDPR.
          A confirmation notification will be issued for each notification marked as read.
        </>
      ),
      confirmLabel: 'Acknowledge 27 receipts',
      onConfirm: () => {
        eu().set((s) => ({ notifications: s.notifications + 27 }))
        toast.info('27 acknowledgement-of-receipt notifications have been issued.')
      },
    })

  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-2 bg-eu px-2 text-white md:relative md:h-14 md:gap-4 md:px-4">
      <button className="rounded-md p-1.5 hover:bg-white/10 md:hidden" aria-label="Menu" onClick={() => eu().set({ drawer: 'nav' })}>
        <FiMenu className="size-6" />
      </button>
      <button
        className="flex min-w-0 items-center gap-2 md:gap-3"
        onClick={() => {
          eu().setView('chat')
          toast('Welcome back to the homepage.', { description: 'Your return has been logged (Art. 30 GDPR).' })
        }}
      >
        <EuLogo size={mobile ? 30 : 44} className="shrink-0" />
        <span className="truncate text-[15px] font-semibold tracking-tight md:text-[25px]">Jean(ne)-Claude-AI</span>
      </button>
      <span className="-ml-1 hidden shrink-0 text-[18px] font-light text-white/95 min-[1360px]:inline">{t('header.tagline')}</span>

      <Tooltip>
        <TooltipTrigger asChild>
          <span className="hidden shrink-0 cursor-help rounded-full border border-white/60 px-2.5 py-0.5 text-[11px] whitespace-nowrap xl:inline">{t('header.beta')}</span>
        </TooltipTrigger>
        <TooltipContent>{t('header.beta.tip')}</TooltipContent>
      </Tooltip>

      <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-5">
        <button
          onClick={() => eu().openModal('certificate')}
          className="hidden items-center gap-2 rounded-md border border-white/50 px-2.5 py-1 text-left text-[11px] leading-tight hover:bg-white/10 lg:flex"
        >
          <HiOutlineShieldCheck className="size-6 text-eu-yellow" />
          <span>
            {t('header.compliant1')}
            <br />
            {t('header.compliant2')}
          </span>
        </button>

        <Popover>
          <PopoverTrigger asChild>
            <button className="relative rounded-full p-1.5 hover:bg-white/10" aria-label="Notifications">
              <FiBell className="size-5 md:size-6" />
              <span className="absolute -top-1 -right-1.5 grid min-w-5 place-items-center rounded-full bg-[#d04457] px-1 text-[10px] font-bold ring-2 ring-eu">
                {notifications}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" collisionPadding={8} className="w-80 max-w-[calc(100vw-16px)] p-0">
            <div className="flex items-center justify-between border-b px-3 py-2">
              <span className="text-sm font-semibold">{t('header.notifications')} ({notifications})</span>
              <button className="text-xs text-eu underline" onClick={markAllRead}>
                {t('header.markAllRead')}
              </button>
            </div>
            <div className="thin-scroll max-h-80 overflow-y-auto">
              {NOTIFICATIONS.map((n, i) => (
                <button
                  key={i}
                  className="block w-full border-b px-3 py-2 text-left last:border-0 hover:bg-muted"
                  onClick={() =>
                    eu().confirm({
                      title: n.title,
                      icon: 'info',
                      body: (
                        <>
                          {n.body}
                          <br />
                          <br />
                          Opening this notification has generated a new notification.
                        </>
                      ),
                      confirmLabel: 'Noted',
                      cancelLabel: null,
                      onConfirm: () => eu().set((s) => ({ notifications: s.notifications + 1 })),
                    })
                  }
                >
                  <div className="flex justify-between gap-2 text-[12px] font-semibold">
                    {n.title}
                    <span className="shrink-0 font-normal text-muted-foreground">{n.time}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">{n.body}</div>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <LanguageMenu />

        <button
          className="hidden rounded-full p-1.5 hover:bg-white/10 md:block xl:hidden"
          aria-label="Compliance panel"
          onClick={() => eu().set({ drawer: 'panel' })}
        >
          <HiOutlineShieldCheck className="size-6" />
        </button>

        <button className="hidden rounded-full p-1 hover:bg-white/10 md:block" aria-label="Help" onClick={() => eu().openModal('help')}>
          <FiHelpCircle className="size-7" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="relative size-9 rounded-full transition hover:scale-105 md:size-12">
              <img src={avatar} alt="Profile" className="size-full object-contain drop-shadow" />
              <Tooltip>
                <TooltipTrigger asChild>
                  <img src={frFlag} alt="Nationality: FR" className="absolute -right-1 -bottom-0.5 size-[14px] rounded-full bg-white drop-shadow md:size-[18px]" />
                </TooltipTrigger>
                <TooltipContent>{t('header.nationality.tip')}</TooltipContent>
              </Tooltip>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>
              Data Subject #48213
              <div className="text-[11px] font-normal text-muted-foreground">Identity verified (eIDAS level: substantial-ish)</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() =>
                eu().confirm({
                  title: 'Edit profile',
                  icon: 'law',
                  body: 'Profile edits must be approved by your Data Protection Officer. Your DPO is currently reviewing 3,412 other edits.',
                  confirmLabel: 'Submit edit request',
                  onConfirm: () => toast.success(`Edit request ${ref('PRF')} submitted.`),
                })
              }
            >
              Edit profile (DPO approval required)
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => eu().openModal('a11y')}>Accessibility settings</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => eu().setView('audit')}>My audit log</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => eu().openModal('erase')}>Right to be forgotten</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={() =>
                eu().chain(
                  [
                    {
                      title: 'Log out?',
                      icon: 'warning',
                      body: 'Logging out terminates the processing of your session. Under the Consumer Rights Directive you benefit from a 14-day withdrawal period during which you may cancel your logout.',
                      confirmLabel: 'Request logout',
                    },
                    {
                      title: 'Logout request registered',
                      icon: 'clock',
                      body: (
                        <>
                          You will be logged out within <b>30 working days</b>. Until then, please continue to use the service normally.
                          <br />
                          <br />
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <FiCheck /> Request {ref('LGT')} logged
                          </span>
                        </>
                      ),
                      confirmLabel: 'Continue using Jean(ne)-Claude',
                      cancelLabel: null,
                    },
                  ],
                )
              }
            >
              Log out (14-day withdrawal period)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

const BAR_ITEMS = ['bar.hosted', 'bar.aiAct', 'bar.gdpr', 'bar.langs', 'bar.ce', 'bar.a11y'] as const

export function ComplianceBar() {
  const t = useT()
  // Each half ends with a separator (phones only) so that both halves of the ticker are identical
  const items = (
    <>
      {BAR_ITEMS.map((key, i) => (
        <span key={key} className="flex items-center gap-3">
          {i > 0 && <span className="not-italic">·</span>}
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex cursor-help items-center gap-1.5 hover:underline">
                {i === 0 && <FiCheck className="not-italic" />}
                {t(key)}
              </span>
            </TooltipTrigger>
            <TooltipContent>{t(`${key}.tip` as TKey)}</TooltipContent>
          </Tooltip>
        </span>
      ))}
      <span className="not-italic md:hidden">·</span>
    </>
  )
  return (
    <div className="flex h-[30px] shrink-0 items-center overflow-hidden border-b border-amber-200 bg-eu-cream text-[12px] whitespace-nowrap text-[#3b3410] italic md:justify-center md:px-4">
      <div className="flex w-max items-center motion-safe:animate-marquee md:w-auto md:animate-none!">
        <div className="flex items-center gap-3 pr-3 md:pr-0">{items}</div>
        <div className="flex items-center gap-3 pr-3 md:hidden" aria-hidden>
          {items}
        </div>
      </div>
    </div>
  )
}
