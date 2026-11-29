import { SolidStat } from '@/components/dashboard/solid-panel'
import Link from 'next/link'
import { Icon } from '@/components/ui/icon'
import { ConsoleHeader, SECONDARY_ACTION } from '@/components/dashboard/agency/console-header'
import { EarningsChart } from '@/components/dashboard/agency/earnings-chart'
import { CommissionStatement, MonthBreakdown, NewLets } from '@/components/dashboard/agency/commission-statement'
import { formatKes } from '@/lib/format'
import { agencyEarnings, earningsTrend, pct } from '@/lib/dashboard/agency-data'

/** What the agency earned, where it came from, and each agent's share. */
export default function AgencyEarnings() {
  const e = agencyEarnings
  const last = earningsTrend[earningsTrend.length - 1]
  const prev = earningsTrend[earningsTrend.length - 2]
  const change = pct(last.management + last.letting - (prev.management + prev.letting), prev.management + prev.letting)

  return (
    <div className="space-y-6">
      <ConsoleHeader
        title="Earnings"
        description={
          <>
            <span className="font-medium tabular-nums text-foreground">{formatKes(e.gross)}</span> revenue this
            month, <span className="tabular-nums">{change >= 0 ? `up ${change}%` : `down ${Math.abs(change)}%`}</span>{' '}
            on {prev.month.split(' ')[0]}.
          </>
        }
        actions={
          <Link href="/dashboard/agency/landlords" className={SECONDARY_ACTION}>
            <Icon name="Building2" className="h-4 w-4" />
            Landlord payouts
          </Link>
        }
      />

      <section aria-label="Earnings figures" className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <SolidStat tone="navy" label="Revenue" value={formatKes(e.gross)} icon="DollarSign" />
        <SolidStat tone="teal" label="Agent commission" value={formatKes(e.commissions)} icon="Briefcase" />
        <SolidStat tone="navy" label="Agency keeps" value={formatKes(e.net)} icon="Target" />
        <SolidStat tone="teal" label="Paid to landlords" value={formatKes(e.toLandlords)} icon="Building2" />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <EarningsChart
          className="lg:col-span-2"
          description="Management and letting fees, before agent commission"
        />
        <MonthBreakdown />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <CommissionStatement className="lg:col-span-2" />
        <NewLets />
      </div>
    </div>
  )
}
