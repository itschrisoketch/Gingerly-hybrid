import { InviteAgent } from '@/components/dashboard/agency/invite-agent'
import { SolidStat } from '@/components/dashboard/solid-panel'
import { ConsoleHeader } from '@/components/dashboard/agency/console-header'
import { AgentsTable } from '@/components/dashboard/agency/agents-table'
import { formatKes } from '@/lib/format'
import { agencyBook, agencyEarnings, agents, pct } from '@/lib/dashboard/agency-data'

/** The agency's agents. `?agent=` opens that agent's detail. */
export default async function AgencyAgents({
  searchParams,
}: {
  searchParams: Promise<{ agent?: string }>
}) {
  const { agent } = await searchParams
  const working = agents.filter((a) => a.status === 'active').length

  return (
    <div className="space-y-6">
      <ConsoleHeader
        title="Agents"
        description={
          <>
            <span className="tabular-nums">{agents.length}</span> agents looking after{' '}
            <span className="tabular-nums">{agencyBook.occupied}</span> tenants.
          </>
        }
        actions={<InviteAgent />}
      />

      <section aria-label="Agent figures" className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <SolidStat
          tone="navy"
          label="Working"
          value={`${working} of ${agents.length}`}
          icon="Briefcase"
          meter={{ current: working, total: agents.length, caption: `${agents.length - working} on leave` }}
        />
        <SolidStat tone="teal" label="Commission this month" value={formatKes(agencyEarnings.commissions)} icon="DollarSign" />
        <SolidStat
          tone="navy"
          label="Rent collected"
          value={`${pct(agencyBook.collected, agencyBook.expected)}%`}
          icon="Percent"
          meter={{ current: agencyBook.collected, total: agencyBook.expected }}
        />
        <SolidStat
          tone="teal"
          label="Tenants per agent"
          value={String(Math.round(agencyBook.occupied / agents.length))}
          icon="Users"
        />
      </section>

      <AgentsTable key={agent} initialAgent={agent} />
    </div>
  )
}
