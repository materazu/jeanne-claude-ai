import { cn } from '@/lib/utils'

/** Circle of 12 golden stars, optionally around a chat bubble */
export function Stars({ size = 46, color = '#f8d347', className, bubble = false }: { size?: number; color?: string; className?: string; bubble?: boolean }) {
  const star = (cx: number, cy: number, r: number) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2
      const rr = i % 2 === 0 ? r : r * 0.42
      return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`
    })
    return pts.join(' ')
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 12 - Math.PI / 2
        return <polygon key={i} points={star(50 + 38 * Math.cos(a), 50 + 38 * Math.sin(a), 7.5)} fill={color} />
      })}
      {bubble && (
        <g>
          <path d="M30 34 h40 a7 7 0 0 1 7 7 v18 a7 7 0 0 1 -7 7 h-22 l-11 9 v-9 h-7 a7 7 0 0 1 -7 -7 v-18 a7 7 0 0 1 7 -7z" fill="#fff" />
          <circle cx="40" cy="50" r="3.6" fill="#113082" />
          <circle cx="50" cy="50" r="3.6" fill="#113082" />
          <circle cx="60" cy="50" r="3.6" fill="#113082" />
        </g>
      )}
    </svg>
  )
}

export function EuLogo({ size = 46, className }: { size?: number; className?: string }) {
  return (
    <div className={cn('grid place-items-center rounded-full bg-eu', className)} style={{ width: size, height: size }}>
      <Stars size={size} bubble />
    </div>
  )
}

/** Small EU flag rectangle */
export function EuFlag({ className }: { className?: string }) {
  return (
    <div className={cn('grid place-items-center bg-eu', className)}>
      <Stars size={56} />
    </div>
  )
}
