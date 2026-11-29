import Link from 'next/link'
import { Icon } from '@/components/ui/icon'
import { SOLID_LINK, SolidAction, SolidPanel, SolidStat } from '@/components/dashboard/solid-panel'
import {
  ConsoleHeader,
  PRIMARY_ACTION,
  SECONDARY_ACTION,
} from '@/components/dashboard/agency/console-header'
import { AgencyMetrics } from '@/components/dashboard/agency/agency-metrics'
import { AgentsTable } from '@/components/dashboard/agency/agents-table'
import { ArrearsAging } from '@/components/dashboard/agency/arrears-aging'
import { formatKes } from '@/lib/format'
import {
  AGENCY,
  agencyBook,
  agents,
  landlords,
  pct,
} from '@/lib/dashboard/agency-data'

/**
 * Agency console.
 *
 * Built from the landlord dashboard's own pieces, in the same order: the bento
 * (what needs acting on, then the portfolio), the two trend cards, then the
 * detail — here the agents table and the age of the arrears.
 */
export default function AgencyConsole() {
  const paid = agencyBook.occupied - agencyBook.late - agencyBook.due
  const held = landlords.filter((l) => l.payout === 'held').length

  return (
    <div className="space-y-6">
      <ConsoleHeader
        title="Agency"
        description={
          <>
            {AGENCY.name}, {AGENCY.periodLabel}.{' '}
            <span className="tabular-nums">{AGENCY.daysLeft}</span> days left to collect.
          </>
        }
        actions={
          <>
            <Link href="/dashboard/agency/earnings" className={PRIMARY_ACTION}>
              <Icon name="BarChart3" className="h-4 w-4" />
              Earnings
            </Link>
            <Link href="/dashboard/agency/landlords" className={SECONDARY_ACTION}>
              <Icon name="Building2" className="h-4 w-4" />
              Landlord payouts{held > 0 ? ` (${held} held)` : ''}
            </Link>
          </>
        }
      />

      <section aria-label="Collection and agency summary" className="grid gap-4 sm:gap-6 lg:grid-cols-6">
        <SolidPanel
          tone="overdue"
          size="lg"
          label="Late rent"
          figure={formatKes(agencyBook.arrears)}
          supporting={
            <>
              owed by <span className="tabular-nums">{agencyBook.late}</span> tenants across the agency in{' '}
              {AGENCY.periodLabel} &middot; <span className="tabular-nums">{AGENCY.daysLeft}</span> days left to
              collect
            </>
          }
          action={
            <SolidAction tone="overdue" href="/dashboard/agency/tenants?status=late">
              See late tenants
            </SolidAction>
          }
          className="lg:col-span-3"
        />
        <SolidStat
          tone="teal"
          label="Tenants paid"
          value={`${paid} of ${agencyBook.occupied}`}
          icon="CheckCircle"
          meter={{
            current: paid,
            total: agencyBook.occupied,
            caption: `${pct(paid, agencyBook.occupied)}% · ${formatKes(agencyBook.collected)} of ${formatKes(agencyBook.expected)} collected`,
          }}
          className="lg:col-span-3"
        />
        <SolidStat
          tone="navy"
          label="Agents"
          value={String(agents.length)}
          icon="Briefcase"
          supporting={
            <Link href="/dashboard/agency/agents" className={SOLID_LINK}>
              View agents
            </Link>
          }
          className="lg:col-span-2"
        />
        <SolidStat
          tone="teal"
          label="Landlords"
          value={String(landlords.length)}
          icon="Building2"
          supporting={
            <Link href="/dashboard/agency/landlords" className={SOLID_LINK}>
              {held > 0 ? `${held} payouts held` : 'View landlords'}
            </Link>
          }
          className="lg:col-span-2"
        />
        <SolidStat
          tone="navy"
          label="Tenants"
          value={String(agencyBook.occupied)}
          icon="Users"
          supporting={
            <Link href="/dashboard/agency/tenants" className={SOLID_LINK}>
              View rent roll
            </Link>
          }
          className="lg:col-span-2"
        />
      </section>

      <AgencyMetrics />

      <AgentsTable compact />

      <ArrearsAging />
    </div>
  )
}
