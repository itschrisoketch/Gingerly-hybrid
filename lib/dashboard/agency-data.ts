/**
 * ⚠️ SAMPLE DATA — NOT REAL, NOT FROM THE API.
 *
 * The agency console's data, one level above the landlord dashboard: an agency
 * employs agents, each agent looks after a book of landlords, each landlord
 * owns properties, and every let unit has a tenant paying rent.
 *
 * There is no agency entity in the API at all — see docs/backend-questions.md
 * and the `merchant` model, which is one landlord with one payout account. So
 * every figure on these screens is invented for design review, and the console
 * carries the same Sample data chip as the rest of the dashboard.
 *
 * HOW IT STAYS CONSISTENT. Only the agents, landlords and properties are
 * written by hand. The rent roll is generated from them with a seeded random
 * sequence, and every total — an agent's collection rate, a landlord's payout,
 * the agency's net — is summed from those rows rather than typed. That is what
 * stops the overview saying one thing and the landlords page another: there is
 * only one set of numbers, read at different heights.
 *
 * The seed is fixed, so the server and the client generate the same roll and
 * nothing rehydrates into a different answer.
 */

export const AGENCY = {
  name: 'Mwangaza Property Agents',
  periodLabel: 'September 2026',
  /** Everything here counts from this date. */
  asOf: '2026-09-24',
  /** Days left in the collection window, from `asOf` to the period's end. */
  daysLeft: 6,
}

// ---------------------------------------------------------------------------
// Hand-written structure
// ---------------------------------------------------------------------------

export type AgentStatus = 'active' | 'leave'

export interface Agent {
  id: string
  name: string
  territory: string
  phone: string
  email: string
  /** ISO date they joined the agency. */
  joined: string
  status: AgentStatus
  /** The agent's share of the management fee on their book. */
  split: number
}

export const agents: Agent[] = [
  { id: 'ag1', name: 'Wanjiru Kamau', territory: 'Kilimani & Kileleshwa', phone: '+254 712 448 210', email: 'wanjiru@mwangaza.co.ke', joined: '2021-03-01', status: 'active', split: 0.45 },
  { id: 'ag2', name: 'Brian Ochieng', territory: 'Westlands', phone: '+254 722 190 554', email: 'brian@mwangaza.co.ke', joined: '2022-01-10', status: 'active', split: 0.4 },
  { id: 'ag3', name: 'Faith Njeri', territory: 'Lavington', phone: '+254 733 602 118', email: 'faith@mwangaza.co.ke', joined: '2022-08-15', status: 'active', split: 0.4 },
  { id: 'ag4', name: 'Kevin Mutua', territory: 'South B & South C', phone: '+254 701 337 925', email: 'kevin@mwangaza.co.ke', joined: '2023-05-02', status: 'active', split: 0.35 },
  { id: 'ag5', name: 'Halima Abdi', territory: 'Parklands', phone: '+254 745 881 046', email: 'halima@mwangaza.co.ke', joined: '2024-02-19', status: 'active', split: 0.35 },
  { id: 'ag6', name: 'Joseph Kiprono', territory: 'Ruaka', phone: '+254 768 214 790', email: 'joseph@mwangaza.co.ke', joined: '2024-11-04', status: 'leave', split: 0.35 },
]

export type PayoutStatus = 'paid' | 'scheduled' | 'held'

interface PropertySeed {
  name: string
  units: number
  /** Typical rent for a unit here; individual units vary around it. */
  rent: number
}

interface LandlordSeed {
  id: string
  name: string
  agentId: string
  /** Management fee, as a share of rent collected. */
  feeRate: number
  payout: PayoutStatus
  /** Why a payout is held, shown beside it. */
  holdReason?: string
  properties: PropertySeed[]
}

const LANDLORD_SEEDS: LandlordSeed[] = [
  { id: 'll1', name: 'Margaret Wambui', agentId: 'ag1', feeRate: 0.08, payout: 'paid', properties: [
    { name: 'Jacaranda Heights', units: 12, rent: 65_000 },
    { name: 'Argwings Court', units: 8, rent: 58_000 },
  ] },
  { id: 'll2', name: 'Kariuki Holdings', agentId: 'ag1', feeRate: 0.07, payout: 'scheduled', properties: [
    { name: 'Kilimani Terraces', units: 16, rent: 72_000 },
  ] },
  { id: 'll3', name: 'Dr. Abdullahi Hassan', agentId: 'ag1', feeRate: 0.09, payout: 'paid', properties: [
    { name: 'Lenana Place', units: 6, rent: 88_000 },
  ] },
  { id: 'll4', name: 'Esther Akinyi', agentId: 'ag2', feeRate: 0.08, payout: 'scheduled', properties: [
    { name: 'Rhapta Suites', units: 10, rent: 95_000 },
    { name: 'Mvuli Gardens', units: 6, rent: 82_000 },
  ] },
  { id: 'll5', name: 'Sunrise Estates Ltd', agentId: 'ag2', feeRate: 0.065, payout: 'held', holdReason: 'Bank details being re-verified', properties: [
    { name: 'Sunrise Westlands', units: 18, rent: 78_000 },
  ] },
  { id: 'll6', name: 'Peter Gitau', agentId: 'ag3', feeRate: 0.1, payout: 'paid', properties: [
    { name: 'James Gichuru Villas', units: 4, rent: 180_000 },
  ] },
  { id: 'll7', name: 'Naomi Chebet', agentId: 'ag3', feeRate: 0.09, payout: 'scheduled', properties: [
    { name: 'Muthangari Court', units: 8, rent: 110_000 },
    { name: 'Lavington Green', units: 6, rent: 125_000 },
  ] },
  { id: 'll8', name: 'Omondi Family Trust', agentId: 'ag4', feeRate: 0.1, payout: 'paid', properties: [
    { name: 'Mchumbi Flats', units: 14, rent: 32_000 },
    { name: 'Golden Gate Court', units: 10, rent: 38_000 },
  ] },
  { id: 'll9', name: 'Lucy Wairimu', agentId: 'ag4', feeRate: 0.1, payout: 'held', holdReason: 'Disputed repair deduction', properties: [
    { name: 'Highway Heights', units: 12, rent: 28_000 },
  ] },
  { id: 'll10', name: 'Rashid Mohamed', agentId: 'ag5', feeRate: 0.08, payout: 'scheduled', properties: [
    { name: 'Fourth Parklands Residence', units: 12, rent: 70_000 },
  ] },
  { id: 'll11', name: 'Priya Shah', agentId: 'ag5', feeRate: 0.075, payout: 'paid', properties: [
    { name: 'Limuru Road Apartments', units: 10, rent: 62_000 },
  ] },
  { id: 'll12', name: 'Daniel Kiptoo', agentId: 'ag6', feeRate: 0.1, payout: 'scheduled', properties: [
    { name: 'Ruaka Springs', units: 16, rent: 24_000 },
  ] },
  { id: 'll13', name: 'Grace Nyambura', agentId: 'ag6', feeRate: 0.1, payout: 'scheduled', properties: [
    { name: 'Gacharage Court', units: 10, rent: 22_000 },
  ] },
]

// ---------------------------------------------------------------------------
// Generated rent roll
// ---------------------------------------------------------------------------

/** mulberry32 — small, fast, and the same sequence on every machine. */
function seeded(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FIRST = ['Achieng', 'Amina', 'Brian', 'Caroline', 'Collins', 'Dennis', 'Diana', 'Edwin', 'Eunice', 'Felix', 'Gladys', 'Hassan', 'Irene', 'Ivy', 'James', 'Janet', 'John', 'Joy', 'Kelvin', 'Lilian', 'Mark', 'Mary', 'Moses', 'Nancy', 'Nelson', 'Purity', 'Ruth', 'Samuel', 'Sharon', 'Stephen', 'Tabitha', 'Victor', 'Winnie', 'Yusuf', 'Zawadi']
const LAST = ['Atieno', 'Barasa', 'Cheruiyot', 'Gathoni', 'Kamau', 'Karanja', 'Kibet', 'Kilonzo', 'Langat', 'Macharia', 'Maina', 'Mohamed', 'Mutiso', 'Mwangi', 'Nduta', 'Njoroge', 'Odhiambo', 'Okoth', 'Omondi', 'Onyango', 'Otieno', 'Rotich', 'Wafula', 'Wanjala', 'Wekesa']

export type RentStatus = 'paid' | 'due' | 'late'

export interface AgencyTenant {
  id: string
  name: string
  unit: string
  property: string
  landlordId: string
  agentId: string
  rent: number
  status: RentStatus
  /** Days past the due date, on `late` only. */
  daysLate?: number
}

export interface Property {
  name: string
  landlordId: string
  units: number
}

function generate() {
  const rand = seeded(20260924)
  const tenants: AgencyTenant[] = []
  const properties: Property[] = []
  const used = new Set<string>()

  for (const l of LANDLORD_SEEDS) {
    for (const p of l.properties) {
      properties.push({ name: p.name, landlordId: l.id, units: p.units })
      // Lettered blocks for the larger buildings, plain numbers for the rest —
      // how Nairobi buildings tend to be signed.
      const lettered = p.units > 8
      for (let i = 0; i < p.units; i++) {
        // Roughly one unit in twelve is empty.
        if (rand() < 0.08) {
          rand()
          continue
        }
        const unit = lettered
          ? `${String.fromCharCode(65 + Math.floor(i / 6))}${(i % 6) + 1}`
          : String(i + 1)

        let name = ''
        do {
          name = `${FIRST[Math.floor(rand() * FIRST.length)]} ${LAST[Math.floor(rand() * LAST.length)]}`
        } while (used.has(name))
        used.add(name)

        // Rent moves in steps of 1,000 around the property's typical figure.
        const rent = Math.round((p.rent * (0.9 + rand() * 0.2)) / 1_000) * 1_000

        // Lower-rent blocks run later, which is the honest pattern.
        const lateOdds = p.rent < 40_000 ? 0.2 : 0.09
        const roll = rand()
        const status: RentStatus = roll < lateOdds ? 'late' : roll < lateOdds + 0.1 ? 'due' : 'paid'

        tenants.push({
          id: `tn${tenants.length + 1}`,
          name,
          unit,
          property: p.name,
          landlordId: l.id,
          agentId: l.agentId,
          rent,
          status,
          daysLate: status === 'late' ? 3 + Math.floor(rand() * 70) : undefined,
        })
      }
    }
  }
  return { tenants, properties }
}

const generated = generate()
export const tenants: AgencyTenant[] = generated.tenants
export const properties: Property[] = generated.properties

// ---------------------------------------------------------------------------
// Rollups — every total is summed, never typed
// ---------------------------------------------------------------------------

export interface Book {
  units: number
  occupied: number
  expected: number
  collected: number
  /** Rent past its due date. */
  arrears: number
  late: number
  due: number
}

function bookOf(rows: AgencyTenant[], units: number): Book {
  let expected = 0
  let collected = 0
  let arrears = 0
  let late = 0
  let due = 0
  for (const t of rows) {
    expected += t.rent
    if (t.status === 'paid') collected += t.rent
    if (t.status === 'late') {
      arrears += t.rent
      late++
    }
    if (t.status === 'due') due++
  }
  return { units, occupied: rows.length, expected, collected, arrears, late, due }
}

export interface Landlord extends Omit<LandlordSeed, 'properties'> {
  properties: Property[]
  book: Book
  /** The management fee earned on what was collected. */
  fee: number
  /** What the landlord receives: collected less the fee. */
  payoutAmount: number
}

export const landlords: Landlord[] = LANDLORD_SEEDS.map(({ properties: _p, ...l }) => {
  const own = properties.filter((p) => p.landlordId === l.id)
  const book = bookOf(
    tenants.filter((t) => t.landlordId === l.id),
    own.reduce((n, p) => n + p.units, 0),
  )
  const fee = Math.round(book.collected * l.feeRate)
  return { ...l, properties: own, book, fee, payoutAmount: book.collected - fee }
})

/** New lets this period: the agency charges half a month's rent to place a tenant. */
export interface Letting {
  tenantId: string
  agentId: string
  fee: number
}

export const lettings: Letting[] = tenants
  // About one tenant in twenty-three moved in this month — deterministic, and
  // spread across the book rather than clustered in one building.
  .filter((_, i) => i % 23 === 7)
  .map((t) => ({ tenantId: t.id, agentId: t.agentId, fee: Math.round(t.rent / 2) }))

export interface AgentRollup extends Agent {
  landlords: Landlord[]
  book: Book
  /** Management fees earned on this agent's book. */
  fees: number
  lettingFees: number
  /** The agent's cut of both. */
  commission: number
  /** What the agency keeps from this agent's book. */
  agencyShare: number
  collectionRate: number
}

export const agentRollups: AgentRollup[] = agents.map((a) => {
  const own = landlords.filter((l) => l.agentId === a.id)
  const book = bookOf(
    tenants.filter((t) => t.agentId === a.id),
    own.reduce((n, l) => n + l.book.units, 0),
  )
  const fees = own.reduce((n, l) => n + l.fee, 0)
  const lettingFees = lettings.filter((x) => x.agentId === a.id).reduce((n, x) => n + x.fee, 0)
  const commission = Math.round((fees + lettingFees) * a.split)
  return {
    ...a,
    landlords: own,
    book,
    fees,
    lettingFees,
    commission,
    agencyShare: fees + lettingFees - commission,
    collectionRate: book.expected > 0 ? book.collected / book.expected : 0,
  }
})

export const agencyBook: Book = bookOf(
  tenants,
  properties.reduce((n, p) => n + p.units, 0),
)

/** The month's money, from rent in to what the agency keeps. */
export const agencyEarnings = (() => {
  const managementFees = landlords.reduce((n, l) => n + l.fee, 0)
  const lettingFees = lettings.reduce((n, x) => n + x.fee, 0)
  const commissions = agentRollups.reduce((n, a) => n + a.commission, 0)
  const toLandlords = landlords.reduce((n, l) => n + l.payoutAmount, 0)
  return {
    collected: agencyBook.collected,
    toLandlords,
    managementFees,
    lettingFees,
    gross: managementFees + lettingFees,
    commissions,
    net: managementFees + lettingFees - commissions,
  }
})()

/**
 * Twelve months of agency revenue. Earlier months are the current month scaled
 * by a slow growth curve, so the series ends exactly on this month's real
 * rollup rather than on a typed figure that could drift from it.
 */
export const earningsTrend = (() => {
  const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']
  const curve = [0.78, 0.8, 0.79, 0.76, 0.82, 0.85, 0.86, 0.9, 0.91, 0.94, 0.97, 1]
  const lettingCurve = [0.6, 0.4, 0.3, 1.4, 0.9, 0.7, 0.8, 0.6, 0.9, 1.1, 0.8, 1]
  return months.map((m, i) => {
    const year = i < 3 ? 2025 : 2026
    const management = Math.round(agencyEarnings.managementFees * curve[i])
    const letting = Math.round(agencyEarnings.lettingFees * lettingCurve[i])
    return { month: `${m} ${year}`, management, letting }
  })
})()

/** Late rent by how long it has been late. */
export const arrearsAging = (() => {
  const buckets = [
    { key: 'week', label: 'Under a week', min: 0, max: 7 },
    { key: 'month', label: '8–30 days', min: 8, max: 30 },
    { key: 'two', label: '31–60 days', min: 31, max: 60 },
    { key: 'long', label: 'Over 60 days', min: 61, max: Infinity },
  ] as const
  return buckets.map((b) => {
    const rows = tenants.filter(
      (t) => t.status === 'late' && (t.daysLate ?? 0) >= b.min && (t.daysLate ?? 0) <= b.max,
    )
    return { key: b.key, label: b.label, count: rows.length, amount: rows.reduce((n, t) => n + t.rent, 0) }
  })
})()

/** Payout day for landlords: the 5th of the following month. */
export const PAYOUT_DATE = '2026-10-05'

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

const agentById = new Map(agents.map((a) => [a.id, a]))
const landlordById = new Map(landlords.map((l) => [l.id, l]))

export function agentName(id: string): string {
  return agentById.get(id)?.name ?? '—'
}

export function landlordName(id: string): string {
  return landlordById.get(id)?.name ?? '—'
}

export function pct(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0
}

/**
 * Rent collected across the agency by month. Earlier months apply a collection
 * rate to this month's expected roll, so the last point is this month's real
 * rollup.
 */
export const collectionTrend = (() => {
  const rates = [0.91, 0.89, 0.84, 0.86, 0.9, 0.92, 0.88, 0.9, 0.93, 0.91, 0.89]
  const past = earningsTrend.slice(0, -1).map((d, i) => ({
    date: d.month,
    value: Math.round((agencyBook.expected * rates[i]) / 1_000) * 1_000,
  }))
  return [...past, { date: earningsTrend[earningsTrend.length - 1].month, value: agencyBook.collected }]
})()
