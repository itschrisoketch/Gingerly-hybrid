import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatKes } from '@/lib/format'
import { arrearsAging } from '@/lib/dashboard/agency-data'

/**
 * Late rent by how long it has been late.
 *
 * The question at agency level is not how much is late — the money flow
 * already says that — but how much of it is going stale. A shilling a week late
 * is an agent's reminder; a shilling two months late is a write-off risk. One
 * bar, split into four ages, with the oldest darkest, so the eye goes to the
 * end that matters.
 *
 * The four ages step through one hue (the destructive red) by opacity rather
 * than four unrelated colours, because they are one quantity in four degrees,
 * not four categories. Each segment is also labelled in the list underneath,
 * so the reading never depends on telling two reds apart.
 */
const SHADE = ['bg-destructive/25', 'bg-destructive/45', 'bg-destructive/70', 'bg-destructive']

export function ArrearsAging({ className }: { className?: string }) {
  const total = arrearsAging.reduce((n, b) => n + b.amount, 0)
  const count = arrearsAging.reduce((n, b) => n + b.count, 0)

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="pb-2">
        <CardTitle>Late rent by age</CardTitle>
        <CardDescription>
          <span className="tabular-nums">{formatKes(total)}</span> late across{' '}
          <span className="tabular-nums">{count}</span> tenants
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 pt-4">
        <div
          className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={arrearsAging
            .map((b) => `${b.label}: ${formatKes(b.amount)}`)
            .join(', ')}
        >
          {arrearsAging.map((b, i) =>
            b.amount > 0 ? (
              <div
                key={b.key}
                className={cn('h-full', SHADE[i])}
                style={{ width: `${(b.amount / Math.max(total, 1)) * 100}%` }}
              />
            ) : null,
          )}
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-4">
          {arrearsAging.map((b, i) => (
            <div key={b.key} className="flex items-start gap-2.5">
              <span aria-hidden="true" className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', SHADE[i])} />
              <div className="min-w-0">
                <dt className="text-sm text-muted-foreground">{b.label}</dt>
                <dd className="font-semibold tabular-nums text-foreground">{formatKes(b.amount)}</dd>
                <dd className="text-xs text-muted-foreground tabular-nums">
                  {b.count} {b.count === 1 ? 'tenant' : 'tenants'}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
