import { RemindTenants } from '@/components/dashboard/agency/remind-tenants'
import { SolidStat } from '@/components/dashboard/solid-panel'
import { ConsoleHeader } from '@/components/dashboard/agency/console-header'
import { AgencyTenantsTable } from '@/components/dashboard/agency/agency-tenants-table'
import { ArrearsAging } from '@/components/dashboard/agency/arrears-aging'
import { formatKes } from '@/lib/format'
import { AGENCY, agencyBook, pct, tenants } from '@/lib/dashboard/agency-data'

/**
 * Every tenant across the agency. `?status=late` and `?agent=` arrive from the
 * console, so "Late tenants" and an agent's "Their tenants" land pre-filtered.
 */
export default async function AgencyTenants({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; agent?: string }>
}) {
  const { status, agent } = await searchParams

  return (
    <div className="space-y-6">
      <ConsoleHeader
        title="Tenants"
        description={
          <>
            <span className="tabular-nums">{agencyBook.occupied}</span> tenants.{' '}
            <span className="font-medium tabular-nums text-foreground">{formatKes(agencyBook.arrears)}</span>{' '}
            is late across <span className="tabular-nums">{agencyBook.late}</span> of them.
          </>
        }
        actions={
          <RemindTenants
            agencyName={AGENCY.name}
            periodLabel={AGENCY.periodLabel}
            className="h-10 px-4"
            targets={tenants
              .filter((t) => t.status !== 'paid')
              .sort((x, y) => (x.status === y.status ? (y.daysLate ?? 0) - (x.daysLate ?? 0) : x.status === 'late' ? -1 : 1))
              .map((t) => ({
                id: t.id,
                name: t.name,
                place: `${t.unit}, ${t.property}`,
                amountLabel: formatKes(t.rent),
                status: t.status as 'late' | 'due',
                daysLate: t.daysLate,
              }))}
          />
        }
      />

      {/* Arrears age beside two figures, rather than four tiles in a row: how
          old the debt is matters more here than another count. */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ArrearsAging className="lg:col-span-2" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <SolidStat
            tone="teal"
            label="Paid this month"
            value={`${agencyBook.occupied - agencyBook.late - agencyBook.due} of ${agencyBook.occupied}`}
            icon="CheckCircle"
            meter={{
              current: agencyBook.occupied - agencyBook.late - agencyBook.due,
              total: agencyBook.occupied,
              caption: `${agencyBook.late + agencyBook.due} still to pay`,
            }}
          />
          <SolidStat
            tone="navy"
            label="Rent collected"
            value={`${pct(agencyBook.collected, agencyBook.expected)}%`}
            icon="Percent"
            supporting={`${formatKes(agencyBook.collected)} of ${formatKes(agencyBook.expected)}`}
          />
        </div>
      </div>

      <AgencyTenantsTable key={`${status}|${agent}`} initialStatus={status} initialAgent={agent} />
    </div>
  )
}
