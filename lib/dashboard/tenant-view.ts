/**
 * Everything the tenant screens know about "you".
 *
 * One module so the nine tenant pages cannot drift about who the signed-in
 * tenant is or what they owe. The landlord side reads whole datasets; the
 * tenant side reads exactly one person's slice of them, and that slice is
 * derived here rather than re-filtered on each page.
 *
 * Nothing invents data. Every field comes from `sample-data.ts`, which the
 * landlord dashboard also reads — so the payment the landlord sees in their
 * ledger is literally the same record the tenant sees in theirs, and
 * `verify:data` fails if they ever disagree.
 */

import { formatMoney } from '@/lib/format'
import {
  RENT_DUE_DAY,
  SIGNED_IN_TENANT_ID,
  sampleConversations,
  sampleDocuments,
  sampleMaintenance,
  sampleTenancy,
  sampleTenantPayments,
  sampleTenants,
  type Conversation,
  type MaintenanceRequest,
  type StoredDocument,
  type Tenant,
  type TenantPayment,
  type TenancyDetail,
} from '@/lib/dashboard/sample-data'

/** The signed-in tenant. Throws at module load if the id ever goes stale,
 *  which is better than nine pages rendering an empty shell. */
export const me: Tenant = (() => {
  const found = sampleTenants.find((t) => t.id === SIGNED_IN_TENANT_ID)
  if (!found) {
    throw new Error(
      `SIGNED_IN_TENANT_ID "${SIGNED_IN_TENANT_ID}" is not in sampleTenants. ` +
        'The tenant dashboard has no one to be about.',
    )
  }
  return found
})()

export const tenancy: TenancyDetail = sampleTenancy

export const myPayments: TenantPayment[] = sampleTenantPayments

export const myJobs: MaintenanceRequest[] = sampleMaintenance.filter(
  (j) => j.tenant === me.name && j.unit === me.unit && j.property === me.property,
)

export const myDocuments: StoredDocument[] = sampleDocuments.filter(
  (d) => d.tenant === me.name,
)

export const myThread: Conversation | undefined = sampleConversations.find(
  (c) => c.tenant === me.name,
)

/** An amount in the currency the tenancy agreement was signed in. */
export function money(amount: number): string {
  return formatMoney(amount, tenancy.currency)
}

/** Months from period `a` to period `b`, both `YYYY-MM`. */
function monthsFrom(a: string, b: string): number {
  const [ay, am] = a.split('-').map(Number)
  const [by, bm] = b.split('-').map(Number)
  return (by - ay) * 12 + (bm - am)
}

const SERVICE_CHARGE_EVERY = { monthly: 1, quarterly: 3, annually: 12 } as const

export const SERVICE_CHARGE_LABEL = {
  monthly: 'monthly',
  quarterly: 'quarterly',
  annually: 'annually',
} as const

/**
 * The service charge billed in `period` (YYYY-MM), or 0.
 *
 * Charged only where the contract has one, from its first period, and then
 * every month, quarter or year after — so a quarterly charge lands on one
 * month in three rather than being spread across all of them.
 */
export function serviceChargeFor(period: string): number {
  const sc = tenancy.serviceCharge
  if (!sc) return 0
  const since = monthsFrom(sc.startsOn, period)
  if (since < 0) return 0
  return since % SERVICE_CHARGE_EVERY[sc.frequency] === 0 ? sc.amount : 0
}

export interface UtilityCharge {
  name: string
  /** 0 while a metered utility has not been read for this period yet. */
  amount: number
  /** e.g. "14 m³ × Ksh 130 · read 30 September 2026". */
  detail: string
  /** Metered and not yet read — the amount is still to come. */
  pending: boolean
}

/**
 * The utilities billed in `period`: each fixed one on its frequency, each
 * metered one from that period's reading. A metered utility with no reading
 * yet is returned as pending, so a total never quietly leaves it out.
 */
export function utilitiesFor(period: string): UtilityCharge[] {
  const out: UtilityCharge[] = []
  for (const u of tenancy.utilities ?? []) {
    const since = monthsFrom(u.startsOn, period)
    if (since < 0 || since % SERVICE_CHARGE_EVERY[u.frequency] !== 0) continue
    if (u.billing === 'fixed') {
      out.push({ name: u.name, amount: u.amount ?? 0, detail: `${SERVICE_CHARGE_LABEL[u.frequency]} charge`, pending: false })
      continue
    }
    const bill = (tenancy.utilityBills ?? []).find((b) => b.utility === u.name && b.period === period)
    if (bill) {
      const used = bill.current - bill.previous
      out.push({
        name: u.name,
        amount: bill.amount,
        detail: `${used} ${u.unit ?? 'units'} × ${money(u.rate ?? 0)} · read ${formatFullDate(bill.readOn)}`,
        pending: false,
      })
    } else {
      out.push({ name: u.name, amount: 0, detail: 'billed after the meter is read', pending: true })
    }
  }
  return out
}

/** What a period costs: rent, plus any service charge and utilities due in it. */
export function amountDueFor(period: string): {
  rent: number
  serviceCharge: number
  utilities: UtilityCharge[]
  utilitiesTotal: number
  /** True if a metered utility is still to be added once it is read. */
  utilitiesPending: boolean
  total: number
} {
  const serviceCharge = serviceChargeFor(period)
  const utilities = utilitiesFor(period)
  const utilitiesTotal = utilities.reduce((sum, u) => sum + u.amount, 0)
  return {
    rent: me.rent,
    serviceCharge,
    utilities,
    utilitiesTotal,
    utilitiesPending: utilities.some((u) => u.pending),
    total: me.rent + serviceCharge + utilitiesTotal,
  }
}

/**
 * Where the lease has got to, in whole months — from the tenancy rather than a
 * hardcoded twelve, since a lease is not always a year.
 */
export function leaseProgress(asOf: string): {
  monthsElapsed: number
  monthsTotal: number
  percent: number
  daysLeft: number
} {
  const monthsTotal = Math.max(Math.round(daysBetween(me.moveIn, me.leaseEnd) / 30), 1)
  const monthsElapsed = Math.min(Math.max(Math.round(daysBetween(me.moveIn, asOf) / 30), 0), monthsTotal)
  return {
    monthsElapsed,
    monthsTotal,
    percent: Math.round((monthsElapsed / monthsTotal) * 100),
    daysLeft: Math.max(daysBetween(asOf, me.leaseEnd), 0),
  }
}

/** Within this many days of the due date, rent counts as "due soon". */
export const DUE_SOON_DAYS = 14

export type RentState = 'clear' | 'due' | 'overdue'

/**
 * Whether the tenant should be told about rent right now, and in what tone.
 *
 * `clear` means nothing to chase — the next date is further off than
 * DUE_SOON_DAYS, so no card is shown at all. `due` is orange, `overdue` red.
 */
export function rentStatus(asOf: string): {
  state: RentState
  due: string
  daysToDue: number
  period: string
  amount: ReturnType<typeof amountDueFor>
} {
  const due = rentDueDate(asOf)
  const daysToDue = daysBetween(asOf, due)
  const period = periodOf(due)
  const state: RentState =
    daysToDue < 0 ? 'overdue' : daysToDue <= DUE_SOON_DAYS ? 'due' : 'clear'
  return { state, due, daysToDue, period, amount: amountDueFor(period) }
}

/**
 * The stages a maintenance request moves through, as the tenant sees them.
 *
 * Derived from the shared job record rather than stored, so the landlord's
 * board and the tenant's tracker cannot disagree: acknowledged once the agent
 * has seen it, notified once a technician is booked, sent once they are on
 * the job.
 */
export const REQUEST_STAGES = [
  'Open',
  'Acknowledged',
  'Expert notified',
  'Expert sent',
  'Resolved',
] as const

export type RequestStage = (typeof REQUEST_STAGES)[number]

export function requestStage(job: MaintenanceRequest): number {
  switch (job.status) {
    case 'resolved':
      return 4
    case 'in_progress':
      return 3
    case 'scheduled':
      return 2
    default:
      return job.acknowledgedAt ? 1 : 0
  }
}

/**
 * The rent date the tenant is actually being asked about.
 *
 * NOT simply "the next 1st on or after today". That was the first version and
 * it was wrong in the one case that matters: on 5 October with October rent
 * unpaid it pointed at 1 November and told the tenant they had 26 days, when
 * in fact they were four days late. On a screen about rent, telling someone
 * they have time they do not have is how they end up with a late fee.
 *
 * So the answer depends on whether the period covering `asOf` has been
 * settled. If it has, the next thing to pay is next month's. If it has not,
 * the date in question is this month's — already in the past, which is exactly
 * what the caller needs to know to render it as overdue.
 *
 * Built from UTC parts rather than date arithmetic so the server and the client
 * cannot land on different days either side of midnight — the bug class that
 * makes a countdown flicker by one on first paint.
 */
export function rentDueDate(asOf: string): string {
  const [y, m] = asOf.slice(0, 10).split('-').map(Number)
  const thisMonthDue = `${y}-${String(m).padStart(2, '0')}-${String(RENT_DUE_DAY).padStart(2, '0')}`

  if (!isPeriodSettled(asOf)) return thisMonthDue

  const nextMonth = m === 12 ? 1 : m + 1
  const nextYear = m === 12 ? y + 1 : y
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(RENT_DUE_DAY).padStart(2, '0')}`
}

/** Whole days from `asOf` to `date`. Negative once the date has passed. */
export function daysBetween(asOf: string, date: string): number {
  const utc = (iso: string) => {
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
    // Months are zero-based in Date.UTC. Passing the 1-based month shifts BOTH
    // dates into the following month, which is not harmless: 21 Sep → 1 Oct
    // became 21 Oct → 1 Nov and counted 11 days instead of 10, because the
    // shifted months have different lengths.
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((utc(date) - utc(asOf)) / 86_400_000)
}

/** The period a payment covers, as `YYYY-MM`. */
export function periodOf(date: string): string {
  return date.slice(0, 7)
}

/** Whether rent for the period covering `asOf` has been settled. */
export function isPeriodSettled(asOf: string): boolean {
  const period = periodOf(asOf)
  return myPayments.some((p) => p.period === period && p.status === 'paid')
}

/** "September 2026" — the long form used in copy. */
export function formatPeriod(period: string): string {
  const [y, m] = period.split('-').map(Number)
  return `${MONTHS[m - 1]} ${y}`
}

/** "1 October" — a date the tenant is being asked to act on. */
export function formatDueDate(date: string): string {
  const [, m, d] = date.slice(0, 10).split('-').map(Number)
  return `${d} ${MONTHS[m - 1]}`
}

/** "15 January 2026". Tenant-facing dates are read by a person, not parsed. */
export function formatFullDate(date: string): string {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/**
 * Rent paid so far, month by month, as a running total.
 *
 * A cumulative series rather than the monthly figure, deliberately. Grace pays
 * the same 72,000 every month, so plotting the monthly amount draws a flat line
 * that says nothing — the same mistake as the occupancy sparkline that was
 * tried and removed on the landlord dashboard. The running total actually
 * moves, and "how much have I paid into this tenancy" is a question a tenant
 * genuinely asks, usually when a deposit is being discussed.
 *
 * Oldest first, because that is the direction a chart reads.
 */
export function paidToDateSeries(): { value: number; date: string }[] {
  const oldestFirst = [...myPayments].reverse()
  let running = 0
  return oldestFirst
    .filter((p) => p.status === 'paid')
    .map((p) => {
      running += p.amount
      return { value: running, date: formatPeriod(p.period) }
    })
}

/** Everything paid into this tenancy so far, in KES. */
export function paidToDate(): number {
  return myPayments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0)
}

/**
 * The rent still to fall due before the lease ends.
 *
 * Derived from the lease rather than listed, so it cannot drift from the
 * tenancy: every 1st between the next due date and `leaseEnd`. The page this
 * replaces hardcoded three upcoming months as "May, June, July 2024", which
 * stopped being true the moment the date passed.
 *
 * Oldest first.
 */
export function upcomingPayments(
  asOf: string,
): {
  period: string
  due: string
  amount: number
  rent: number
  serviceCharge: number
  utilities: UtilityCharge[]
  utilitiesPending: boolean
  partMonth?: boolean
}[] {
  const out: {
    period: string
    due: string
    amount: number
    rent: number
    serviceCharge: number
    utilities: UtilityCharge[]
    utilitiesPending: boolean
    partMonth?: boolean
  }[] = []
  const end = me.leaseEnd.slice(0, 10)
  const [endY, endM, endD] = end.split('-').map(Number)

  let [y, m] = rentDueDate(asOf).slice(0, 10).split('-').map(Number)
  // Cap the walk so a bad lease date can never spin forever.
  for (let i = 0; i < 60; i++) {
    const due = `${y}-${String(m).padStart(2, '0')}-${String(RENT_DUE_DAY).padStart(2, '0')}`
    if (due > end) break

    // The month the lease ends in is a part month, and is charged as one — the
    // same way the move-in month was. Without this the last row billed a full
    // Ksh 72,000 for a fortnight and "left on lease" was overstated by the
    // difference, which is the kind of number a tenant plans around.
    const isLast = y === endY && m === endM
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
    const rent = isLast ? Math.round((me.rent * endD) / daysInMonth) : me.rent
    const period = `${y}-${String(m).padStart(2, '0')}`
    const serviceCharge = serviceChargeFor(period)
    const utilities = utilitiesFor(period)
    const utilitiesTotal = utilities.reduce((sum, u) => sum + u.amount, 0)

    out.push({
      period,
      due,
      amount: rent + serviceCharge + utilitiesTotal,
      rent,
      serviceCharge,
      utilities,
      utilitiesPending: utilities.some((u) => u.pending),
      ...(isLast ? { partMonth: true } : {}),
    })

    m = m === 12 ? 1 : m + 1
    if (m === 1) y += 1
  }
  return out
}

/**
 * "rent Ksh 72,000 + service charge Ksh 4,500 + water Ksh 1,820" — one wording
 * for every place an amount due is broken down. A metered utility not yet read
 * is named as still to come rather than silently left out.
 */
export function describeCharges(a: ReturnType<typeof amountDueFor>): string {
  const parts = [`rent ${money(a.rent)}`]
  if (a.serviceCharge > 0) parts.push(`service charge ${money(a.serviceCharge)}`)
  for (const u of a.utilities) {
    parts.push(u.pending ? `${u.name.toLowerCase()} (after meter reading)` : `${u.name.toLowerCase()} ${money(u.amount)}`)
  }
  return parts.join(' + ')
}
