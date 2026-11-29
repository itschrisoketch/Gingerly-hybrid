import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ConsoleHeader } from '@/components/dashboard/agency/console-header'
import { SolidStat } from '@/components/dashboard/solid-panel'
import { PayoutControl } from '@/components/dashboard/agency/payout-control'
import { ReassignAgent } from '@/components/dashboard/agency/reassign-agent'
import { Icon } from '@/components/ui/icon'
import { StatusBadge } from '@/components/ui/status-badge'
import { formatKes, formatLongDate } from '@/lib/format'
import { PAYOUT_DATE, agentRollups, landlords, pct, tenants } from '@/lib/dashboard/agency-data'
import { RENT_STATUS } from '@/lib/dashboard/agency-meta'

/**
 * One landlord: their payout, how their buildings are collecting, and who
 * lives in them. Reached from any landlord's name on the console. The payout
 * leads because it is the one thing on this page the agency acts on.
 */
export default async function AgencyLandlordDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const l = landlords.find((x) => x.id === id)
  if (!l) notFound()

  const rate = pct(l.book.collected, l.book.expected)
  const roll = tenants
    .filter((t) => t.landlordId === l.id)
    .sort(
      (a, b) =>
        RENT_STATUS[a.status].rank - RENT_STATUS[b.status].rank ||
        a.property.localeCompare(b.property) ||
        a.unit.localeCompare(b.unit, undefined, { numeric: true }),
    )

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/agency/landlords"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <Icon name="ArrowLeft" className="h-4 w-4" />
        All landlords
      </Link>

      <ConsoleHeader
        title={l.name}
        description={
          <>
            <ReassignAgent
              landlordName={l.name}
              currentAgentId={l.agentId}
              agents={agentRollups.map((a) => ({
                id: a.id,
                name: a.name,
                territory: a.territory,
                onLeave: a.status === 'leave',
                landlords: a.landlords.length,
              }))}
            />{' '}
            &middot; {(l.feeRate * 100).toFixed(1).replace(/\.0$/, '')}% management fee &middot;{' '}
            <span className="tabular-nums">{l.properties.length}</span>{' '}
            {l.properties.length === 1 ? 'property' : 'properties'}
          </>
        }
      />

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <PayoutControl
          initialStatus={l.payout}
          initialReason={l.holdReason}
          amountLabel={formatKes(l.payoutAmount)}
          collectedLabel={formatKes(l.book.collected)}
          feeLabel={formatKes(l.fee)}
          payoutDateLabel={formatLongDate(PAYOUT_DATE)}
        />
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
          <SolidStat
            tone="navy"
            label="Rent collected"
            value={`${rate}%`}
            icon="Percent"
            meter={{ current: l.book.collected, total: l.book.expected, caption: `${formatKes(l.book.collected)} of ${formatKes(l.book.expected)}` }}
          />
          <SolidStat
            tone={l.book.arrears > 0 ? 'overdue' : 'teal'}
            label="Late rent"
            value={formatKes(l.book.arrears)}
            icon="AlertTriangle"
            supporting={`${l.book.late} late · ${l.book.due} due`}
          />
          <SolidStat tone="teal" label="Agency fee" value={formatKes(l.fee)} icon="DollarSign" />
          <SolidStat
            tone="navy"
            label="Units let"
            value={`${l.book.occupied} of ${l.book.units}`}
            icon="Home"
            meter={{ current: l.book.occupied, total: l.book.units }}
          />
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-card">
        <header className="p-5 pb-2">
          <h2 className="text-base font-semibold text-foreground">Properties</h2>
        </header>
        <ul className="divide-y divide-dashed divide-border px-5 pb-2">
          {l.properties.map((p) => {
            const here = roll.filter((t) => t.property === p.name)
            const expected = here.reduce((n, t) => n + t.rent, 0)
            const collected = here.filter((t) => t.status === 'paid').reduce((n, t) => n + t.rent, 0)
            return (
              <li key={p.name} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-foreground">{p.name}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {here.length} of {p.units} units let
                  </p>
                </div>
                <p className="text-sm tabular-nums text-foreground">
                  {formatKes(collected)} <span className="text-muted-foreground">of {formatKes(expected)} ·</span>{' '}
                  {pct(collected, expected)}%
                </p>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="rounded-2xl border border-border bg-card">
        <header className="p-5 pb-2">
          <h2 className="text-base font-semibold text-foreground">Tenants</h2>
          <p className="text-sm text-muted-foreground">Late first, then due, then paid</p>
        </header>
        <ul className="divide-y divide-dashed divide-border px-5 pb-2">
          {roll.map((t) => {
            const s = RENT_STATUS[t.status]
            return (
              <li key={t.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{t.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {t.unit}, {t.property}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <StatusBadge tone={s.tone} icon={s.icon} size="sm">
                    {s.label}
                  </StatusBadge>
                  {t.daysLate ? <span className="text-muted-foreground tabular-nums">{t.daysLate} days</span> : null}
                  <span className="w-24 text-right font-medium tabular-nums text-foreground">{formatKes(t.rent)}</span>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
