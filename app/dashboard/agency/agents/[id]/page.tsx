import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ConsoleHeader, SECONDARY_ACTION } from '@/components/dashboard/agency/console-header'
import { SolidStat } from '@/components/dashboard/solid-panel'
import { RemindTenants } from '@/components/dashboard/agency/remind-tenants'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Icon } from '@/components/ui/icon'
import { StatusBadge } from '@/components/ui/status-badge'
import { formatKes, formatLongDate, initials } from '@/lib/format'
import { AGENCY, agentRollups, pct, tenants } from '@/lib/dashboard/agency-data'
import { PAYOUT_STATUS, RENT_STATUS } from '@/lib/dashboard/agency-meta'

/**
 * One agent's book: who they look after, how collection is going, what is
 * late, and what they earned this month. Reached from any agent's name on the
 * console. Every figure is the same rollup the Agents table shows, read for
 * one person.
 */
export default async function AgencyAgentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const a = agentRollups.find((x) => x.id === id)
  if (!a) notFound()

  const rate = pct(a.book.collected, a.book.expected)
  const chase = tenants
    .filter((t) => t.agentId === a.id && t.status !== 'paid')
    .sort((x, y) => RENT_STATUS[x.status].rank - RENT_STATUS[y.status].rank || (y.daysLate ?? 0) - (x.daysLate ?? 0))

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/agency/agents"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <Icon name="ArrowLeft" className="h-4 w-4" />
        All agents
      </Link>

      <ConsoleHeader
        title={a.name}
        description={
          <>
            {a.territory} &middot; with {AGENCY.name.split(' ')[0]} since {formatLongDate(a.joined)}
            {a.status === 'leave' ? <> &middot; on leave</> : null}
          </>
        }
        actions={
          <>
            <a href={`tel:${a.phone.replace(/\s/g, '')}`} className={SECONDARY_ACTION}>
              <Icon name="Phone" className="h-4 w-4" />
              {a.phone}
            </a>
            <a href={`mailto:${a.email}`} className={SECONDARY_ACTION}>
              <Icon name="Mail" className="h-4 w-4" />
              Email
            </a>
          </>
        }
      />

      <section aria-label={`${a.name}'s figures`} className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        <SolidStat
          tone="teal"
          label="Rent collected"
          value={`${rate}%`}
          icon="Percent"
          meter={{
            current: a.book.collected,
            total: a.book.expected,
            caption: `${formatKes(a.book.collected)} of ${formatKes(a.book.expected)}`,
          }}
        />
        <SolidStat
          tone={a.book.arrears > 0 ? 'overdue' : 'navy'}
          label="Late rent"
          value={formatKes(a.book.arrears)}
          icon="AlertTriangle"
          supporting={`${a.book.late} late · ${a.book.due} due`}
        />
        <SolidStat
          tone="navy"
          label="Commission"
          value={formatKes(a.commission)}
          icon="DollarSign"
          supporting={`${Math.round(a.split * 100)}% split on ${formatKes(a.fees + a.lettingFees)} of fees`}
        />
        <SolidStat
          tone="teal"
          label="Tenants"
          value={`${a.book.occupied} of ${a.book.units}`}
          icon="Users"
          meter={{ current: a.book.occupied, total: a.book.units, caption: `${a.landlords.length} landlords` }}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card lg:col-span-2">
          <header className="p-5 pb-2">
            <h2 className="text-base font-semibold text-foreground">Landlords</h2>
            <p className="text-sm text-muted-foreground">Everyone in {a.name.split(' ')[0]}&rsquo;s book</p>
          </header>
          <ul className="divide-y divide-dashed divide-border px-5 pb-2">
            {a.landlords.map((l) => {
              const lr = pct(l.book.collected, l.book.expected)
              const ps = PAYOUT_STATUS[l.payout]
              return (
                <li key={l.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <Link
                    href={`/dashboard/agency/landlords/${l.id}`}
                    className="flex min-w-0 items-center gap-3 rounded-lg hover:underline"
                  >
                    <Avatar size="sm">
                      <AvatarFallback>{initials(l.name)}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">{l.name}</span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {l.properties.map((p) => p.name).join(', ')}
                      </span>
                    </span>
                  </Link>
                  <div className="flex shrink-0 items-center gap-4 text-sm">
                    <span className="tabular-nums text-foreground">
                      {lr}% <span className="text-muted-foreground">collected</span>
                    </span>
                    <StatusBadge tone={ps.tone} icon={ps.icon} size="sm">
                      {ps.label}
                    </StatusBadge>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">Commission this month</h2>
          <dl className="mt-3 space-y-3 text-sm">
            <Row label="Management fees" value={formatKes(a.fees)} />
            <Row label="Letting fees" value={formatKes(a.lettingFees)} />
            <Row label={`Agent's share (${Math.round(a.split * 100)}%)`} value={formatKes(a.commission)} strong />
            <Row label="Agency keeps" value={formatKes(a.agencyShare)} />
          </dl>
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-card">
        <header className="flex flex-wrap items-start justify-between gap-3 p-5 pb-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">Rent to chase</h2>
            <p className="text-sm text-muted-foreground">Late first, then due, oldest debt first</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <RemindTenants
              agencyName={AGENCY.name}
              periodLabel={AGENCY.periodLabel}
              targets={chase.map((t) => ({
                id: t.id,
                name: t.name,
                place: `${t.unit}, ${t.property}`,
                amountLabel: formatKes(t.rent),
                status: t.status as 'late' | 'due',
                daysLate: t.daysLate,
              }))}
            />
            <Link
              href={`/dashboard/agency/tenants?agent=${a.id}`}
              className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-accent hover:bg-accent/10"
            >
              Full rent roll
              <Icon name="ArrowRight" className="h-4 w-4" />
            </Link>
          </div>
        </header>
        {chase.length === 0 ? (
          <p className="px-5 pb-6 text-sm text-muted-foreground">Everyone in this book has paid.</p>
        ) : (
          <ul className="divide-y divide-dashed divide-border px-5 pb-2">
            {chase.map((t) => {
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
                    {t.daysLate ? (
                      <span className="text-muted-foreground tabular-nums">{t.daysLate} days</span>
                    ) : null}
                    <span className="w-24 text-right font-medium tabular-nums text-foreground">{formatKes(t.rent)}</span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className={strong ? 'font-medium text-foreground' : 'text-muted-foreground'}>{label}</dt>
      <dd className={strong ? 'font-semibold tabular-nums text-foreground' : 'tabular-nums text-foreground'}>{value}</dd>
    </div>
  )
}
