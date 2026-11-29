import { cn } from '@/lib/utils'

/**
 * Kept out of controls.tsx on purpose: that file is a client module, and a
 * Server Component cannot call a plain function exported from one — `rateTone`
 * would arrive as a client reference rather than a function.
 */

/** A thin meter, for a rate that sits inside a row. */
export function InlineMeter({
  percent,
  label,
  tone = 'accent',
}: {
  percent: number
  label: string
  tone?: 'accent' | 'warning' | 'danger'
}) {
  return (
    <div
      role="meter"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
    >
      <div
        className={cn(
          'h-full rounded-full',
          tone === 'accent' && 'bg-accent',
          tone === 'warning' && 'bg-warning',
          tone === 'danger' && 'bg-destructive',
        )}
        style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }}
      />
    </div>
  )
}

/** Below 75% a book needs a conversation; below 85% it is worth watching. */
export function rateTone(percent: number): 'accent' | 'warning' | 'danger' {
  if (percent < 75) return 'danger'
  if (percent < 85) return 'warning'
  return 'accent'
}
