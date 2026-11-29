import { LedgerTable, type LedgerRow } from '@/components/dashboard/ledger-table'
import {
  DaysPill,
  RentDueAlert,
  TENANT_TABS_LIST,
  TENANT_TABS_TRIGGER,
  TenantStatCard,
  SolidPanel,
} from '@/components/dashboard/tenant/tenant-cards'
import { AutopayCard } from '@/components/dashboard/tenant/autopay-card'
import { HashTabs } from '@/components/dashboard/tenant/hash-tabs'
import { MoveOut } from '@/components/dashboard/tenant/move-out'
import { TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Icon } from '@/components/ui/icon'
import { UnavailableButton } from '@/components/ui/unavailable-button'
import { cn } from '@/lib/utils'
import {
  SERVICE_CHARGE_LABEL,
  formatDueDate,
  formatFullDate,
  formatPeriod,
  me,
  money,
  myPayments,
  paidToDate,
  rentStatus,
  tenancy,
  upcomingPayments,
  describeCharges,
} from '@/lib/dashboard/tenant-view'

/**
 * The tenant's rent.
 *
 * Laid out on review in the original Payments template: header, the due
 * alert, three stat cards and a tabbed lower half. The cards are the brand's
 * navy and teal; orange appears only when a payment is due and red only once
 * it is overdue — on the alert and the Next Payment card, nowhere else.
 *
 * From the rebuild: the shared "Your payments" ledger for the history, the
 * lease-derived upcoming list, the methods actually used, and the honest note
 * that rent cannot be paid from here yet.
 *
 * New on review: the service charge folded into the amount due by its billing
 * frequency, amounts in the contract currency, an auto-pay option, and a
 * Moving Out Notice with a Request for Deposit beneath it.
 *
 * The figure row (paid so far, months paid, left on lease, usual method) was
 * folded into the cards and tab headings rather than dropped.
 */

/** Everything here counts from this date, so server and client agree. */
const AS_OF = '2026-09-21'

/** Notice a tenant gives before moving out. One month is the norm here. */
const NOTICE_DAYS = 30

export default function TenantPaymentsPage() {
  const rent = rentStatus(AS_OF)
  const overdue = rent.state === 'overdue'
  const sc = tenancy.serviceCharge
  const upcoming = upcomingPayments(AS_OF)
  const nextServiceCharge = upcoming.find((u) => u.serviceCharge > 0)?.period

  const paid = myPayments.filter((p) => p.status === 'paid')
  const remaining = upcoming.reduce((sum, u) => sum + u.amount, 0)
  const methodCounts = paid.reduce<Record<string, number>>((acc, p) => {
    if (p.method) acc[p.method] = (acc[p.method] ?? 0) + 1
    return acc
  }, {})
  const usualMethod = Object.entries(methodCounts).sort((a, b) => b[1] - a[1])[0]?.[0]
  const methodsUsed = Object.entries(methodCounts)
    .map(([method, count]) => ({
      method,
      count,
      last: paid.find((p) => p.method === method)?.at ?? '',
    }))
    .sort((a, b) => b.count - a.count)

  const ledger: LedgerRow[] = myPayments.map((p) => ({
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

  const nextTone = rent.state === 'clear' ? 'teal' : rent.state

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Payments</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your rent payments and payment methods with ease &middot; <span className="font-medium text-foreground">Unit {me.unit}</span>, {me.property}
          </p>
        </div>
        <UnavailableButton
          icon="Wallet"
          reason="No payments endpoint yet — pay your agent by M-Pesa or bank transfer as usual"
        >
          Pay now
        </UnavailableButton>
      </header>

      {rent.state !== 'clear' ? (
        <RentDueAlert
          overdue={overdue}
          title={overdue ? 'Payment overdue' : 'Next payment due soon'}
          figure={money(rent.amount.total)}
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
                {Math.abs(rent.daysToDue) === 1 ? 'day' : 'days'} ago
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

      <section aria-label="Your rent" className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        <TenantStatCard
          filled
          tone="navy"
          icon="Home"
          label="Current Rent"
          value={money(me.rent)}
          supporting={
            <>
              Due on the 1st of each month
              {sc ? (
                <span className="block">
                  + {money(sc.amount)} service charge, {SERVICE_CHARGE_LABEL[sc.frequency]}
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
        />
        <TenantStatCard
          filled
          tone={nextTone}
          icon="Calendar"
          label="Next Payment"
          value={formatDueDate(rent.due)}
          supporting={
            <span className="flex flex-wrap items-center gap-2">
              <span className="tabular-nums">{money(rent.amount.total)} due</span>
              <DaysPill tone={rent.state === 'clear' ? 'calm' : rent.state} filled>
                {overdue
                  ? `${Math.abs(rent.daysToDue)} ${Math.abs(rent.daysToDue) === 1 ? 'day' : 'days'} late`
                  : `${rent.daysToDue} ${rent.daysToDue === 1 ? 'day' : 'days'} remaining`}
              </DaysPill>
              {rent.amount.serviceCharge > 0 ? (
                <span className="block w-full">incl. {money(rent.amount.serviceCharge)} service charge</span>
              ) : null}
              {rent.amount.utilities.map((u) => (
                <span key={u.name} className="block w-full">
                  {u.pending ? `+ ${u.name.toLowerCase()} after meter reading` : `incl. ${money(u.amount)} ${u.name.toLowerCase()}`}
                </span>
              ))}
            </span>
          }
        />
        <TenantStatCard
          filled
          tone="teal"
          icon="Wallet"
          label="Payment Method"
          value={<span className="text-xl sm:text-2xl">{usualMethod ?? 'None yet'}</span>}
          supporting={
            <>
              {usualMethod ? `Used for ${methodCounts[usualMethod]} of ${paid.length} payments` : null}
              <a href="#methods" className="mt-1 block font-semibold text-white underline underline-offset-4 hover:text-white/85">
                Manage payment methods
              </a>
            </>
          }
          className="md:col-span-2 lg:col-span-1"
        />
      </section>

      <HashTabs
        defaultValue="history"
        values={['history', 'upcoming', 'utilities', 'methods', 'moving-out']}
        className="space-y-4 sm:space-y-6"
      >
        <TabsList className={cn(TENANT_TABS_LIST, 'sm:grid-cols-5')}>
          <TabsTrigger value="history" className={TENANT_TABS_TRIGGER}>
            <Icon name="TrendingUp" className="h-4 w-4" />
            <span className="hidden sm:inline">Payment</span> History
          </TabsTrigger>
          <TabsTrigger value="upcoming" className={TENANT_TABS_TRIGGER}>
            <Icon name="Clock" className="h-4 w-4" />
            Upcoming
          </TabsTrigger>
          <TabsTrigger value="utilities" className={TENANT_TABS_TRIGGER}>
            <Icon name="Droplets" className="h-4 w-4" />
            Utilities
          </TabsTrigger>
          <TabsTrigger value="methods" className={TENANT_TABS_TRIGGER}>
            <Icon name="Wallet" className="h-4 w-4" />
            <span className="hidden sm:inline">Payment</span> Methods
          </TabsTrigger>
          <TabsTrigger value="moving-out" className={TENANT_TABS_TRIGGER}>
            <Icon name="LogOut" className="h-4 w-4" />
            Moving Out
          </TabsTrigger>
        </TabsList>

        {/* ---------------- History ---------------- */}
        <TabsContent value="history" className="space-y-4">
          <p className="flex items-start gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            <Icon name="Info" className="mt-0.5 h-4 w-4 shrink-0" />
            Rent cannot be paid from here yet — there is no payments endpoint on the API. Pay your agent
            by M-Pesa or bank transfer as usual, and it will appear below. Receipts live in Documents
            once the receipts store is connected.
          </p>
          <LedgerTable
            title="Your payments"
            description={`${paid.length} payments, ${money(paidToDate())} paid since you moved in on ${formatFullDate(me.moveIn)}`}
            primaryHeading="Period"
            whenHeading="Paid"
            rows={ledger}
            formatWhen={formatFullDate}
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

        {/* ---------------- Upcoming ---------------- */}
        <TabsContent value="upcoming">
          <section className="rounded-2xl border border-border bg-card">
            <header className="flex flex-wrap items-start justify-between gap-3 p-4 pb-2 sm:p-6 sm:pb-2">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-500 text-white dark:bg-white/10">
                  <Icon name="Clock" className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-foreground sm:text-xl">Upcoming Payments</h2>
                  <p className="text-sm text-muted-foreground">
                    Worked out from your {tenancy.hasLease ? 'lease, which ends' : 'tenancy, to'}{' '}
                    {formatFullDate(me.leaseEnd)}
                    {sc || tenancy.utilities?.length ? `, with the service charge and utilities in the months they are billed` : null}.
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-navy-500 px-4 py-2 text-white dark:bg-white/10">
                <p className="text-xs text-white/80">Left on {tenancy.hasLease ? 'lease' : 'tenancy'}</p>
                <p className="text-lg font-bold tabular-nums">{money(remaining)}</p>
                {upcoming.some((u) => u.utilitiesPending) ? (
                  <p className="text-xs text-white/80">+ metered utilities as read</p>
                ) : null}
              </div>
            </header>
            {upcoming.length === 0 ? (
              <p className="px-4 pb-6 text-sm text-muted-foreground sm:px-6">
                Nothing further falls due before your lease ends.
              </p>
            ) : (
              <ul className="space-y-3 p-4 pt-4 sm:p-6 sm:pt-4">
                {upcoming.map((u, i) => {
                  const isNext = i === 0
                  const tone = isNext && rent.state !== 'clear' ? rent.state : null
                  return (
                    <li
                      key={u.period}
                      className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white',
                            tone === 'overdue'
                              ? 'bg-red-600'
                              : tone === 'due'
                                ? 'bg-orange-500'
                                : i % 2 === 0
                                  ? 'bg-teal-500'
                                  : 'bg-navy-500 dark:bg-white/10',
                          )}
                        >
                          <Icon name={tone ? 'Clock' : 'Calendar'} className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="font-semibold text-foreground">{formatPeriod(u.period)}</p>
                          <p className="text-xs text-muted-foreground">
                            due {formatFullDate(u.due)}
                            {u.partMonth ? ' · part month, lease ends mid-month' : null}
                          </p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="font-bold text-foreground tabular-nums">{money(u.amount)}</p>
                        {u.serviceCharge > 0 || u.utilities.length > 0 ? (
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {describeCharges({
                              rent: u.rent,
                              serviceCharge: u.serviceCharge,
                              utilities: u.utilities,
                              utilitiesTotal: 0,
                              utilitiesPending: u.utilitiesPending,
                              total: u.amount,
                            })}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </TabsContent>

        {/* ---------------- Utilities ---------------- */}
        <TabsContent value="utilities" className="space-y-4 sm:space-y-6">
          <section aria-labelledby="charges-heading" className="space-y-3">
            <div>
              <h2 id="charges-heading" className="text-lg font-bold text-foreground sm:text-xl">
                Utilities and service charge
              </h2>
              <p className="text-sm text-muted-foreground">
                Billed with your rent, in the months your contract sets.
              </p>
            </div>
            <ul className="grid gap-4 sm:gap-6 md:grid-cols-2">
              {sc ? (
                <SolidPanel
                  as="li"
                  tone="navy"
                  label={`Service charge · ${SERVICE_CHARGE_LABEL[sc.frequency]}`}
                  figure={money(sc.amount)}
                  supporting={
                    <>
                      {sc.covers}
                      {nextServiceCharge ? (
                        <span className="mt-1 block">Next billed with {formatPeriod(nextServiceCharge)} rent</span>
                      ) : null}
                    </>
                  }
                  icon="Building2"
                />
              ) : null}
              {(tenancy.utilities ?? []).map((u, i) => (
                <SolidPanel
                  key={u.name}
                  as="li"
                  tone={i % 2 === 0 ? 'teal' : 'navy'}
                  label={`${u.name} · ${u.billing === 'metered' ? 'metered' : 'fixed'}, ${SERVICE_CHARGE_LABEL[u.frequency]}`}
                  figure={
                    u.billing === 'metered' ? (
                      <>
                        {money(u.rate ?? 0)}
                        <span className="text-base font-medium text-white/85"> per {u.unit ?? 'unit'}</span>
                      </>
                    ) : (
                      money(u.amount ?? 0)
                    )
                  }
                  supporting={
                    u.billing === 'metered'
                      ? 'Your meter is read at the end of each month and the usage is added to the next rent.'
                      : 'A set amount added to your rent each billing period.'
                  }
                  icon={u.name === 'Water' ? 'Droplets' : 'Zap'}
                />
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-border bg-card">
            <header className="p-4 pb-2 sm:p-6 sm:pb-2">
              <h2 className="text-lg font-bold text-foreground sm:text-xl">Utility bills</h2>
              <p className="text-sm text-muted-foreground">Each meter reading, and what it added to your rent.</p>
            </header>
            {(tenancy.utilityBills ?? []).length === 0 ? (
              <p className="px-4 pb-6 text-sm text-muted-foreground sm:px-6">No utility bills yet.</p>
            ) : (
              <ul className="divide-y divide-dashed divide-border px-4 pb-2 sm:px-6">
                {[...(tenancy.utilityBills ?? [])]
                  .sort((a, b) => (a.period < b.period ? 1 : -1))
                  .map((b) => {
                    const u = tenancy.utilities?.find((x) => x.name === b.utility)
                    return (
                      <li key={`${b.utility}-${b.period}`} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold text-foreground">
                            {b.utility} &middot; added to {formatPeriod(b.period)}
                          </p>
                          <p className="text-sm text-muted-foreground tabular-nums">
                            Read {formatFullDate(b.readOn)} &middot; {b.previous.toLocaleString('en-KE')} →{' '}
                            {b.current.toLocaleString('en-KE')} {u?.unit} &middot; {b.current - b.previous} {u?.unit} ×{' '}
                            {money(u?.rate ?? 0)}
                          </p>
                        </div>
                        <p className="font-bold text-foreground tabular-nums">{money(b.amount)}</p>
                      </li>
                    )
                  })}
              </ul>
            )}
          </section>
        </TabsContent>

        {/* ---------------- Methods ---------------- */}
        <TabsContent value="methods" id="methods">
          <section className="rounded-2xl border border-teal-600 bg-card">
            <header className="flex flex-wrap items-start justify-between gap-3 rounded-t-2xl bg-teal-600 p-4 text-white sm:p-6">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Icon name="Wallet" className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold sm:text-xl">Payment Methods</h2>
                  <p className="text-sm text-white/85">How your rent has arrived, and how it can be collected</p>
                </div>
              </div>
            </header>

            <div className="space-y-4 p-4 sm:p-6">
              <ul className="space-y-3">
                {methodsUsed.map((m) => (
                  <li
                    key={m.method}
                    className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex h-10 w-16 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-xs font-bold text-white">
                        {m.method === 'M-Pesa' ? 'MPESA' : m.method === 'Card' ? 'CARD' : 'BANK'}
                      </span>
                      <div>
                        <p className="font-semibold text-foreground">{m.method}</p>
                        <p className="text-sm text-muted-foreground">
                          {m.method === 'M-Pesa' ? `${me.phone} · ` : null}
                          used for <span className="tabular-nums">{m.count}</span>{' '}
                          {m.count === 1 ? 'month' : 'months'} · last {formatFullDate(m.last)}
                        </p>
                      </div>
                    </div>
                    {m.method === usualMethod ? (
                      <span className="inline-flex w-fit items-center gap-1 rounded-md bg-teal-500 px-2.5 py-1 text-xs font-semibold text-white">
                        <Icon name="Star" className="h-3 w-3" />
                        Default
                      </span>
                    ) : (
                      <UnavailableButton icon="Shield" reason="No stored payment methods on the API yet">
                        Make default
                      </UnavailableButton>
                    )}
                  </li>
                ))}
              </ul>

              <AutopayCard
                methods={methodsUsed.map((m) => m.method)}
                defaultMethod={usualMethod}
                amountLabel={`${money(me.rent)}${sc ? ` + the ${SERVICE_CHARGE_LABEL[sc.frequency]} service charge` : ''}${tenancy.utilities?.length ? ' + utilities' : ''} when billed`}
              />

              <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-500 text-white dark:bg-white/10">
                    <Icon name="Plus" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">Add New Payment Method</p>
                    <p className="text-sm text-muted-foreground">Add an M-Pesa number, card or bank account</p>
                  </div>
                </div>
                <UnavailableButton
                  icon="Plus"
                  reason="No stored payment methods on the API — rent is sent to your agent directly"
                >
                  Add a method
                </UnavailableButton>
              </div>
            </div>
          </section>
        </TabsContent>

        {/* ---------------- Moving out ---------------- */}
        <TabsContent value="moving-out">
          <MoveOut
            asOf={AS_OF}
            noticeDays={NOTICE_DAYS}
            depositLabel={money(tenancy.deposit)}
            phone={me.phone}
            agentName={tenancy.agent.name}
            agentPhone={tenancy.agent.phone}
          />
        </TabsContent>
      </HashTabs>
    </div>
  )
}
