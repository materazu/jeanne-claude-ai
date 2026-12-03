import { AT, BE, BG, CY, CZ, DE, DK, EE, ES, EU, FI, FR, GB, GR, HR, HU, IE, IT, LT, LU, LV, MT, NL, PL, PT, RO, SE, SI, SK } from 'country-flag-icons/react/3x2'
import { cn } from '@/lib/utils'

const FLAGS: Record<string, typeof FR> = { AT, BE, BG, CY, CZ, DE, DK, EE, ES, EU, FI, FR, GB, GR, HR, HU, IE, IT, LT, LU, LV, MT, NL, PL, PT, RO, SE, SI, SK }

export function Flag({ code, className }: { code: string; className?: string }) {
  const F = FLAGS[code] ?? EU
  return <F title={code} className={cn('inline-block h-3 w-[18px] shrink-0 rounded-[2px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.25)]', className)} />
}
