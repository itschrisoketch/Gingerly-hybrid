import { SolidPanel, type CardTone } from '@/components/dashboard/tenant/tenant-cards'

/**
 * Lease tracking: how far through the lease the tenant is, as a solid block
 * with a meter. Kept on review ("retain the lease tracking") alongside the
 * lease reminder pop-up. Rendered only where the tenancy has a lease.
 */
export function LeaseTracker({
  monthsElapsed,
  monthsTotal,
  percent,
  daysLeft,
  startLabel,
  endLabel,
  tone = 'teal',
  className,
}: {
  monthsElapsed: number
  monthsTotal: number
  percent: number
  daysLeft: number
  startLabel: string
  endLabel: string
  tone?: CardTone
  className?: string
}) {
  const clamped = Math.min(Math.max(percent, 0), 100)
  return (
    <SolidPanel
      as="div"
      tone={tone}
      label="Lease"
      figure={
        <span className="flex items-baseline justify-between gap-4">
          <span>
            {monthsElapsed} of {monthsTotal} months
          </span>
          <span className="text-white/90">{clamped}%</span>
        </span>
      }
      className={className}
    >
      <div
        role="progressbar"
        aria-label="Lease progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="h-2 w-full overflow-hidden rounded-full bg-white/25"
      >
        <div className="h-full rounded-full bg-white" style={{ width: `${clamped}%` }} />
      </div>
      <p className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-white/90">
        <span>Started {startLabel}</span>
        <span>
          Ends {endLabel} &middot; <span className="tabular-nums">{daysLeft}</span>{' '}
          {daysLeft === 1 ? 'day' : 'days'} left
        </span>
      </p>
    </SolidPanel>
  )
}
