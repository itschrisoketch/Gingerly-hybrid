'use client'

import ProgressMetricCard from '@/components/ui/progress-metric-card'
import { formatKes } from '@/lib/format'
import { agencyBook, agencyEarnings, collectionTrend, earningsTrend } from '@/lib/dashboard/agency-data'

/**
 * The agency's two trend cards, on the same ProgressMetricCard the landlord
 * dashboard uses. Client-side for the same reason as DashboardMetrics: the
 * formatter is a function and cannot cross the RSC boundary.
 */
const MONTH_PERIODS = [{ label: 'Past 6 months', points: 6 }, { label: 'Past 12 months' }]

export function AgencyMetrics() {
  const revenue = earningsTrend.map((d) => ({ date: d.month, value: d.management + d.letting }))

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <ProgressMetricCard
        title="Agency revenue"
        size="sm"
        unit="KES"
        data={revenue}
        period="Past 12 months"
        periodOptions={MONTH_PERIODS}
        total={formatKes(agencyEarnings.gross)}
        totalCaption={`This month, ${formatKes(agencyEarnings.net)} kept after commission`}
        deltaLabel="vs last month"
        valueFormatter={formatKes}
      />
      <ProgressMetricCard
        title="Rent collected"
        size="sm"
        unit="KES"
        accent="teal"
        data={collectionTrend}
        period="Past 12 months"
        periodOptions={MONTH_PERIODS}
        total={formatKes(agencyBook.collected)}
        totalCaption="This month, across every agent"
        deltaLabel="vs last month"
        valueFormatter={formatKes}
      />
    </div>
  )
}
