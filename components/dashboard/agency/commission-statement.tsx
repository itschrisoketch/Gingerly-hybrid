import Link from 'next/link'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatKes, initials } from '@/lib/format'
import { agencyEarnings, agentRollups, lettings, tenants, agentName } from '@/lib/dashboard/agency-data'

/**
 * The month's commission, agent by agent, as a statement that adds up.
 *
 * A statement rather than a chart because every cell here is a sum an agent
 * may dispute on payday, and a disputed sum needs its working shown. The
 * footer row totals each column, and those totals are the same figures the
 * console's money flow shows — they are summed from the same rows, so they
 * cannot disagree.
 */
export function CommissionStatement({ className }: { className?: string }) {
  const rows = [...agentRollups].sort((a, b) => b.commission - a.commission)
  const totals = {
    fees: rows.reduce((n, a) => n + a.fees, 0),
    letting: rows.reduce((n, a) => n + a.lettingFees, 0),
    commission: rows.reduce((n, a) => n + a.commission, 0),
    agency: rows.reduce((n, a) => n + a.agencyShare, 0),
  }

  const head = 'pb-3 pr-6 text-xs font-medium uppercase tracking-wider text-muted-foreground'

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="pb-2">
        <CardTitle>Commission statement</CardTitle>
        <CardDescription>{'Each agent\'s share of the fees on their landlords'}</CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th scope="col" className={head}>Agent</th>
                <th scope="col" className={cn(head, 'text-right')}>Management</th>
                <th scope="col" className={cn(head, 'text-right')}>Letting</th>
                <th scope="col" className={cn(head, 'text-right')}>Split</th>
                <th scope="col" className={cn(head, 'text-right')}>Commission</th>
                <th scope="col" className={cn(head, 'pr-0 text-right')}>Agency keeps</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-b border-dashed border-border transition-colors hover:bg-muted/40">
                  <th scope="row" className="py-3 pr-6 text-left font-normal">
                    <span className="flex items-center gap-3">
                      <Avatar size="sm">
                        <AvatarFallback>{initials(a.name)}</AvatarFallback>
                      </Avatar>
                      <span>
                        <Link href={`/dashboard/agency/agents/${a.id}`} className="block font-medium text-foreground hover:underline">{a.name}</Link>
                        <span className="block text-muted-foreground">{a.territory}</span>
                      </span>
                    </span>
                  </th>
                  <td className="py-3 pr-6 text-right tabular-nums text-foreground">{formatKes(a.fees)}</td>
                  <td className="py-3 pr-6 text-right tabular-nums text-foreground">{formatKes(a.lettingFees)}</td>
                  <td className="py-3 pr-6 text-right tabular-nums text-muted-foreground">{Math.round(a.split * 100)}%</td>
                  <td className="py-3 pr-6 text-right font-medium tabular-nums text-foreground">{formatKes(a.commission)}</td>
                  <td className="py-3 text-right font-medium tabular-nums text-accent-text">{formatKes(a.agencyShare)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <th scope="row" className="pt-3 pr-6 text-left text-foreground">Total</th>
                <td className="pt-3 pr-6 text-right tabular-nums text-foreground">{formatKes(totals.fees)}</td>
                <td className="pt-3 pr-6 text-right tabular-nums text-foreground">{formatKes(totals.letting)}</td>
                <td className="pt-3 pr-6" />
                <td className="pt-3 pr-6 text-right tabular-nums text-foreground">{formatKes(totals.commission)}</td>
                <td className="pt-3 text-right tabular-nums text-accent-text">{formatKes(totals.agency)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <ul className="sm:hidden">
          {rows.map((a) => (
            <li key={a.id} className="space-y-1.5 border-b border-dashed border-border px-3 py-3">
              <div className="flex items-center justify-between gap-3">
                <Link href={`/dashboard/agency/agents/${a.id}`} className="block truncate font-medium text-foreground hover:underline">{a.name}</Link>
                <p className="shrink-0 font-semibold tabular-nums text-foreground">{formatKes(a.commission)}</p>
              </div>
              <p className="text-sm text-muted-foreground tabular-nums">
                {Math.round(a.split * 100)}% of {formatKes(a.fees + a.lettingFees)} &middot; agency keeps{' '}
                <span className="text-accent-text">{formatKes(a.agencyShare)}</span>
              </p>
            </li>
          ))}
          <li className="flex items-center justify-between px-3 pt-3 font-semibold">
            <span>Total commission</span>
            <span className="tabular-nums">{formatKes(totals.commission)}</span>
          </li>
        </ul>
      </CardContent>
    </Card>
  )
}

/** This month's new lets: the lumpy half of agency revenue, itemised. */
export function NewLets({ className }: { className?: string }) {
  const byId = new Map(tenants.map((t) => [t.id, t]))

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="pb-2">
        <CardTitle>New lets</CardTitle>
        <CardDescription>
          <span className="tabular-nums">{lettings.length}</span> units let this month, charged at half
          a month&rsquo;s rent
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        <ul>
          {lettings.map((l) => {
            const t = byId.get(l.tenantId)
            if (!t) return null
            return (
              <li key={l.tenantId} className="rule-b flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">
                    {t.unit}, {t.property}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {t.name} &middot; let by {agentName(l.agentId).split(' ')[0]}
                  </p>
                </div>
                <p className="shrink-0 font-medium tabular-nums text-foreground">{formatKes(l.fee)}</p>
              </li>
            )
          })}
        </ul>
        <div className="rule-t mx-0 flex items-center justify-between px-5 pb-2 pt-3 text-sm font-semibold">
          <span>Letting fees</span>
          <span className="tabular-nums">{formatKes(agencyEarnings.lettingFees)}</span>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * The month's money from rent in to what the agency keeps, as a plain list of
 * sums. Each line is subtracted from the one above it, so it reads top down
 * like a statement.
 */
export function MonthBreakdown({ className }: { className?: string }) {
  const e = agencyEarnings
  const lines: { label: string; value: number; tone?: 'muted' | 'total' }[] = [
    { label: 'Rent collected', value: e.collected },
    { label: 'Paid to landlords', value: -e.toLandlords, tone: 'muted' },
    { label: 'Management fees', value: e.managementFees },
    { label: 'Letting fees', value: e.lettingFees },
    { label: 'Agency revenue', value: e.gross, tone: 'total' },
    { label: 'Agent commission', value: -e.commissions, tone: 'muted' },
    { label: 'Agency keeps', value: e.net, tone: 'total' },
  ]

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="pb-2">
        <CardTitle>This month</CardTitle>
        <CardDescription>From rent collected to what the agency keeps</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="text-sm">
          {lines.map((l) => (
            <div
              key={l.label}
              className={cn(
                'flex items-baseline justify-between gap-4 py-2.5',
                l.tone === 'total' && 'border-t border-dashed border-border font-semibold',
              )}
            >
              <dt className={l.tone === 'total' ? 'text-foreground' : 'text-muted-foreground'}>{l.label}</dt>
              <dd className={cn('tabular-nums', l.label === 'Agency keeps' ? 'text-accent-text' : 'text-foreground')}>
                {l.value < 0 ? `− ${formatKes(-l.value)}` : formatKes(l.value)}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
