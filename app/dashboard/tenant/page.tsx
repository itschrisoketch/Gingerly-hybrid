import Link from 'next/link'
import { LedgerTable, type LedgerRow } from '@/components/dashboard/ledger-table'
import {
  DaysPill,
  SOLID_LINK,
  SolidAction,
  SolidPanel,
  RentDueAlert,
  TENANT_TABS_LIST,
  TENANT_TABS_TRIGGER,
  TenantStatCard,
} from '@/components/dashboard/tenant/tenant-cards'
import { LeaseReminder } from '@/components/dashboard/tenant/lease-reminder'
import { LeaseTracker } from '@/components/dashboard/tenant/lease-tracker'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/format'
import {
  SERVICE_CHARGE_LABEL,
  daysBetween,
  describeCharges,
  formatDueDate,
  formatFullDate,
  formatPeriod,
  leaseProgress,
  me,
  money,
  myDocuments,
  myJobs,
  myPayments,
  myThread,
  rentStatus,
  tenancy,
} from '@/lib/dashboard/tenant-view'

/**
 * Tenant dashboard.
 *
 * Rebuilt on review back toward the original tenant template: the "Welcome
 * Home" greeting and tagline, the orange rent-due alert, the three original
 * stat cards with their navy and teal icon squares, and the tabbed lower
 * half — now Payments, My Apartment, Documents and Messages.
 *
 * Removed on review, deliberately: the "Paid" panel (the due alert now shows
 * only when rent is due — orange, or red once overdue), the Lease tile (a
 * pop-up reminder replaces it, and only for tenancies that have a lease), and
 * the rent-paid chart, which told the tenant nothing they could act on.
 *
 * Kept from the rebuild: Pay rent and Contact agent, the open-request and
 * unread-message counts, and the "Your payments" ledger — whose rows now point
 * to the receipt in Documents on hover.
 */

/** Everything on this page counts from here, so server and client agree. */
const AS_OF = '2026-09-21'

export default function TenantHome() {
  const rent = rentStatus(AS_OF)
  const lease = leaseProgress(AS_OF)
  const overdue = rent.state === 'overdue'
  const sc = tenancy.serviceCharge

  const openJobs = myJobs.filter((j) => j.status !== 'resolved')
  const unread = myThread?.unread ?? 0

  const paid = myPayments.filter((p) => p.status === 'paid')
  const methodCounts = paid.reduce<Record<string, number>>((acc, p) => {
    if (p.method) acc[p.method] = (acc[p.method] ?? 0) + 1
    return acc
  }, {})
  const usualMethod = Object.entries(methodCounts).sort((a, b) => b[1] - a[1])[0]?.[0]

  const ledger: LedgerRow[] = myPayments.slice(0, 6).map((p) => ({
    id: p.id,
    primary: formatPeriod(p.period),
    secondary: p.note,
    reference: p.reference,
    referenceLabel: `${p.method ?? 'payment'} reference`,
    method: p.method,
    at: p.at,
    status: p.status,
    amount: p.amount,
  }))

  const recentMessages = (myThread?.messages ?? []).slice(-3).reverse()

  return (
    <div className="space-y-6 sm:space-y-8">
      <LeaseReminderSlot />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Welcome Home, {me.name.split(' ')[0]}</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Everything you need to manage your rental experience &middot; <span className="font-medium text-foreground">Unit {me.unit}</span>, {me.property}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/tenant/payments"
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Icon name="Wallet" className="h-4 w-4" />
            Pay rent
          </Link>
          <Link
            href="/dashboard/tenant/messages"
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Icon name="MessageSquare" className="h-4 w-4" />
            Contact agent
          </Link>
        </div>
      </header>

      {rent.state !== 'clear' ? (
        <RentDueAlert
          overdue={overdue}
          title={overdue ? 'Rent payment overdue' : 'Rent payment due soon'}
          figure={money(rent.amount.total)}
          action={{ href: '/dashboard/tenant/payments', label: 'Pay now' }}
        >
          <span className="font-medium text-white">{formatPeriod(rent.period)}</span>
          {rent.amount.serviceCharge > 0 || rent.amount.utilities.length > 0 ? (
            <> &middot; {describeCharges(rent.amount)}</>
          ) : null}
          <span className="mt-1 block">
            {overdue ? (
              <>
                Was due on {formatFullDate(rent.due)} &middot;{' '}
                <span className="tabular-nums">{Math.abs(rent.daysToDue)}</span>{' '}
                {Math.abs(rent.daysToDue) === 1 ? 'day' : 'days'} late
              </>
            ) : (
              <>
                Due {formatFullDate(rent.due)} &middot; in{' '}
                <span className="tabular-nums">{rent.daysToDue}</span>{' '}
                {rent.daysToDue === 1 ? 'day' : 'days'}
              </>
            )}
          </span>
        </RentDueAlert>
      ) : null}

      <section aria-label="Your rent" className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-6">
        <TenantStatCard
          label="Current Rent"
          value={money(me.rent)}
          supporting={
            <>
              Due on the 1st of each month
              {sc ? (
                <span className="block">
                  + {money(sc.amount)} service charge, billed {SERVICE_CHARGE_LABEL[sc.frequency]}
                </span>
              ) : null}
              {(tenancy.utilities ?? []).map((u) => (
                <span key={u.name} className="block">
                  + {u.name.toLowerCase()},{' '}
                  {u.billing === 'metered'
                    ? `billed ${SERVICE_CHARGE_LABEL[u.frequency]} by meter`
                    : `${money(u.amount ?? 0)} ${SERVICE_CHARGE_LABEL[u.frequency]}`}
                </span>
              ))}
            </>
          }
          icon="Home"
          tone="navy"
          className="lg:col-span-2"
        />
        <TenantStatCard
          label="Next Payment"
          value={formatDueDate(rent.due)}
          supporting={
            <DaysPill tone={rent.state === 'clear' ? 'calm' : rent.state}>
              {overdue
                ? `${Math.abs(rent.daysToDue)} ${Math.abs(rent.daysToDue) === 1 ? 'day' : 'days'} late`
                : `${rent.daysToDue} ${rent.daysToDue === 1 ? 'day' : 'days'} left`}
            </DaysPill>
          }
          icon="Calendar"
          tone="teal"
          className="lg:col-span-2"
        />
        <TenantStatCard
          label="Payment Method"
          value={<span className="text-xl sm:text-2xl">{usualMethod ?? 'None yet'}</span>}
          supporting={
            <Link
              href="/dashboard/tenant/payments#methods"
              className={SOLID_LINK}
            >
              Update payment method
            </Link>
          }
          icon="Wallet"
          tone="navy"
          className="md:col-span-2 lg:col-span-2"
        />
        {tenancy.hasLease ? (
          <LeaseTracker
            {...lease}
            startLabel={formatFullDate(me.moveIn)}
            endLabel={formatFullDate(me.leaseEnd)}
            tone="teal"
            className="md:col-span-2 lg:col-span-2"
          />
        ) : null}
        <TenantStatCard
          label="No. of Requests"
          value={String(openJobs.length)}
          supporting={
            <Link href="/dashboard/tenant/maintenance" className={SOLID_LINK}>
              {openJobs.length === 0 ? 'Report an issue' : 'View open requests'}
            </Link>
          }
          icon="Wrench"
          tone={tenancy.hasLease ? 'navy' : 'teal'}
          className={tenancy.hasLease ? 'lg:col-span-2' : 'lg:col-span-3'}
        />
        <TenantStatCard
          label="Unread Messages"
          value={String(unread)}
          supporting={
            <Link href="/dashboard/tenant/messages" className={SOLID_LINK}>
              {unread === 0 ? 'Message your agent' : 'Read messages'}
            </Link>
          }
          icon="MessageSquare"
          tone={tenancy.hasLease ? 'teal' : 'navy'}
          className={tenancy.hasLease ? 'lg:col-span-2' : 'lg:col-span-3'}
        />
      </section>

      <Tabs defaultValue="payments" className="space-y-4 sm:space-y-6">
        <TabsList className={cn(TENANT_TABS_LIST, 'sm:grid-cols-4')}>
          <TabsTrigger value="payments" className={TENANT_TABS_TRIGGER}>
            <Icon name="TrendingUp" className="h-4 w-4" />
            Payments
          </TabsTrigger>
          <TabsTrigger value="apartment" className={TENANT_TABS_TRIGGER}>
            <Icon name="Home" className="h-4 w-4" />
            My Apartment
          </TabsTrigger>
          <TabsTrigger value="documents" className={TENANT_TABS_TRIGGER}>
            <Icon name="FileText" className="h-4 w-4" />
            Documents
          </TabsTrigger>
          <TabsTrigger value="messages" className={TENANT_TABS_TRIGGER}>
            <Icon name="MessageSquare" className="h-4 w-4" />
            Messages
          </TabsTrigger>
        </TabsList>

        <TabsContent value="payments">
          <LedgerTable
            title="Your payments"
            description={`Unit ${me.unit}, ${me.property} · receipts are kept in Documents`}
            primaryHeading="Period"
            whenHeading="Paid"
            rows={ledger}
            href="/dashboard/tenant/payments"
            viewAllLabel="View all payments"
            formatWhen={(at) => formatFullDate(at)}
            formatAmount={money}
            rowHint={(row) =>
              row.status === 'paid'
                ? {
                    title: `Need the receipt for ${row.primary}?`,
                    detail: 'Receipts are kept in the Documents section — download it from there.',
                    href: '/dashboard/tenant/documents',
                    hrefLabel: 'Go to Documents',
                  }
                : null
            }
            empty={{
              title: 'No payments yet',
              detail: 'Your rent will appear here once the first payment goes through.',
            }}
          />
        </TabsContent>

        <TabsContent value="apartment" className="space-y-4 sm:space-y-6">
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
            <SolidPanel
              tone="navy"
              label="Apartment details"
              figure={
                <>
                  {me.property}, Unit {me.unit}
                </>
              }
              supporting={
                <>
                  Floor {tenancy.floor} &middot; {tenancy.bedrooms} bed, {tenancy.bathrooms} bath &middot;{' '}
                  {tenancy.areaSqm} m&sup2;
                </>
              }
              action={
                <SolidAction tone="navy" href="/dashboard/tenant/home">
                  Open My Home
                </SolidAction>
              }
            />
            <SolidPanel
              tone="teal"
              label={tenancy.hasLease ? 'Lease information' : 'Tenancy information'}
              icon="FileText"
            >
              <dl className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Start date', value: formatFullDate(me.moveIn) },
                  ...(tenancy.hasLease ? [{ label: 'End date', value: formatFullDate(me.leaseEnd) }] : []),
                  { label: 'Monthly rent', value: money(me.rent) },
                  ...(sc
                    ? [{ label: 'Service charge', value: `${money(sc.amount)} ${SERVICE_CHARGE_LABEL[sc.frequency]}` }]
                    : []),
                  ...(tenancy.utilities ?? []).map((u) => ({
                    label: u.name,
                    value:
                      u.billing === 'metered'
                        ? `${money(u.rate ?? 0)} per ${u.unit ?? 'unit'}`
                        : `${money(u.amount ?? 0)} ${SERVICE_CHARGE_LABEL[u.frequency]}`,
                  })),
                  { label: 'Security deposit', value: money(tenancy.deposit) },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-white/75">{item.label}</dt>
                    <dd className="text-base font-bold text-white tabular-nums sm:text-lg">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </SolidPanel>
          </div>
        </TabsContent>

        <TabsContent value="documents">
          <Panel
            icon="FileText"
            tone="navy"
            title="Documents"
            description="Your lease, receipts and reports for this unit"
            href="/dashboard/tenant/documents"
            hrefLabel="All documents"
          >
            {myDocuments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No documents yet.</p>
            ) : (
              <ul className="space-y-3">
                {myDocuments.slice(0, 5).map((d, i) => (
                  <li
                    key={d.id}
                    className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white',
                          i % 2 === 0 ? 'bg-teal-500' : 'bg-navy-500 dark:bg-white/10',
                        )}
                      >
                        <Icon
                          name={d.kind === 'lease' ? 'Shield' : d.kind === 'statement' ? 'CheckCircle' : 'FileText'}
                          className="h-5 w-5"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{d.title}</p>
                        <p className="text-xs text-muted-foreground sm:text-sm">
                          Added {formatFullDate(d.uploadedAt)}
                          {d.note ? ` · ${d.note}` : null}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/dashboard/tenant/documents"
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <Icon name="Download" className="h-4 w-4" />
                      Open
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="messages">
          <Panel
            icon="MessageSquare"
            tone="teal"
            title="Messages"
            description={`Your conversation with ${tenancy.agent.name}, your agent`}
            href="/dashboard/tenant/messages"
            hrefLabel="Open messages"
          >
            {recentMessages.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No messages yet. Your agent will reply here.
              </p>
            ) : (
              <ul className="divide-y divide-dashed divide-border">
                {recentMessages.map((m) => (
                  <li key={m.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <span
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white',
                        m.from === 'agent' ? 'bg-teal-500' : 'bg-navy-500 dark:bg-white/10',
                      )}
                    >
                      {m.from === 'agent' ? 'AG' : 'You'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                        <span className="font-medium text-foreground">
                          {m.from === 'agent' ? tenancy.agent.name : 'You'}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {formatRelativeTime(m.at, new Date(`${AS_OF}T12:00:00Z`))}
                        </span>
                      </p>
                      <p className="line-clamp-2 text-sm text-muted-foreground">{m.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  )
}

/** The reminder exists only for tenancies that actually have a lease. */
function LeaseReminderSlot() {
  if (!tenancy.hasLease) return null
  return (
    <LeaseReminder
      startedLabel={formatFullDate(me.moveIn)}
      endsLabel={formatFullDate(me.leaseEnd)}
      daysLeft={Math.max(daysBetween(AS_OF, me.leaseEnd), 0)}
    />
  )
}

/** A tab's card, in the original template's shape: icon square, title, body. */
function Panel({
  icon,
  tone,
  title,
  description,
  href,
  hrefLabel,
  children,
}: {
  icon: 'FileText' | 'MessageSquare'
  tone: 'teal' | 'navy'
  title: string
  description: string
  href: string
  hrefLabel: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-border bg-card">
      <header className="flex flex-wrap items-start justify-between gap-3 p-4 pb-2 sm:p-6 sm:pb-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-xl text-white',
              tone === 'teal' ? 'bg-teal-500' : 'bg-navy-500 dark:bg-white/10',
            )}
          >
            <Icon name={icon} className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-foreground sm:text-xl">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <Link
          href={href}
          className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-accent transition-colors hover:bg-accent/10"
        >
          {hrefLabel}
          <Icon name="ArrowRight" className="h-4 w-4" />
        </Link>
      </header>
      <div className="space-y-4 p-4 pt-4 sm:space-y-6 sm:p-6 sm:pt-4">{children}</div>
    </section>
  )
}
