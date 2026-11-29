/**
 * ⚠️ SAMPLE DATA — NOT REAL, NOT FROM THE API.
 *
 * No dashboard endpoints exist yet. `lib/api/services/merchant.service.ts`
 * exposes register, update, getMyAccount, getById and list — there is nothing
 * behind collection totals, arrears, or portfolio counts.
 *
 * Everything here is invented so the interface can be designed and reviewed. It
 * is isolated in one file, named unmistakably, and the dashboard renders a
 * visible notice while it is in use, because a plausible figure on a rent
 * dashboard is indistinguishable from a real one to the person reading it.
 *
 * When the endpoints land: replace the imports in the page with real queries and
 * delete this file. The notice disappears with it.
 */

export const IS_SAMPLE_DATA = true

/** Rent collection for the current period, in KES minor-unit-free shillings. */
export const sampleCollection = {
  periodLabel: 'September 2026',
  expected: 2_940_000,
  collected: 2_385_000,
  unitsTotal: 42,
  /* Paid + late + due count LET units, so they sum to 39, not to `unitsTotal`.
     The 3 vacant units owe nobody anything. This read 34 and summed to 42,
     which quietly asserted a fully-let portfolio three units larger than the
     one `samplePortfolio` describes. */
  unitsPaid: 31,
  /** Past the due date. */
  unitsLate: 4,
  /** Not yet due this period. */
  unitsDue: 4,
  /** Days remaining in the collection window. */
  daysLeft: 6,
}

export type TxStatus = 'paid' | 'pending' | 'failed'
export type TxMethod = 'M-Pesa' | 'Bank transfer' | 'Card'

export interface Transaction {
  id: string
  tenant: string
  unit: string
  property: string
  amount: number
  method: TxMethod
  status: TxStatus
  /** ISO timestamp. */
  at: string
  /** Present on failures, so the row can say what to do about it. */
  note?: string
  /** The M-Pesa or bank reference. Present only on `paid`: nothing settled
   *  means there is no reference to quote. Must match the same payment's
   *  reference in `samplePayments` — verify:data checks it. */
  reference?: string
}

export const sampleTransactions: Transaction[] = [
  { id: 't1', tenant: 'Grace Wanjiku', unit: 'A2', property: 'Brookside Apartments', amount: 72_000, method: 'M-Pesa', status: 'paid', at: '2026-09-15T09:12:00Z', reference: 'U2RHPDHPDN' },
  { id: 't2', tenant: 'Daniel Kimani', unit: '9', property: 'Kileleshwa Court', amount: 64_000, method: 'M-Pesa', status: 'paid', at: '2026-09-15T07:48:00Z', reference: '0EQKX7LAMF' },
  { id: 't3', tenant: 'Peter Njoroge', unit: 'B4', property: 'Brookside Apartments', amount: 85_000, method: 'Bank transfer', status: 'failed', at: '2026-09-14T16:20:00Z', note: 'Insufficient funds' },
  { id: 't4', tenant: 'Mercy Achieng', unit: '7C', property: 'Riverside Gardens', amount: 55_000, method: 'M-Pesa', status: 'pending', at: '2026-09-14T14:05:00Z' },
  { id: 't5', tenant: 'Samuel Otieno', unit: '14', property: 'Kileleshwa Court', amount: 68_000, method: 'Card', status: 'paid', at: '2026-09-14T11:32:00Z', reference: 'HNBH74TYEE' },
  { id: 't6', tenant: 'Alice Muthoni', unit: 'C1', property: 'Riverside Gardens', amount: 60_000, method: 'M-Pesa', status: 'paid', at: '2026-09-13T18:55:00Z', reference: 'VXGFVXKU3F' },
]

export const samplePortfolio = {
  landlords: 3,
  properties: 12,
  units: 42,
  occupied: 39,
}

/** Monthly rent collected, in KES. Twelve points so a 7/14/30 window has data. */
export const sampleCollectionTrend = [
  { value: 1_980_000, date: 'Oct 2025' },
  { value: 2_050_000, date: 'Nov 2025' },
  { value: 2_120_000, date: 'Dec 2025' },
  { value: 1_940_000, date: 'Jan 2026' },
  { value: 2_210_000, date: 'Feb 2026' },
  { value: 2_305_000, date: 'Mar 2026' },
  { value: 2_180_000, date: 'Apr 2026' },
  { value: 2_420_000, date: 'May 2026' },
  { value: 2_390_000, date: 'Jun 2026' },
  { value: 2_510_000, date: 'Jul 2026' },
  { value: 2_460_000, date: 'Aug 2026' },
  { value: 2_385_000, date: 'Sep 2026' },
]

/** Units occupied, same periods. */
export const sampleOccupancyTrend = [
  { value: 34, date: 'Oct 2025' },
  { value: 35, date: 'Nov 2025' },
  { value: 35, date: 'Dec 2025' },
  { value: 33, date: 'Jan 2026' },
  { value: 36, date: 'Feb 2026' },
  { value: 37, date: 'Mar 2026' },
  { value: 36, date: 'Apr 2026' },
  { value: 38, date: 'May 2026' },
  { value: 38, date: 'Jun 2026' },
  { value: 39, date: 'Jul 2026' },
  { value: 39, date: 'Aug 2026' },
  { value: 39, date: 'Sep 2026' },
]

/**
 * Collection composition by month, in KES.
 *
 * Each month sums to the rent that was due, split by how it actually arrived.
 * This is the portfolio's health in one shape: a widening `late` band is the
 * leading indicator that a portfolio is drifting, and it shows up here months
 * before it shows up in a total, because the total can stay flat while the money
 * arrives later and later.
 */
export interface CollectionMixPoint {
  month: string
  onTime: number
  late: number
  unpaid: number
}

export const sampleCollectionMix: CollectionMixPoint[] = [
  { month: '2025-10', onTime: 1_760_000, late: 220_000, unpaid: 120_000 },
  { month: '2025-11', onTime: 1_810_000, late: 240_000, unpaid: 110_000 },
  { month: '2025-12', onTime: 1_690_000, late: 430_000, unpaid: 180_000 },
  { month: '2026-01', onTime: 1_640_000, late: 300_000, unpaid: 260_000 },
  { month: '2026-02', onTime: 1_920_000, late: 290_000, unpaid: 130_000 },
  { month: '2026-03', onTime: 2_010_000, late: 295_000, unpaid: 105_000 },
  { month: '2026-04', onTime: 1_880_000, late: 300_000, unpaid: 160_000 },
  { month: '2026-05', onTime: 2_090_000, late: 330_000, unpaid: 120_000 },
  { month: '2026-06', onTime: 2_020_000, late: 370_000, unpaid: 150_000 },
  { month: '2026-07', onTime: 2_100_000, late: 410_000, unpaid: 130_000 },
  { month: '2026-08', onTime: 1_990_000, late: 470_000, unpaid: 180_000 },
  { month: '2026-09', onTime: 1_915_000, late: 470_000, unpaid: 555_000 },
]

/**
 * Daily rent inflow, in KES.
 *
 * Split by whether the money arrived before the due date or after it. Daily
 * rather than monthly because that is the shape of the thing: rent lands in a
 * burst in the first few days of a month and then trickles, and a monthly total
 * flattens that into a single bar that shows none of it.
 *
 * Unpaid is deliberately not a third series here. Never-paid is not a daily
 * event — it is the absence of one, and only resolves at month end.
 */
export interface DailyInflowPoint {
  date: string
  onTime: number
  late: number
}

export const sampleDailyInflow: DailyInflowPoint[] = [
  { date: '2026-06-20', onTime: 4276, late: 17336 },
  { date: '2026-06-21', onTime: 2332, late: 10927 },
  { date: '2026-06-22', onTime: 13318, late: 55148 },
  { date: '2026-06-23', onTime: 9281, late: 38266 },
  { date: '2026-06-24', onTime: 10040, late: 41440 },
  { date: '2026-06-25', onTime: 8731, late: 35966 },
  { date: '2026-06-26', onTime: 5882, late: 24052 },
  { date: '2026-06-27', onTime: 3957, late: 16002 },
  { date: '2026-06-28', onTime: 4114, late: 19446 },
  { date: '2026-06-29', onTime: 10887, late: 44982 },
  { date: '2026-06-30', onTime: 7950, late: 32700 },
  { date: '2026-07-01', onTime: 583216, late: 6043 },
  { date: '2026-07-02', onTime: 542136, late: 11920 },
  { date: '2026-07-03', onTime: 374609, late: 8185 },
  { date: '2026-07-04', onTime: 312594, late: 9814 },
  { date: '2026-07-05', onTime: 83774, late: 2777 },
  { date: '2026-07-06', onTime: 46000, late: 60500 },
  { date: '2026-07-07', onTime: 26200, late: 33275 },
  { date: '2026-07-08', onTime: 54240, late: 71830 },
  { date: '2026-07-09', onTime: 27080, late: 34485 },
  { date: '2026-07-10', onTime: 22480, late: 28160 },
  { date: '2026-07-11', onTime: 21240, late: 26455 },
  { date: '2026-07-12', onTime: 7056, late: 9988 },
  { date: '2026-07-13', onTime: 11437, late: 47282 },
  { date: '2026-07-14', onTime: 10260, late: 42360 },
  { date: '2026-07-15', onTime: 7983, late: 32838 },
  { date: '2026-07-16', onTime: 12966, late: 53676 },
  { date: '2026-07-17', onTime: 8137, late: 33482 },
  { date: '2026-07-18', onTime: 10920, late: 45120 },
  { date: '2026-07-19', onTime: 2932, late: 13797 },
  { date: '2026-07-20', onTime: 10986, late: 45396 },
  { date: '2026-07-21', onTime: 6509, late: 26674 },
  { date: '2026-07-22', onTime: 9556, late: 39416 },
  { date: '2026-07-23', onTime: 12383, late: 51238 },
  { date: '2026-07-24', onTime: 8918, late: 36748 },
  { date: '2026-07-25', onTime: 5849, late: 23914 },
  { date: '2026-07-26', onTime: 4006, late: 18931 },
  { date: '2026-07-27', onTime: 9259, late: 38174 },
  { date: '2026-07-28', onTime: 3946, late: 15956 },
  { date: '2026-07-29', onTime: 10381, late: 42866 },
  { date: '2026-07-30', onTime: 10524, late: 43464 },
  { date: '2026-07-31', onTime: 4463, late: 18118 },
  { date: '2026-08-01', onTime: 684512, late: 10426 },
  { date: '2026-08-02', onTime: 179230, late: 4030 },
  { date: '2026-08-03', onTime: 412516, late: 11488 },
  { date: '2026-08-04', onTime: 283698, late: 6241 },
  { date: '2026-08-05', onTime: 245050, late: 7942 },
  { date: '2026-08-06', onTime: 51240, late: 67705 },
  { date: '2026-08-07', onTime: 51440, late: 67980 },
  { date: '2026-08-08', onTime: 38040, late: 49555 },
  { date: '2026-08-09', onTime: 18536, late: 28028 },
  { date: '2026-08-10', onTime: 25800, late: 32725 },
  { date: '2026-08-11', onTime: 34960, late: 45320 },
  { date: '2026-08-12', onTime: 35960, late: 46695 },
  { date: '2026-08-13', onTime: 3946, late: 15956 },
  { date: '2026-08-14', onTime: 4925, late: 20050 },
  { date: '2026-08-15', onTime: 5772, late: 23592 },
  { date: '2026-08-16', onTime: 1900, late: 8866 },
  { date: '2026-08-17', onTime: 8742, late: 36012 },
  { date: '2026-08-18', onTime: 5145, late: 20970 },
  { date: '2026-08-19', onTime: 7752, late: 31872 },
  { date: '2026-08-20', onTime: 4155, late: 16830 },
  { date: '2026-08-21', onTime: 4298, late: 17428 },
  { date: '2026-08-22', onTime: 10997, late: 45442 },
  { date: '2026-08-23', onTime: 3929, late: 18563 },
  { date: '2026-08-24', onTime: 9039, late: 37254 },
  { date: '2026-08-25', onTime: 5838, late: 23868 },
  { date: '2026-08-26', onTime: 13769, late: 57034 },
  { date: '2026-08-27', onTime: 8720, late: 35920 },
  { date: '2026-08-28', onTime: 5211, late: 21246 },
  { date: '2026-08-29', onTime: 9138, late: 37668 },
  { date: '2026-08-30', onTime: 3540, late: 16704 },
  { date: '2026-08-31', onTime: 9996, late: 41256 },
  { date: '2026-09-01', onTime: 557008, late: 4909 },
  { date: '2026-09-02', onTime: 472073, late: 7618 },
  { date: '2026-09-03', onTime: 399605, late: 10363 },
  { date: '2026-09-04', onTime: 266156, late: 4072 },
  { date: '2026-09-05', onTime: 264900, late: 11425 },
  { date: '2026-09-06', onTime: 9632, late: 14036 },
  { date: '2026-09-07', onTime: 51560, late: 68145 },
  { date: '2026-09-08', onTime: 23600, late: 29700 },
  { date: '2026-09-09', onTime: 48600, late: 64075 },
  { date: '2026-09-10', onTime: 50720, late: 66990 },
  { date: '2026-09-11', onTime: 38600, late: 50325 },
  { date: '2026-09-12', onTime: 30160, late: 38720 },
  { date: '2026-09-13', onTime: 1238, late: 5701 },
  { date: '2026-09-14', onTime: 7906, late: 32516 },
  { date: '2026-09-15', onTime: 13901, late: 57586 },
  { date: '2026-09-16', onTime: 10876, late: 44936 },
  { date: '2026-09-17', onTime: 13087, late: 54182 },
]

export type PropertyKind = 'apartment' | 'house'

export interface Property {
  id: string
  name: string
  /** Nairobi neighbourhood. Two properties can share a name; none share an area. */
  area: string
  kind: PropertyKind
  units: number
  occupied: number
  /** Rent due this period from the let units, in KES. */
  monthlyRent: number
  /** Units past the due date. The reason an agent opens this page. */
  unitsLate: number
}

/**
 * The portfolio, property by property.
 *
 * Deliberately reconciled with the figures above rather than invented beside
 * them: these twelve sum to `samplePortfolio` (12 properties, 42 units, 39
 * occupied), their rent sums to `sampleCollection.expected` (2,940,000), and
 * their late units sum to `sampleCollection.unitsLate` (4). A properties page
 * that disagreed with the dashboard it is reached from would read as a bug in
 * review, and the arithmetic is the whole point of the screen.
 *
 * The three properties that appear in `sampleTransactions` are the first three
 * here, so a payment on the dashboard resolves to a property that exists.
 */
export const sampleProperties: Property[] = [
  { id: 'p1',  name: 'Brookside Apartments',  area: 'Westlands',   kind: 'apartment', units: 8, occupied: 8, monthlyRent: 600_000, unitsLate: 2 },
  { id: 'p2',  name: 'Kileleshwa Court',      area: 'Kileleshwa',  kind: 'apartment', units: 6, occupied: 6, monthlyRent: 396_000, unitsLate: 1 },
  { id: 'p3',  name: 'Riverside Gardens',     area: 'Riverside',   kind: 'apartment', units: 6, occupied: 5, monthlyRent: 290_000, unitsLate: 1 },
  { id: 'p4',  name: 'Lavington Mews',        area: 'Lavington',   kind: 'apartment', units: 4, occupied: 4, monthlyRent: 380_000, unitsLate: 0 },
  { id: 'p5',  name: 'Kilimani Heights',      area: 'Kilimani',    kind: 'apartment', units: 4, occupied: 3, monthlyRent: 216_000, unitsLate: 0 },
  { id: 'p6',  name: 'Ngong Road Villas',     area: 'Ngong Road',  kind: 'house',     units: 3, occupied: 3, monthlyRent: 255_000, unitsLate: 0 },
  { id: 'p7',  name: 'Parklands Terrace',     area: 'Parklands',   kind: 'apartment', units: 3, occupied: 3, monthlyRent: 162_000, unitsLate: 0 },
  { id: 'p8',  name: 'Karen Cottages',        area: 'Karen',       kind: 'house',     units: 2, occupied: 2, monthlyRent: 240_000, unitsLate: 0 },
  { id: 'p9',  name: 'South B Maisonettes',   area: 'South B',     kind: 'house',     units: 2, occupied: 1, monthlyRent: 45_000,  unitsLate: 0 },
  { id: 'p10', name: 'Langata Rise',          area: "Lang'ata",    kind: 'apartment', units: 2, occupied: 2, monthlyRent: 96_000,  unitsLate: 0 },
  { id: 'p11', name: 'Runda Homestead',       area: 'Runda',       kind: 'house',     units: 1, occupied: 1, monthlyRent: 180_000, unitsLate: 0 },
  { id: 'p12', name: 'Muthaiga Close',        area: 'Muthaiga',    kind: 'house',     units: 1, occupied: 1, monthlyRent: 80_000,  unitsLate: 0 },
]

export type TenantStatus = 'paid' | 'due' | 'late'

export interface Tenant {
  id: string
  name: string
  email: string
  phone: string
  /** Matches a `sampleProperties` name. */
  property: string
  unit: string
  /** Rent for this unit this period, in KES. */
  rent: number
  status: TenantStatus
  /** ISO date. */
  moveIn: string
  /** ISO date. Leases here run a year. */
  leaseEnd: string
}

/**
 * One tenant per let unit.
 *
 * Reconciled with everything above, and the arithmetic is checked rather than
 * eyeballed — `scripts/verify-sample-data.mjs`, run by `pnpm verify:data`:
 *
 * - 39 tenants, one per occupied unit in `sampleProperties`.
 * - Per property, the tenants' rent sums to that property's `monthlyRent` and
 *   their late count matches its `unitsLate`.
 * - 4 late and 4 due, summing to the 555,000 outstanding; the 31 paid sum to
 *   `sampleCollection.collected`.
 * - The six tenants in `sampleTransactions` appear here on the same unit for the
 *   same amount, so a payment on the dashboard resolves to a real person.
 *
 * Emails use `example.com`, which is reserved by RFC 2606 for exactly this and
 * cannot deliver to anybody. Phone numbers are Kenyan-shaped and invented.
 *
 * No tenant rating. The page this replaced scored each person out of five, which
 * was fabricated, and a star rating on a human being attached to their housing
 * is not a thing this product should render even when the number is real.
 */
export const sampleTenants: Tenant[] = [
  { id: 'tn1', name: 'Grace Wanjiku', email: 'grace.wanjiku@example.com', phone: '+254 712 091 387', property: 'Brookside Apartments', unit: 'A2', rent: 72_000, status: 'paid', moveIn: '2026-01-15', leaseEnd: '2027-01-14' },
  { id: 'tn2', name: 'Peter Njoroge', email: 'peter.njoroge@example.com', phone: '+254 712 183 387', property: 'Brookside Apartments', unit: 'B4', rent: 85_000, status: 'late', moveIn: '2025-12-01', leaseEnd: '2026-11-30' },
  { id: 'tn3', name: 'Esther Nyambura', email: 'esther.nyambura@example.com', phone: '+254 712 276 000', property: 'Brookside Apartments', unit: 'A1', rent: 78_000, status: 'late', moveIn: '2026-04-01', leaseEnd: '2027-03-31' },
  { id: 'tn4', name: 'James Mwangi', email: 'james.mwangi@example.com', phone: '+254 712 369 226', property: 'Brookside Apartments', unit: 'A3', rent: 75_000, status: 'due', moveIn: '2025-11-01', leaseEnd: '2026-10-31' },
  { id: 'tn5', name: 'Caroline Chebet', email: 'caroline.chebet@example.com', phone: '+254 712 463 065', property: 'Brookside Apartments', unit: 'A4', rent: 72_000, status: 'paid', moveIn: '2026-06-01', leaseEnd: '2027-05-31' },
  { id: 'tn6', name: 'Brian Ochieng', email: 'brian.ochieng@example.com', phone: '+254 712 557 517', property: 'Brookside Apartments', unit: 'B1', rent: 70_000, status: 'paid', moveIn: '2026-03-01', leaseEnd: '2027-02-28' },
  { id: 'tn7', name: 'Faith Wairimu', email: 'faith.wairimu@example.com', phone: '+254 712 652 582', property: 'Brookside Apartments', unit: 'B2', rent: 76_000, status: 'paid', moveIn: '2026-08-01', leaseEnd: '2027-07-31' },
  { id: 'tn8', name: 'Dennis Kariuki', email: 'dennis.kariuki@example.com', phone: '+254 712 748 260', property: 'Brookside Apartments', unit: 'B3', rent: 72_000, status: 'paid', moveIn: '2026-01-01', leaseEnd: '2026-12-31' },
  { id: 'tn9', name: 'Daniel Kimani', email: 'daniel.kimani@example.com', phone: '+254 712 844 551', property: 'Kileleshwa Court', unit: '9', rent: 64_000, status: 'paid', moveIn: '2026-05-01', leaseEnd: '2027-04-30' },
  { id: 'tn10', name: 'Samuel Otieno', email: 'samuel.otieno@example.com', phone: '+254 712 941 455', property: 'Kileleshwa Court', unit: '14', rent: 68_000, status: 'paid', moveIn: '2026-07-01', leaseEnd: '2027-06-30' },
  { id: 'tn11', name: 'Lucy Njeri', email: 'lucy.njeri@example.com', phone: '+254 713 038 972', property: 'Kileleshwa Court', unit: '3', rent: 66_000, status: 'late', moveIn: '2025-11-01', leaseEnd: '2026-10-31' },
  { id: 'tn12', name: 'Anthony Mutua', email: 'anthony.mutua@example.com', phone: '+254 713 137 102', property: 'Kileleshwa Court', unit: '5', rent: 66_000, status: 'due', moveIn: '2026-09-01', leaseEnd: '2027-08-31' },
  { id: 'tn13', name: 'Winnie Adhiambo', email: 'winnie.adhiambo@example.com', phone: '+254 713 235 845', property: 'Kileleshwa Court', unit: '11', rent: 66_000, status: 'paid', moveIn: '2026-02-01', leaseEnd: '2027-01-31' },
  { id: 'tn14', name: 'Collins Kiprop', email: 'collins.kiprop@example.com', phone: '+254 713 335 201', property: 'Kileleshwa Court', unit: '12', rent: 66_000, status: 'paid', moveIn: '2026-04-01', leaseEnd: '2027-03-31' },
  { id: 'tn15', name: 'Mercy Achieng', email: 'mercy.achieng@example.com', phone: '+254 713 435 170', property: 'Riverside Gardens', unit: '7C', rent: 55_000, status: 'due', moveIn: '2026-03-01', leaseEnd: '2027-02-28' },
  { id: 'tn16', name: 'Alice Muthoni', email: 'alice.muthoni@example.com', phone: '+254 713 535 752', property: 'Riverside Gardens', unit: 'C1', rent: 60_000, status: 'paid', moveIn: '2025-12-01', leaseEnd: '2026-11-30' },
  { id: 'tn17', name: 'Victor Omondi', email: 'victor.omondi@example.com', phone: '+254 713 636 947', property: 'Riverside Gardens', unit: 'A3', rent: 58_000, status: 'late', moveIn: '2026-06-01', leaseEnd: '2027-05-31' },
  { id: 'tn18', name: 'Rose Kamau', email: 'rose.kamau@example.com', phone: '+254 713 738 755', property: 'Riverside Gardens', unit: 'B2', rent: 59_000, status: 'paid', moveIn: '2026-10-01', leaseEnd: '2027-09-30' },
  { id: 'tn19', name: 'Kelvin Barasa', email: 'kelvin.barasa@example.com', phone: '+254 713 841 176', property: 'Riverside Gardens', unit: 'C4', rent: 58_000, status: 'paid', moveIn: '2026-05-01', leaseEnd: '2027-04-30' },
  { id: 'tn20', name: 'Nancy Wangari', email: 'nancy.wangari@example.com', phone: '+254 713 944 210', property: 'Lavington Mews', unit: '1', rent: 95_000, status: 'paid', moveIn: '2026-07-01', leaseEnd: '2027-06-30' },
  { id: 'tn21', name: 'George Kiplagat', email: 'george.kiplagat@example.com', phone: '+254 714 047 857', property: 'Lavington Mews', unit: '2', rent: 95_000, status: 'paid', moveIn: '2026-01-01', leaseEnd: '2026-12-31' },
  { id: 'tn22', name: 'Beatrice Akinyi', email: 'beatrice.akinyi@example.com', phone: '+254 714 152 117', property: 'Lavington Mews', unit: '3', rent: 95_000, status: 'paid', moveIn: '2026-11-01', leaseEnd: '2027-10-31' },
  { id: 'tn23', name: 'Patrick Maina', email: 'patrick.maina@example.com', phone: '+254 714 256 990', property: 'Lavington Mews', unit: '4', rent: 95_000, status: 'paid', moveIn: '2026-04-01', leaseEnd: '2027-03-31' },
  { id: 'tn24', name: 'Sylvia Cherono', email: 'sylvia.cherono@example.com', phone: '+254 714 362 476', property: 'Kilimani Heights', unit: '2A', rent: 72_000, status: 'due', moveIn: '2025-11-01', leaseEnd: '2026-10-31' },
  { id: 'tn25', name: 'Martin Gitonga', email: 'martin.gitonga@example.com', phone: '+254 714 468 575', property: 'Kilimani Heights', unit: '2B', rent: 72_000, status: 'paid', moveIn: '2026-08-01', leaseEnd: '2027-07-31' },
  { id: 'tn26', name: 'Joyce Wambui', email: 'joyce.wambui@example.com', phone: '+254 714 575 287', property: 'Kilimani Heights', unit: '3A', rent: 72_000, status: 'paid', moveIn: '2026-03-01', leaseEnd: '2027-02-28' },
  { id: 'tn27', name: 'Eric Mbugua', email: 'eric.mbugua@example.com', phone: '+254 714 682 612', property: 'Ngong Road Villas', unit: 'Villa 1', rent: 85_000, status: 'paid', moveIn: '2026-06-01', leaseEnd: '2027-05-31' },
  { id: 'tn28', name: 'Priscilla Nekesa', email: 'priscilla.nekesa@example.com', phone: '+254 714 790 550', property: 'Ngong Road Villas', unit: 'Villa 2', rent: 85_000, status: 'paid', moveIn: '2026-02-01', leaseEnd: '2027-01-31' },
  { id: 'tn29', name: 'Hassan Abdi', email: 'hassan.abdi@example.com', phone: '+254 714 899 101', property: 'Ngong Road Villas', unit: 'Villa 3', rent: 85_000, status: 'paid', moveIn: '2026-09-01', leaseEnd: '2027-08-31' },
  { id: 'tn30', name: 'Zainab Yusuf', email: 'zainab.yusuf@example.com', phone: '+254 715 008 265', property: 'Parklands Terrace', unit: '1B', rent: 54_000, status: 'paid', moveIn: '2026-05-01', leaseEnd: '2027-04-30' },
  { id: 'tn31', name: 'Stephen Ndung\'u', email: 'stephen.ndungu@example.com', phone: '+254 715 118 042', property: 'Parklands Terrace', unit: '2C', rent: 54_000, status: 'paid', moveIn: '2025-12-01', leaseEnd: '2026-11-30' },
  { id: 'tn32', name: 'Millicent Auma', email: 'millicent.auma@example.com', phone: '+254 715 228 432', property: 'Parklands Terrace', unit: '3D', rent: 54_000, status: 'paid', moveIn: '2026-07-01', leaseEnd: '2027-06-30' },
  { id: 'tn33', name: 'Angela Mutiso', email: 'angela.mutiso@example.com', phone: '+254 715 339 435', property: 'Karen Cottages', unit: 'Cottage A', rent: 120_000, status: 'paid', moveIn: '2026-04-01', leaseEnd: '2027-03-31' },
  { id: 'tn34', name: 'Ian Rotich', email: 'ian.rotich@example.com', phone: '+254 715 451 051', property: 'Karen Cottages', unit: 'Cottage B', rent: 120_000, status: 'paid', moveIn: '2026-10-01', leaseEnd: '2027-09-30' },
  { id: 'tn35', name: 'Dorcas Kilonzo', email: 'dorcas.kilonzo@example.com', phone: '+254 715 563 280', property: 'South B Maisonettes', unit: '2', rent: 45_000, status: 'paid', moveIn: '2026-03-01', leaseEnd: '2027-02-28' },
  { id: 'tn36', name: 'Tabitha Moraa', email: 'tabitha.moraa@example.com', phone: '+254 715 676 122', property: 'Langata Rise', unit: '1A', rent: 48_000, status: 'paid', moveIn: '2026-06-01', leaseEnd: '2027-05-31' },
  { id: 'tn37', name: 'Felix Onyango', email: 'felix.onyango@example.com', phone: '+254 715 789 577', property: 'Langata Rise', unit: '1B', rent: 48_000, status: 'paid', moveIn: '2026-01-01', leaseEnd: '2026-12-31' },
  { id: 'tn38', name: 'Nicholas Waweru', email: 'nicholas.waweru@example.com', phone: '+254 715 903 645', property: 'Runda Homestead', unit: 'Main house', rent: 180_000, status: 'paid', moveIn: '2026-08-01', leaseEnd: '2027-07-31' },
  { id: 'tn39', name: 'Hellen Chepkoech', email: 'hellen.chepkoech@example.com', phone: '+254 716 018 326', property: 'Muthaiga Close', unit: 'Main house', rent: 80_000, status: 'paid', moveIn: '2026-05-01', leaseEnd: '2027-04-30' },
]

/**
 * Collection state for the current period.
 *
 * `paid` and `pending` settle or will; `failed` is an attempt that did not go
 * through; `late` is past the due date with no attempt at all. Failed and late
 * are both arrears — the difference is whether the tenant tried, which is the
 * difference between a retry and a phone call.
 */
export type PaymentStatus = 'paid' | 'pending' | 'failed' | 'late'

export interface Payment {
  id: string
  tenant: string
  unit: string
  property: string
  /** Rent due for the unit this period, in KES. */
  amount: number
  status: PaymentStatus
  /** Absent on `late`: there was no attempt to carry a method. */
  method?: TxMethod
  /** ISO timestamp of the attempt. Absent on `late`. */
  at?: string
  /** M-Pesa style confirmation code. Only on settled payments. */
  reference?: string
  /** Why it failed, so the row can say what to do about it. */
  note?: string
}

/**
 * One row per let unit, newest attempt first.
 *
 * Not a log of successful transactions — the rent an agent most needs to see is
 * the rent that has NOT arrived, and a ledger of payments that happened cannot
 * show an absence. So the unpaid units are rows here too, carrying no method and
 * no timestamp, which is what makes `?filter=late` a real destination for the
 * "Send reminders" buttons on the dashboard and tenants banners.
 *
 * Reconciled with `sampleTenants` and checked by `pnpm verify:data`: one row per
 * tenant at that tenant's rent, the paid rows summing to
 * `sampleCollection.collected`, and the status counts matching
 * `sampleCollection`. The six rows that also appear in `sampleTransactions`
 * carry the same method and timestamp, so the dashboard's recent-payments card
 * and this ledger describe the same moments rather than two versions of them.
 */
export const samplePayments: Payment[] = [
  { id: 'pay1', tenant: 'Sylvia Cherono', unit: '2A', property: 'Kilimani Heights', amount: 72_000, status: 'pending', method: 'M-Pesa', at: '2026-09-16T14:04:00Z' },
  { id: 'pay2', tenant: 'James Mwangi', unit: 'A3', property: 'Brookside Apartments', amount: 75_000, status: 'pending', method: 'M-Pesa', at: '2026-09-15T16:04:00Z' },
  { id: 'pay3', tenant: 'Grace Wanjiku', unit: 'A2', property: 'Brookside Apartments', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-09-15T09:12:00Z', reference: 'U2RHPDHPDN' },
  { id: 'pay4', tenant: 'Daniel Kimani', unit: '9', property: 'Kileleshwa Court', amount: 64_000, status: 'paid', method: 'M-Pesa', at: '2026-09-15T07:48:00Z', reference: '0EQKX7LAMF' },
  { id: 'pay5', tenant: 'Anthony Mutua', unit: '5', property: 'Kileleshwa Court', amount: 66_000, status: 'pending', method: 'M-Pesa', at: '2026-09-14T17:55:00Z' },
  { id: 'pay6', tenant: 'Patrick Maina', unit: '4', property: 'Lavington Mews', amount: 95_000, status: 'paid', method: 'M-Pesa', at: '2026-09-14T17:50:00Z', reference: '6LWZLW39BU' },
  { id: 'pay7', tenant: 'Peter Njoroge', unit: 'B4', property: 'Brookside Apartments', amount: 85_000, status: 'failed', method: 'Bank transfer', at: '2026-09-14T16:20:00Z', note: 'Insufficient funds' },
  { id: 'pay8', tenant: 'Mercy Achieng', unit: '7C', property: 'Riverside Gardens', amount: 55_000, status: 'pending', method: 'M-Pesa', at: '2026-09-14T14:05:00Z' },
  { id: 'pay9', tenant: 'Samuel Otieno', unit: '14', property: 'Kileleshwa Court', amount: 68_000, status: 'paid', method: 'Card', at: '2026-09-14T11:32:00Z', reference: 'HNBH74TYEE' },
  { id: 'pay10', tenant: 'Beatrice Akinyi', unit: '3', property: 'Lavington Mews', amount: 95_000, status: 'paid', method: 'Bank transfer', at: '2026-09-14T08:36:00Z', reference: 'MR8A120MVA' },
  { id: 'pay11', tenant: 'Alice Muthoni', unit: 'C1', property: 'Riverside Gardens', amount: 60_000, status: 'paid', method: 'M-Pesa', at: '2026-09-13T18:55:00Z', reference: 'VXGFVXKU3F' },
  { id: 'pay12', tenant: 'Lucy Njeri', unit: '3', property: 'Kileleshwa Court', amount: 66_000, status: 'failed', method: 'M-Pesa', at: '2026-09-12T08:41:00Z', note: 'Request cancelled by user' },
  { id: 'pay13', tenant: 'Dennis Kariuki', unit: 'B3', property: 'Brookside Apartments', amount: 72_000, status: 'paid', method: 'Card', at: '2026-09-11T07:45:00Z', reference: 'QBM84Z1UW7' },
  { id: 'pay14', tenant: 'Nicholas Waweru', unit: 'Main house', property: 'Runda Homestead', amount: 180_000, status: 'paid', method: 'M-Pesa', at: '2026-09-09T07:00:00Z', reference: 'AK0J4AC09E' },
  { id: 'pay15', tenant: 'Brian Ochieng', unit: 'B1', property: 'Brookside Apartments', amount: 70_000, status: 'paid', method: 'Card', at: '2026-09-08T14:49:00Z', reference: 'PJPJFML548' },
  { id: 'pay16', tenant: 'Zainab Yusuf', unit: '1B', property: 'Parklands Terrace', amount: 54_000, status: 'paid', method: 'Card', at: '2026-09-07T16:58:00Z', reference: 'PECQHR9UBG' },
  { id: 'pay17', tenant: 'Collins Kiprop', unit: '12', property: 'Kileleshwa Court', amount: 66_000, status: 'paid', method: 'M-Pesa', at: '2026-09-07T08:58:00Z', reference: 'VDKVK5QMV2' },
  { id: 'pay18', tenant: 'Nancy Wangari', unit: '1', property: 'Lavington Mews', amount: 95_000, status: 'paid', method: 'M-Pesa', at: '2026-09-07T08:06:00Z', reference: '0ABGRPYRH3' },
  { id: 'pay19', tenant: 'Ian Rotich', unit: 'Cottage B', property: 'Karen Cottages', amount: 120_000, status: 'paid', method: 'Bank transfer', at: '2026-09-06T09:59:00Z', reference: '3RNNFZ8099' },
  { id: 'pay20', tenant: 'Millicent Auma', unit: '3D', property: 'Parklands Terrace', amount: 54_000, status: 'paid', method: 'M-Pesa', at: '2026-09-06T09:46:00Z', reference: 'A2XP1UWH7B' },
  { id: 'pay21', tenant: 'Caroline Chebet', unit: 'A4', property: 'Brookside Apartments', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-09-05T16:48:00Z', reference: 'PJ926ESXE3' },
  { id: 'pay22', tenant: 'Stephen Ndung\'u', unit: '2C', property: 'Parklands Terrace', amount: 54_000, status: 'paid', method: 'Bank transfer', at: '2026-09-05T15:21:00Z', reference: 'XYEPZ2FBE6' },
  { id: 'pay23', tenant: 'George Kiplagat', unit: '2', property: 'Lavington Mews', amount: 95_000, status: 'paid', method: 'M-Pesa', at: '2026-09-05T10:07:00Z', reference: 'SPV5L081MN' },
  { id: 'pay24', tenant: 'Joyce Wambui', unit: '3A', property: 'Kilimani Heights', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-09-05T09:04:00Z', reference: 'RU53R5D1C1' },
  { id: 'pay25', tenant: 'Angela Mutiso', unit: 'Cottage A', property: 'Karen Cottages', amount: 120_000, status: 'paid', method: 'Card', at: '2026-09-04T18:06:00Z', reference: 'B55MP43TEU' },
  { id: 'pay26', tenant: 'Rose Kamau', unit: 'B2', property: 'Riverside Gardens', amount: 59_000, status: 'paid', method: 'M-Pesa', at: '2026-09-04T17:49:00Z', reference: '06RJ4YJ7RT' },
  { id: 'pay27', tenant: 'Hassan Abdi', unit: 'Villa 3', property: 'Ngong Road Villas', amount: 85_000, status: 'paid', method: 'Bank transfer', at: '2026-09-04T16:10:00Z', reference: 'DRRPNCP9UZ' },
  { id: 'pay28', tenant: 'Hellen Chepkoech', unit: 'Main house', property: 'Muthaiga Close', amount: 80_000, status: 'paid', method: 'Bank transfer', at: '2026-09-04T15:02:00Z', reference: '8JLHH4F3SL' },
  { id: 'pay29', tenant: 'Dorcas Kilonzo', unit: '2', property: 'South B Maisonettes', amount: 45_000, status: 'paid', method: 'M-Pesa', at: '2026-09-04T08:28:00Z', reference: 'SR79ZNWAEN' },
  { id: 'pay30', tenant: 'Felix Onyango', unit: '1B', property: 'Langata Rise', amount: 48_000, status: 'paid', method: 'Bank transfer', at: '2026-09-03T18:50:00Z', reference: 'UZB9HEWWAV' },
  { id: 'pay31', tenant: 'Faith Wairimu', unit: 'B2', property: 'Brookside Apartments', amount: 76_000, status: 'paid', method: 'M-Pesa', at: '2026-09-03T18:34:00Z', reference: '4G2PU28MMM' },
  { id: 'pay32', tenant: 'Winnie Adhiambo', unit: '11', property: 'Kileleshwa Court', amount: 66_000, status: 'paid', method: 'M-Pesa', at: '2026-09-03T17:41:00Z', reference: 'JKLF4MJUCL' },
  { id: 'pay33', tenant: 'Kelvin Barasa', unit: 'C4', property: 'Riverside Gardens', amount: 58_000, status: 'paid', method: 'Bank transfer', at: '2026-09-03T10:49:00Z', reference: '1XSVYQKS6Y' },
  { id: 'pay34', tenant: 'Priscilla Nekesa', unit: 'Villa 2', property: 'Ngong Road Villas', amount: 85_000, status: 'paid', method: 'Card', at: '2026-09-03T09:41:00Z', reference: 'WUXH6TXN31' },
  { id: 'pay35', tenant: 'Tabitha Moraa', unit: '1A', property: 'Langata Rise', amount: 48_000, status: 'paid', method: 'Bank transfer', at: '2026-09-02T18:03:00Z', reference: '99SW6JXU5A' },
  { id: 'pay36', tenant: 'Martin Gitonga', unit: '2B', property: 'Kilimani Heights', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-09-02T10:38:00Z', reference: '6P9CW2J9SG' },
  { id: 'pay37', tenant: 'Eric Mbugua', unit: 'Villa 1', property: 'Ngong Road Villas', amount: 85_000, status: 'paid', method: 'M-Pesa', at: '2026-09-01T11:59:00Z', reference: '9KUNMSCY9Y' },
  { id: 'pay38', tenant: 'Esther Nyambura', unit: 'A1', property: 'Brookside Apartments', amount: 78_000, status: 'late' },
  { id: 'pay39', tenant: 'Victor Omondi', unit: 'A3', property: 'Riverside Gardens', amount: 58_000, status: 'late' },
]

export type MaintenanceCategory =
  | 'plumbing'
  | 'electrical'
  | 'heating'
  | 'structural'
  | 'security'
  | 'other'

/** `open` has nobody on it yet; `scheduled` has a technician and a date. */
export type MaintenanceStatus = 'open' | 'scheduled' | 'in_progress' | 'resolved'

export type MaintenancePriority = 'urgent' | 'normal' | 'low'

export interface MaintenanceRequest {
  id: string
  title: string
  category: MaintenanceCategory
  priority: MaintenancePriority
  status: MaintenanceStatus
  /** Matches a `sampleTenants` name, on that tenant's own unit. */
  tenant: string
  unit: string
  property: string
  /** ISO timestamp the tenant reported it. */
  raisedAt: string
  /** ISO timestamp. Present only on `resolved`. */
  resolvedAt?: string
  /** ISO date of the technician's visit. Present once a job is `scheduled` or
   *  `in_progress` — which is what distinguishes those from `open`. */
  scheduledFor?: string
  /** 24-hour `HH:mm` slot for that visit. A booking with no time is not a
   *  booking anyone can keep. */
  scheduledTime?: string
  /** The technician or specialist firm. Absent while a job is still unassigned. */
  assignee?: string
  /** ISO timestamp the agent acknowledged the request. An `open` job with this
   *  set has been seen but nobody is booked yet. */
  acknowledgedAt?: string
  /** What the agent needs to know before picking up the phone. */
  note?: string
}

/**
 * Maintenance reported by tenants, newest first.
 *
 * Every request belongs to a real tenant on that tenant's own unit, checked by
 * `pnpm verify:data`, so a job on this page resolves to a person on the tenants
 * page and a property on the properties page.
 *
 * The invariants that make the states mean something are checked too: only
 * `resolved` carries a `resolvedAt`, nothing is resolved before it was raised,
 * and `scheduled` and `in_progress` always have somebody assigned — an
 * in-progress job with no contractor is a status nobody can act on.
 */
export const sampleMaintenance: MaintenanceRequest[] = [
  // Two more for the signed-in tenant, so her own maintenance screen has a
  // live job and a history rather than a single resolved row. They show on the
  // agent's board too, which is the point: one dataset, two readings of it.
  { id: 'mr21', title: 'Bedroom socket has stopped working', category: 'electrical', priority: 'normal', status: 'scheduled', tenant: 'Grace Wanjiku', unit: 'A2', property: 'Brookside Apartments', raisedAt: '2026-09-18T19:40:00Z', acknowledgedAt: '2026-09-19T08:05:00Z', scheduledFor: '2026-09-24', scheduledTime: '10:00', assignee: 'Bright Spark Electrical', note: 'Two sockets on the same wall; the lights on that circuit are fine' },
  { id: 'mr22', title: 'Front door lock stiff to turn', category: 'security', priority: 'low', status: 'resolved', tenant: 'Grace Wanjiku', unit: 'A2', property: 'Brookside Apartments', raisedAt: '2026-03-05T07:15:00Z', resolvedAt: '2026-03-09T13:30:00Z', assignee: 'Fix-It Nairobi' },
  { id: 'mr1', title: 'Kitchen tap dripping continuously', category: 'plumbing', priority: 'normal', status: 'resolved', tenant: 'Grace Wanjiku', unit: 'A2', property: 'Brookside Apartments', raisedAt: '2026-08-14T08:20:00Z', resolvedAt: '2026-08-16T11:05:00Z', assignee: 'Otieno Plumbing' },
  { id: 'mr2', title: 'No hot water in the shower', category: 'heating', priority: 'urgent', status: 'in_progress', tenant: 'Peter Njoroge', unit: 'B4', property: 'Brookside Apartments', raisedAt: '2026-09-17T06:45:00Z', scheduledFor: '2026-09-22', scheduledTime: '09:00', assignee: 'Kamau Heating', note: 'Replacement element ordered, fitting Tuesday' },
  { id: 'mr3', title: 'Bedroom socket sparking', category: 'electrical', priority: 'urgent', status: 'open', tenant: 'Esther Nyambura', unit: 'A1', property: 'Brookside Apartments', raisedAt: '2026-09-20T19:10:00Z', note: 'Tenant advised to stop using the socket' },
  { id: 'mr4', title: 'Bathroom door will not lock', category: 'security', priority: 'normal', status: 'scheduled', tenant: 'Mercy Achieng', unit: '7C', property: 'Riverside Gardens', raisedAt: '2026-09-15T13:30:00Z', scheduledFor: '2026-09-23', scheduledTime: '11:00', assignee: 'Fix-It Nairobi' },
  { id: 'mr5', title: 'Ceiling stain spreading after the rain', category: 'structural', priority: 'normal', status: 'in_progress', tenant: 'Daniel Kimani', unit: '9', property: 'Kileleshwa Court', raisedAt: '2026-09-12T09:05:00Z', scheduledFor: '2026-09-25', scheduledTime: '08:30', assignee: 'Mwangi Builders', note: 'Roof inspected, waiting on dry weather' },
  { id: 'mr6', title: 'Blocked kitchen sink', category: 'plumbing', priority: 'normal', status: 'resolved', tenant: 'Alice Muthoni', unit: 'C1', property: 'Riverside Gardens', raisedAt: '2026-09-08T17:40:00Z', resolvedAt: '2026-09-09T10:15:00Z', assignee: 'Otieno Plumbing' },
  { id: 'mr7', title: 'Security light at the gate not working', category: 'electrical', priority: 'normal', status: 'resolved', tenant: 'Samuel Otieno', unit: '14', property: 'Kileleshwa Court', raisedAt: '2026-09-05T20:00:00Z', resolvedAt: '2026-09-07T08:30:00Z', assignee: 'Bright Spark Electrical' },
  { id: 'mr8', title: 'Water pressure very low in the mornings', category: 'plumbing', priority: 'low', status: 'open', tenant: 'Lucy Njeri', unit: '3', property: 'Kileleshwa Court', raisedAt: '2026-09-19T07:15:00Z' },
  { id: 'mr9', title: 'Front gate intercom silent', category: 'security', priority: 'normal', status: 'open', tenant: 'Victor Omondi', unit: 'A3', property: 'Riverside Gardens', raisedAt: '2026-09-18T16:25:00Z' },
  { id: 'mr10', title: 'Extractor fan rattling loudly', category: 'other', priority: 'low', status: 'scheduled', tenant: 'Nancy Wangari', unit: '1', property: 'Lavington Mews', raisedAt: '2026-09-16T11:50:00Z', scheduledFor: '2026-09-29', scheduledTime: '14:00', assignee: 'Fix-It Nairobi' },
  { id: 'mr11', title: 'Toilet cistern running', category: 'plumbing', priority: 'normal', status: 'resolved', tenant: 'James Mwangi', unit: 'A3', property: 'Brookside Apartments', raisedAt: '2026-09-02T09:30:00Z', resolvedAt: '2026-09-03T14:20:00Z', assignee: 'Otieno Plumbing' },
  { id: 'mr12', title: 'Window latch broken in the lounge', category: 'structural', priority: 'low', status: 'resolved', tenant: 'Caroline Chebet', unit: 'A4', property: 'Brookside Apartments', raisedAt: '2026-08-28T15:10:00Z', resolvedAt: '2026-09-01T09:45:00Z', assignee: 'Mwangi Builders' },
  { id: 'mr13', title: 'Hallway bulbs keep blowing', category: 'electrical', priority: 'low', status: 'resolved', tenant: 'Brian Ochieng', unit: 'B1', property: 'Brookside Apartments', raisedAt: '2026-08-25T18:05:00Z', resolvedAt: '2026-08-27T12:00:00Z', assignee: 'Bright Spark Electrical' },
  { id: 'mr14', title: 'Fridge not cooling', category: 'other', priority: 'normal', status: 'resolved', tenant: 'Faith Wairimu', unit: 'B2', property: 'Brookside Apartments', raisedAt: '2026-09-10T12:35:00Z', resolvedAt: '2026-09-13T16:40:00Z', assignee: 'Cool Tech Appliances' },
  { id: 'mr15', title: 'Shower drain slow', category: 'plumbing', priority: 'low', status: 'scheduled', tenant: 'Anthony Mutua', unit: '5', property: 'Kileleshwa Court', raisedAt: '2026-09-14T08:55:00Z', scheduledFor: '2026-09-24', scheduledTime: '10:30', assignee: 'Otieno Plumbing' },
  { id: 'mr16', title: 'Balcony railing loose', category: 'structural', priority: 'urgent', status: 'scheduled', tenant: 'Sylvia Cherono', unit: '2A', property: 'Kilimani Heights', raisedAt: '2026-09-19T10:20:00Z', scheduledFor: '2026-09-22', scheduledTime: '08:00', assignee: 'Mwangi Builders', note: 'Balcony not to be used until fixed' },
  { id: 'mr17', title: 'Boiler making knocking noise', category: 'heating', priority: 'normal', status: 'open', tenant: 'Martin Gitonga', unit: '2B', property: 'Kilimani Heights', raisedAt: '2026-09-20T07:30:00Z' },
  { id: 'mr18', title: 'Gutter overflowing at the back', category: 'structural', priority: 'normal', status: 'resolved', tenant: 'Eric Mbugua', unit: 'Villa 1', property: 'Ngong Road Villas', raisedAt: '2026-08-20T14:15:00Z', resolvedAt: '2026-08-24T11:30:00Z', assignee: 'Mwangi Builders' },
  { id: 'mr19', title: 'Bedroom window will not close fully', category: 'structural', priority: 'normal', status: 'resolved', tenant: 'Zainab Yusuf', unit: '1B', property: 'Parklands Terrace', raisedAt: '2026-09-04T10:05:00Z', resolvedAt: '2026-09-06T15:25:00Z', assignee: 'Fix-It Nairobi' },
  { id: 'mr20', title: 'Garden tap leaking at the joint', category: 'plumbing', priority: 'low', status: 'resolved', tenant: 'Angela Mutiso', unit: 'Cottage A', property: 'Karen Cottages', raisedAt: '2026-08-30T16:45:00Z', resolvedAt: '2026-09-02T09:10:00Z', assignee: 'Otieno Plumbing' },
]

export type DiaryKind = 'inspection' | 'meeting' | 'viewing'

export interface DiaryEntry {
  id: string
  kind: DiaryKind
  title: string
  /** `YYYY-MM-DD`. */
  date: string
  /** 24-hour `HH:mm`, or absent for an all-day entry. */
  time?: string
  property: string
  unit?: string
  tenant?: string
  note?: string
}

/**
 * The agent's own diary: inspections, tenant meetings and viewings.
 *
 * These are the only calendar entries NOT derived from another record. Rent,
 * contractor visits, lease ends and move-ins all belong to a payment, a job or a
 * tenancy and are read from those; an inspection belongs to nothing but the
 * diary, so it is stored.
 *
 * Every entry still points at a real property, and at a real tenant where one is
 * involved, which `pnpm verify:data` checks — a viewing on a fully let unit or a
 * meeting with a tenant who does not exist would both be nonsense.
 */
export const sampleDiary: DiaryEntry[] = [
  { id: 'dy1', kind: 'inspection', title: 'Quarterly inspection', date: '2026-09-24', time: '10:00', property: 'Brookside Apartments', note: 'Communal areas and the roof after the ceiling report' },
  { id: 'dy2', kind: 'meeting', title: 'Lease renewal with Lucy Njeri', date: '2026-09-26', time: '15:00', property: 'Kileleshwa Court', unit: '3', tenant: 'Lucy Njeri', note: 'Lease ends 31 October' },
  { id: 'dy3', kind: 'viewing', title: 'Viewing — vacant 2-bed', date: '2026-09-23', time: '12:30', property: 'Riverside Gardens', note: 'Two applicants booked back to back' },
  { id: 'dy4', kind: 'meeting', title: 'Lease renewal with James Mwangi', date: '2026-09-28', time: '09:30', property: 'Brookside Apartments', unit: 'A3', tenant: 'James Mwangi', note: 'Lease ends 31 October' },
  { id: 'dy5', kind: 'inspection', title: 'Check-out inspection', date: '2026-10-02', time: '11:00', property: 'South B Maisonettes', note: 'Vacant unit, ahead of re-letting' },
  { id: 'dy6', kind: 'viewing', title: 'Viewing — Kilimani Heights', date: '2026-09-30', time: '16:00', property: 'Kilimani Heights', note: 'One vacant unit' },
  { id: 'dy7', kind: 'meeting', title: 'Landlord review — Q3 figures', date: '2026-10-06', property: 'Lavington Mews', note: 'All-day: three landlords, portfolio walkthrough' },
]

export type MessageTopic = 'maintenance' | 'payment' | 'lease' | 'general'

export interface ChatMessage {
  id: string
  /** Who sent it. The agent is "us". */
  from: 'tenant' | 'agent'
  text: string
  /** ISO timestamp. */
  at: string
}

export interface Conversation {
  id: string
  /** A real `sampleTenants` name, on that tenant's own unit. */
  tenant: string
  unit: string
  property: string
  topic: MessageTopic
  /** Messages the agent has not opened. */
  unread: number
  /** Oldest first, which is the order a thread is read in. */
  messages: ChatMessage[]
}

/**
 * Tenant conversations.
 *
 * Every thread belongs to a real tenant on their own unit, and the maintenance
 * ones quote jobs that exist in `sampleMaintenance` — Peter Njoroge really is
 * waiting on a hot water element, and Esther Nyambura really did report a
 * sparking socket. A messages screen that referenced repairs the maintenance
 * page had never heard of would be the fastest way to make the whole dashboard
 * feel invented.
 *
 * The page this replaced had six conversations and message threads for two of
 * them, so four of the six opened blank. `pnpm verify:data` now checks that
 * every conversation has messages, which is the specific failure that shipped.
 *
 * Nothing stores an "awaiting reply" flag: it is derived from whether the last
 * message came from the tenant. A stored flag is a second source of truth that
 * goes stale the first time someone replies.
 */
export const sampleConversations: Conversation[] = [
  {
    id: 'cv1',
    tenant: 'Peter Njoroge',
    unit: 'B4',
    property: 'Brookside Apartments',
    topic: 'maintenance',
    unread: 2,
    messages: [
      { id: 'cv1m1', from: 'tenant', text: 'Morning. There has been no hot water in the shower since Tuesday. I reported it but wanted to check someone has seen it.', at: '2026-09-17T06:52:00Z' },
      { id: 'cv1m2', from: 'agent', text: 'Morning Peter — yes, it is logged. Kamau Heating have looked at it and the element needs replacing.', at: '2026-09-17T08:20:00Z' },
      { id: 'cv1m3', from: 'agent', text: 'The part is ordered. They are booked to fit it on Tuesday the 22nd at 09:00. Will you be in?', at: '2026-09-18T09:05:00Z' },
      { id: 'cv1m4', from: 'tenant', text: 'I can be there until 10. After that my neighbour in B3 has a key.', at: '2026-09-18T12:40:00Z' },
      { id: 'cv1m5', from: 'tenant', text: 'Also — my rent transfer bounced this month. The bank says insufficient funds but I have since topped up. How do I retry it?', at: '2026-09-19T17:15:00Z' },
    ],
  },
  {
    id: 'cv2',
    tenant: 'Esther Nyambura',
    unit: 'A1',
    property: 'Brookside Apartments',
    topic: 'maintenance',
    unread: 1,
    messages: [
      { id: 'cv2m1', from: 'tenant', text: 'The socket in the main bedroom sparked when I unplugged a lamp tonight. I have stopped using it.', at: '2026-09-20T19:12:00Z' },
      { id: 'cv2m2', from: 'agent', text: 'Thank you for telling us straight away, and you did the right thing leaving it alone. I have marked this urgent.', at: '2026-09-20T19:40:00Z' },
      { id: 'cv2m3', from: 'tenant', text: 'Understood. Please let me know when an electrician can come — I am working from home all week.', at: '2026-09-20T20:02:00Z' },
    ],
  },
  {
    id: 'cv3',
    tenant: 'Lucy Njeri',
    unit: '3',
    property: 'Kileleshwa Court',
    topic: 'lease',
    unread: 1,
    messages: [
      { id: 'cv3m1', from: 'agent', text: 'Hello Lucy — your lease is up on 31 October. Would you like to renew on the same terms?', at: '2026-09-16T10:00:00Z' },
      { id: 'cv3m2', from: 'tenant', text: 'I would, yes. Is the rent staying at 66,000?', at: '2026-09-16T13:25:00Z' },
      { id: 'cv3m3', from: 'agent', text: 'It is. I have put a meeting in for the 26th at 15:00 to sign — does that suit?', at: '2026-09-17T09:10:00Z' },
      { id: 'cv3m4', from: 'tenant', text: 'That works. One thing — the water pressure in the mornings is still very low. Is that being looked at?', at: '2026-09-19T07:30:00Z' },
    ],
  },
  {
    id: 'cv4',
    tenant: 'Mercy Achieng',
    unit: '7C',
    property: 'Riverside Gardens',
    topic: 'payment',
    unread: 0,
    messages: [
      { id: 'cv4m1', from: 'tenant', text: 'I sent the rent by M-Pesa this afternoon but it still shows as pending. Has it come through?', at: '2026-09-14T14:20:00Z' },
      { id: 'cv4m2', from: 'agent', text: 'It is showing as pending on our side too — M-Pesa can take a few hours to confirm. I will watch it.', at: '2026-09-14T15:05:00Z' },
      { id: 'cv4m3', from: 'tenant', text: 'Thank you.', at: '2026-09-14T15:07:00Z' },
      { id: 'cv4m4', from: 'agent', text: 'Confirmed — it cleared this morning. Receipt is on your payments page.', at: '2026-09-15T08:30:00Z' },
    ],
  },
  {
    id: 'cv5',
    tenant: 'Sylvia Cherono',
    unit: '2A',
    property: 'Kilimani Heights',
    topic: 'maintenance',
    unread: 0,
    messages: [
      { id: 'cv5m1', from: 'tenant', text: 'The balcony railing moves when you lean on it. I have kept the children off it.', at: '2026-09-19T10:05:00Z' },
      { id: 'cv5m2', from: 'agent', text: 'That is serious — please keep the balcony out of use entirely until it is fixed. Mwangi Builders are coming Tuesday at 08:00.', at: '2026-09-19T10:45:00Z' },
      { id: 'cv5m3', from: 'tenant', text: 'Will do. Thank you for moving quickly.', at: '2026-09-19T11:02:00Z' },
      { id: 'cv5m4', from: 'agent', text: 'No trouble. I will confirm here once they have been and signed it off.', at: '2026-09-19T11:20:00Z' },
    ],
  },
  {
    id: 'cv6',
    tenant: 'James Mwangi',
    unit: 'A3',
    property: 'Brookside Apartments',
    topic: 'lease',
    unread: 0,
    messages: [
      { id: 'cv6m1', from: 'agent', text: 'Hello James — your lease ends on 31 October. Are you planning to stay on?', at: '2026-09-15T11:00:00Z' },
      { id: 'cv6m2', from: 'tenant', text: 'I am, but I may want to move to a two-bed if one comes up in the block.', at: '2026-09-15T18:30:00Z' },
      { id: 'cv6m3', from: 'agent', text: 'Noted. Nothing free right now, but I will tell you first if that changes. Shall we meet on the 28th at 09:30 either way?', at: '2026-09-16T08:15:00Z' },
      { id: 'cv6m4', from: 'tenant', text: 'Perfect, see you then.', at: '2026-09-16T08:44:00Z' },
      { id: 'cv6m5', from: 'agent', text: 'Booked. I will bring the renewal papers with me.', at: '2026-09-16T09:02:00Z' },
    ],
  },
  {
    id: 'cv7',
    tenant: 'Grace Wanjiku',
    unit: 'A2',
    property: 'Brookside Apartments',
    topic: 'general',
    unread: 0,
    messages: [
      { id: 'cv7m1', from: 'tenant', text: 'Is the gate being locked at night now? It was open again when I came home.', at: '2026-09-12T21:10:00Z' },
      { id: 'cv7m2', from: 'agent', text: 'It should be locked from 22:00. I will speak to the caretaker this week.', at: '2026-09-13T08:00:00Z' },
      { id: 'cv7m3', from: 'tenant', text: 'Thank you — it has been locked the last two nights.', at: '2026-09-16T20:15:00Z' },
      { id: 'cv7m4', from: 'agent', text: 'Good to hear. Tell me straight away if it slips again.', at: '2026-09-17T07:45:00Z' },
    ],
  },
  {
    id: 'cv8',
    tenant: 'Victor Omondi',
    unit: 'A3',
    property: 'Riverside Gardens',
    topic: 'payment',
    unread: 3,
    messages: [
      { id: 'cv8m1', from: 'agent', text: 'Hello Victor — this month\'s rent of 58,000 has not come through and is now past due.', at: '2026-09-16T09:00:00Z' },
      { id: 'cv8m2', from: 'tenant', text: 'I know, I am sorry. My employer paid late this month.', at: '2026-09-18T16:20:00Z' },
      { id: 'cv8m3', from: 'tenant', text: 'Can I pay half now and the rest on the 30th?', at: '2026-09-18T16:22:00Z' },
      { id: 'cv8m4', from: 'tenant', text: 'Also the gate intercom is still not working, I have had to call people down to let me in.', at: '2026-09-18T16:25:00Z' },
    ],
  },
]

export type DocumentCategory = 'legal' | 'finance' | 'tenant' | 'property' | 'marketing'
export type DocumentKind =
  | 'lease'
  | 'application'
  | 'insurance'
  | 'statement'
  | 'report'
  | 'photos'
export type DocumentStatus = 'active' | 'approved' | 'final' | 'draft' | 'archived'

export interface StoredDocument {
  id: string
  title: string
  kind: DocumentKind
  category: DocumentCategory
  status: DocumentStatus
  /** A real property name, or "All properties" for portfolio-wide files. */
  property: string
  unit?: string
  tenant?: string
  /** ISO date. Never in the future. */
  uploadedAt: string
  /** ISO date. Only leases and insurance run out. */
  expiresAt?: string
  /** Real byte count, formatted at the edge — the page it replaced stored
   *  pre-formatted strings like "3.2 MB", which cannot be sorted or summed. */
  bytes: number
  format: 'pdf' | 'xlsx' | 'jpg' | 'zip'
  note?: string
}

/**
 * The document store, newest first.
 *
 * Generated from the records the documents describe, so the filing cabinet and
 * the rest of the dashboard agree: a lease belongs to a tenant who exists on
 * that unit, a works report belongs to a maintenance job that was actually
 * resolved and names the contractor who did it, and listing photos exist only
 * for properties that genuinely have a vacancy.
 *
 * Expiry is tracked, which the page this replaced did not do. It is the one
 * thing a document store is uniquely able to warn about — an insurance policy
 * that lapses is a real exposure and nothing else in the product would notice.
 */
export const sampleDocuments: StoredDocument[] = [
  { id: 'doc1', title: 'Rent statement — September 2026', kind: 'statement', category: 'finance', status: 'draft', property: 'All properties', uploadedAt: '2026-09-21', bytes: 87_835, format: 'xlsx', note: 'Collection by property and unit' },
  { id: 'doc2', title: 'Works report — Blocked kitchen sink', kind: 'report', category: 'property', status: 'final', property: 'Riverside Gardens', unit: 'C1', tenant: 'Alice Muthoni', uploadedAt: '2026-09-09', bytes: 2_484_715, format: 'jpg', note: 'Completed by Otieno Plumbing' },
  { id: 'doc3', title: 'Listing photos — Riverside Gardens', kind: 'photos', category: 'marketing', status: 'active', property: 'Riverside Gardens', uploadedAt: '2026-09-08', bytes: 8_132_407, format: 'zip', note: 'For the vacant unit' },
  { id: 'doc4', title: 'Listing photos — Kilimani Heights', kind: 'photos', category: 'marketing', status: 'active', property: 'Kilimani Heights', uploadedAt: '2026-09-08', bytes: 7_865_619, format: 'zip', note: 'For the vacant unit' },
  { id: 'doc5', title: 'Listing photos — South B Maisonettes', kind: 'photos', category: 'marketing', status: 'active', property: 'South B Maisonettes', uploadedAt: '2026-09-08', bytes: 8_447_400, format: 'zip', note: 'For the vacant unit' },
  { id: 'doc6', title: 'Works report — Security light at the gate not working', kind: 'report', category: 'property', status: 'final', property: 'Kileleshwa Court', unit: '14', tenant: 'Samuel Otieno', uploadedAt: '2026-09-07', bytes: 1_110_633, format: 'pdf', note: 'Completed by Bright Spark Electrical' },
  { id: 'doc7', title: 'Works report — Toilet cistern running', kind: 'report', category: 'property', status: 'final', property: 'Brookside Apartments', unit: 'A3', tenant: 'James Mwangi', uploadedAt: '2026-09-03', bytes: 408_610, format: 'jpg', note: 'Completed by Otieno Plumbing' },
  { id: 'doc8', title: 'Tenant application — Anthony Mutua', kind: 'application', category: 'tenant', status: 'approved', property: 'Kileleshwa Court', unit: '5', tenant: 'Anthony Mutua', uploadedAt: '2026-09-01', bytes: 234_262, format: 'pdf', note: 'Application, references and ID' },
  { id: 'doc9', title: 'Rent statement — August 2026', kind: 'statement', category: 'finance', status: 'final', property: 'All properties', uploadedAt: '2026-08-28', bytes: 127_777, format: 'xlsx', note: 'Collection by property and unit' },
  { id: 'doc10', title: 'Works report — Kitchen tap dripping continuously', kind: 'report', category: 'property', status: 'final', property: 'Brookside Apartments', unit: 'A2', tenant: 'Grace Wanjiku', uploadedAt: '2026-08-16', bytes: 537_965, format: 'jpg', note: 'Completed by Otieno Plumbing' },
  { id: 'doc11', title: 'Lease agreement — Faith Wairimu', kind: 'lease', category: 'legal', status: 'active', property: 'Brookside Apartments', unit: 'B2', tenant: 'Faith Wairimu', uploadedAt: '2026-08-01', expiresAt: '2027-07-31', bytes: 390_864, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc12', title: 'Rent statement — July 2026', kind: 'statement', category: 'finance', status: 'final', property: 'All properties', uploadedAt: '2026-07-28', bytes: 104_816, format: 'xlsx', note: 'Collection by property and unit' },
  { id: 'doc13', title: 'Lease agreement — Samuel Otieno', kind: 'lease', category: 'legal', status: 'active', property: 'Kileleshwa Court', unit: '14', tenant: 'Samuel Otieno', uploadedAt: '2026-07-01', expiresAt: '2027-06-30', bytes: 334_803, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc14', title: 'Lease agreement — Caroline Chebet', kind: 'lease', category: 'legal', status: 'active', property: 'Brookside Apartments', unit: 'A4', tenant: 'Caroline Chebet', uploadedAt: '2026-06-01', expiresAt: '2027-05-31', bytes: 209_302, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc15', title: 'Lease agreement — Daniel Kimani', kind: 'lease', category: 'legal', status: 'active', property: 'Kileleshwa Court', unit: '9', tenant: 'Daniel Kimani', uploadedAt: '2026-05-01', expiresAt: '2027-04-30', bytes: 210_582, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc16', title: 'Lease agreement — Esther Nyambura', kind: 'lease', category: 'legal', status: 'active', property: 'Brookside Apartments', unit: 'A1', tenant: 'Esther Nyambura', uploadedAt: '2026-04-01', expiresAt: '2027-03-31', bytes: 361_551, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc17', title: 'Tenant application — Collins Kiprop', kind: 'application', category: 'tenant', status: 'approved', property: 'Kileleshwa Court', unit: '12', tenant: 'Collins Kiprop', uploadedAt: '2026-04-01', bytes: 183_032, format: 'pdf', note: 'Application, references and ID' },
  { id: 'doc18', title: 'Lease agreement — Brian Ochieng', kind: 'lease', category: 'legal', status: 'active', property: 'Brookside Apartments', unit: 'B1', tenant: 'Brian Ochieng', uploadedAt: '2026-03-01', expiresAt: '2027-02-28', bytes: 402_632, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc19', title: 'Tenant application — Mercy Achieng', kind: 'application', category: 'tenant', status: 'approved', property: 'Riverside Gardens', unit: '7C', tenant: 'Mercy Achieng', uploadedAt: '2026-03-01', bytes: 238_911, format: 'pdf', note: 'Application, references and ID' },
  { id: 'doc20', title: 'Tenant application — Winnie Adhiambo', kind: 'application', category: 'tenant', status: 'approved', property: 'Kileleshwa Court', unit: '11', tenant: 'Winnie Adhiambo', uploadedAt: '2026-02-01', bytes: 218_368, format: 'pdf', note: 'Application, references and ID' },
  // Three more filed against the signed-in tenant, so her own documents screen
  // has enough to search and filter. Each one is tied to a record that already
  // exists: the works report matches the resolved lock repair (mr22) the way
  // doc10 matches the resolved tap (mr1), and the inventory and deposit receipt
  // are dated to her move-in.
  { id: 'doc35', title: 'Works report — Front door lock stiff to turn', kind: 'report', category: 'property', status: 'final', property: 'Brookside Apartments', unit: 'A2', tenant: 'Grace Wanjiku', uploadedAt: '2026-03-10', bytes: 412_880, format: 'pdf', note: 'Lock replaced, two keys cut' },
  { id: 'doc36', title: 'Move-in inventory — A2', kind: 'report', category: 'tenant', status: 'approved', property: 'Brookside Apartments', unit: 'A2', tenant: 'Grace Wanjiku', uploadedAt: '2026-01-15', bytes: 1_284_033, format: 'pdf', note: 'Condition of every room at handover, signed by both sides' },
  { id: 'doc37', title: 'Deposit receipt — Grace Wanjiku', kind: 'statement', category: 'finance', status: 'final', property: 'Brookside Apartments', unit: 'A2', tenant: 'Grace Wanjiku', uploadedAt: '2026-01-15', bytes: 96_412, format: 'pdf', note: 'One month held, Ksh 72,000' },
  { id: 'doc21', title: 'Lease agreement — Grace Wanjiku', kind: 'lease', category: 'legal', status: 'active', property: 'Brookside Apartments', unit: 'A2', tenant: 'Grace Wanjiku', uploadedAt: '2026-01-15', expiresAt: '2027-01-14', bytes: 320_579, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc22', title: 'Lease agreement — Dennis Kariuki', kind: 'lease', category: 'legal', status: 'active', property: 'Brookside Apartments', unit: 'B3', tenant: 'Dennis Kariuki', uploadedAt: '2026-01-01', expiresAt: '2026-12-31', bytes: 365_354, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc23', title: 'Lease agreement — Peter Njoroge', kind: 'lease', category: 'legal', status: 'active', property: 'Brookside Apartments', unit: 'B4', tenant: 'Peter Njoroge', uploadedAt: '2025-12-01', expiresAt: '2026-11-30', bytes: 388_837, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc24', title: 'Tenant application — Alice Muthoni', kind: 'application', category: 'tenant', status: 'approved', property: 'Riverside Gardens', unit: 'C1', tenant: 'Alice Muthoni', uploadedAt: '2025-12-01', bytes: 176_571, format: 'pdf', note: 'Application, references and ID' },
  { id: 'doc25', title: 'Lease agreement — James Mwangi', kind: 'lease', category: 'legal', status: 'active', property: 'Brookside Apartments', unit: 'A3', tenant: 'James Mwangi', uploadedAt: '2025-11-01', expiresAt: '2026-10-31', bytes: 311_068, format: 'pdf', note: 'Signed by both parties' },
  { id: 'doc26', title: 'Tenant application — Lucy Njeri', kind: 'application', category: 'tenant', status: 'approved', property: 'Kileleshwa Court', unit: '3', tenant: 'Lucy Njeri', uploadedAt: '2025-11-01', bytes: 174_263, format: 'pdf', note: 'Application, references and ID' },
  { id: 'doc27', title: 'Buildings insurance — Brookside Apartments', kind: 'insurance', category: 'legal', status: 'active', property: 'Brookside Apartments', uploadedAt: '2025-10-01', expiresAt: '2026-10-14', bytes: 550_481, format: 'pdf', note: 'Comprehensive cover, including communal areas' },
  { id: 'doc28', title: 'Buildings insurance — Kileleshwa Court', kind: 'insurance', category: 'legal', status: 'active', property: 'Kileleshwa Court', uploadedAt: '2025-10-01', expiresAt: '2026-11-30', bytes: 588_736, format: 'pdf', note: 'Comprehensive cover, including communal areas' },
  { id: 'doc29', title: 'Buildings insurance — Riverside Gardens', kind: 'insurance', category: 'legal', status: 'active', property: 'Riverside Gardens', uploadedAt: '2025-10-01', expiresAt: '2027-02-28', bytes: 1_088_499, format: 'pdf', note: 'Comprehensive cover, including communal areas' },
  { id: 'doc30', title: 'Buildings insurance — Lavington Mews', kind: 'insurance', category: 'legal', status: 'active', property: 'Lavington Mews', uploadedAt: '2025-10-01', expiresAt: '2027-05-31', bytes: 783_964, format: 'pdf', note: 'Comprehensive cover, including communal areas' },
  { id: 'doc31', title: 'Buildings insurance — Kilimani Heights', kind: 'insurance', category: 'legal', status: 'active', property: 'Kilimani Heights', uploadedAt: '2025-10-01', expiresAt: '2026-10-05', bytes: 1_157_510, format: 'pdf', note: 'Comprehensive cover, including communal areas' },
  { id: 'doc32', title: 'Buildings insurance — Ngong Road Villas', kind: 'insurance', category: 'legal', status: 'active', property: 'Ngong Road Villas', uploadedAt: '2025-10-01', expiresAt: '2027-08-31', bytes: 958_458, format: 'pdf', note: 'Comprehensive cover, including communal areas' },
  { id: 'doc33', title: 'Buildings insurance — Parklands Terrace', kind: 'insurance', category: 'legal', status: 'active', property: 'Parklands Terrace', uploadedAt: '2025-10-01', expiresAt: '2027-01-31', bytes: 1_219_325, format: 'pdf', note: 'Comprehensive cover, including communal areas' },
  { id: 'doc34', title: 'Lease agreement — previous tenant, South B', kind: 'lease', category: 'legal', status: 'archived', property: 'South B Maisonettes', unit: '2', uploadedAt: '2024-03-01', expiresAt: '2026-02-28', bytes: 204_563, format: 'pdf', note: 'Superseded — unit now vacant' },
]

/* ------------------------------------------------------------------ */
/* Support cases                                                       */
/* ------------------------------------------------------------------ */

export type CaseStatus = 'open' | 'waiting' | 'resolved'
export type CasePriority = 'low' | 'normal' | 'high'

export interface SupportCase {
  id: string
  subject: string
  detail: string
  status: CaseStatus
  priority: CasePriority
  opened: string
  updated: string
}

/**
 * Placeholder cases, and the reason the page carries a sample-data chip.
 *
 * The three here are the three a Kenyan letting agent actually opens, and two
 * of them exist because of real gaps: changing your email or phone has no
 * endpoint at all, and the payout tab is not yet wired to /bank-accounts, so
 * both currently go through support. The
 * set this replaced was about QuickBooks integration, bulk-importing 50+
 * properties and tenant-screening API criteria — none of which this product
 * has.
 */
export const sampleSupportCases: SupportCase[] = [
  {
    id: 'GIN-2041',
    subject: 'M-Pesa payment not showing against a unit',
    detail:
      'Tenant in B4, Brookside Apartments sent Ksh 85,000 on 14 Sept and has the confirmation SMS, but the unit still reads as unpaid.',
    status: 'open',
    priority: 'high',
    opened: '2026-09-15',
    updated: '2026-09-19',
  },
  {
    id: 'GIN-2038',
    subject: 'Change the payout bank account',
    detail:
      'Moving the business account to a different bank and need the payout details updated, which Settings does not allow.',
    status: 'waiting',
    priority: 'normal',
    opened: '2026-09-11',
    updated: '2026-09-18',
  },
  {
    id: 'GIN-2027',
    subject: 'Invited tenant never received the SMS',
    detail:
      'Invite sent twice to a Safaricom number with no code arriving. Resolved — the number had a leading zero and a country code.',
    status: 'resolved',
    priority: 'normal',
    opened: '2026-09-02',
    updated: '2026-09-04',
  },
]

/* ------------------------------------------------------------------ */
/* The signed-in tenant                                                */
/* ------------------------------------------------------------------ */

/**
 * Who "you" are on the tenant dashboard.
 *
 * The tenant screens need a single person to be about, the way the landlord
 * screens are about the whole portfolio. Rather than invent one — the old
 * tenant pages were about "Sarah" on "Main Street" paying "$1,200", a person
 * and a currency that exist nowhere else in this product — this points at a
 * tenant who is already in `sampleTenants` and already cross-referenced by
 * maintenance, conversations, documents and the payment ledger. Every tenant
 * screen derives from her, so the two sides of the product tell one story: the
 * landlord sees Grace's payment in their ledger, and Grace sees the same
 * payment in hers.
 *
 * Grace specifically because she is the most completely connected tenant in
 * the data (a resolved plumbing job, a lease, a works report, a conversation
 * thread and a paid September), and because `paid` is the honest common case.
 * A tenant dashboard permanently showing a crisis would be a demo, not a
 * design.
 */
export const SIGNED_IN_TENANT_ID = 'tn1'

/** Rent is due on the 1st. Everything tenant-side counts from this. */
export const RENT_DUE_DAY = 1

export interface TenancyDetail {
  /** Deposit held, in KES. Conventionally one month here. */
  deposit: number
  bedrooms: number
  bathrooms: number
  /** Square METRES. The previous pages used square feet, which is not the unit
   *  anyone in Nairobi quotes. */
  areaSqm: number
  furnished: boolean
  /** Which floor the unit is on. Ground is 0. */
  floor: number
  /** What the building actually offers, and when it can be used — the page
   *  this replaced listed access hours, so they are kept rather than dropped.
   *  Deliberately short and plausible for a Nairobi apartment block: the old
   *  list was a swimming pool, a fitness centre, a rooftop terrace, a community
   *  lounge and bike storage, which is a US leasing brochure, not this
   *  building. */
  amenities: { name: string; access: string }[]
  /** Who to contact about the unit. */
  agent: { name: string; phone: string }
  /**
   * ISO 4217 code of the currency the tenancy agreement was signed in. Every
   * amount on the tenant screens is formatted in this, never a hardcoded KES —
   * a contract signed in USD must read in USD.
   */
  currency: string
  /**
   * Whether this tenancy has a signed lease at all. Most apartments on
   * Gingerly are let month to month with no lease, so lease-only UI (the
   * renewal reminder, lease dates) shows only where this is true.
   */
  hasLease: boolean
  /**
   * The service charge the contract adds to rent, if any, and how often it is
   * billed. `startsOn` is the first period (YYYY-MM) it is charged in; it then
   * repeats every month, quarter or year from there.
   */
  serviceCharge?: {
    amount: number
    frequency: 'monthly' | 'quarterly' | 'annually'
    startsOn: string
    /** What it pays for, in the tenant's words. */
    covers: string
  }
  /**
   * Utilities the landlord bills on top of rent and the service charge.
   * `metered` ones are billed from meter readings (`utilityBills`), so their
   * amount is only known once a period has been read; `fixed` ones are a set
   * amount every month, quarter or year from `startsOn`.
   */
  utilities?: {
    name: string
    billing: 'metered' | 'fixed'
    frequency: 'monthly' | 'quarterly' | 'annually'
    /** First period (YYYY-MM) it is billed in. */
    startsOn: string
    /** Metered: the unit read, e.g. m³ or kWh, and the price per unit. */
    unit?: string
    rate?: number
    /** Fixed: the amount per billing period. */
    amount?: number
  }[]
  /**
   * Metered utility bills, one per utility per period billed. Each bills the
   * usage between two readings, so `amount` is `(current - previous) × rate`
   * — checked by `pnpm verify:data`.
   */
  utilityBills?: {
    utility: string
    /** The period (YYYY-MM) the bill is added to. */
    period: string
    readOn: string
    previous: number
    current: number
    amount: number
  }[]
}

export const sampleTenancy: TenancyDetail = {
  deposit: 72_000,
  bedrooms: 2,
  bathrooms: 1,
  areaSqm: 78,
  furnished: false,
  floor: 2,
  amenities: [
    { name: 'Borehole water', access: 'Always' },
    { name: 'Backup generator', access: 'Automatic on outage' },
    { name: 'Secure parking', access: 'Always, one bay' },
    { name: '24-hour security', access: 'Always' },
    { name: 'Lift', access: 'Always' },
    { name: 'Rooftop drying area', access: '6am – 8pm' },
  ],
  agent: { name: 'Mary Njoki', phone: '+254 711 402 118' },
  currency: 'KES',
  hasLease: true,
  // Added to the contract from the October quarter, so the history below —
  // which the landlord ledger also shows — stays rent-only and consistent.
  serviceCharge: {
    amount: 4_500,
    frequency: 'quarterly',
    startsOn: '2026-10',
    covers: 'Security, garbage collection and common-area cleaning',
  },
  // Water is sub-metered per unit and billed monthly in arrears: September's
  // usage, read on 30 September, is added to October's rent. Like the service
  // charge it starts with the October period, so the history above stays
  // rent-only and matches the landlord ledger.
  utilities: [
    { name: 'Water', billing: 'metered', frequency: 'monthly', startsOn: '2026-10', unit: 'm³', rate: 130 },
  ],
  utilityBills: [
    { utility: 'Water', period: '2026-10', readOn: '2026-09-30', previous: 1204, current: 1218, amount: 1_820 },
  ],
}

/**
 * Grace's own payment history.
 *
 * The landlord ledger holds one row per tenant for the current period, which is
 * the right shape for that screen and useless for this one — a tenant opening
 * Payments wants their own run of months, not everyone's September. These are
 * the months she has been in the unit: moveIn is 2026-01-15, so January is a
 * part month and the rest are full.
 *
 * September is the same payment as `pay3` / `t1`, same amount, same method,
 * same timestamp, same reference. `verify:data` checks that, because the whole
 * point of anchoring on a real tenant is lost if the two sides disagree about
 * a payment they both show.
 */
export interface TenantPayment {
  id: string
  /** Period the rent covers, YYYY-MM. */
  period: string
  amount: number
  status: Extract<PaymentStatus, 'paid' | 'pending' | 'late'>
  method?: TxMethod
  /** ISO timestamp of the successful attempt. Absent while pending. */
  at?: string
  reference?: string
  /** Set where the month was not a full one. */
  note?: string
}

export const sampleTenantPayments: TenantPayment[] = [
  { id: 'tp9', period: '2026-09', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-09-15T09:12:00Z', reference: 'U2RHPDHPDN' },
  { id: 'tp8', period: '2026-08', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-08-03T18:41:00Z', reference: 'QJ4T8XW2RK' },
  { id: 'tp7', period: '2026-07', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-07-01T07:26:00Z', reference: 'B7MKD0PZ1C' },
  { id: 'tp6', period: '2026-06', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-06-02T12:05:00Z', reference: 'LX53QW8NTE' },
  { id: 'tp5', period: '2026-05', amount: 72_000, status: 'paid', method: 'Bank transfer', at: '2026-05-01T10:18:00Z', reference: 'TRF-556219' },
  { id: 'tp4', period: '2026-04', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-04-01T06:52:00Z', reference: 'R9CVH2KDAM' },
  { id: 'tp3', period: '2026-03', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-03-04T19:33:00Z', reference: 'ZP1ND6QGYB' },
  { id: 'tp2', period: '2026-02', amount: 72_000, status: 'paid', method: 'M-Pesa', at: '2026-02-01T08:09:00Z', reference: 'KD8WR3JVLQ' },
  { id: 'tp1', period: '2026-01', amount: 39_484, status: 'paid', method: 'M-Pesa', at: '2026-01-15T15:47:00Z', reference: 'MN2XB7TQFD', note: 'Part month from 15 January' },
]

/**
 * A tenant's own support cases.
 *
 * Separate from `sampleSupportCases`, which is the agent's queue. The two
 * screens show different sides of support: an agent raises cases about tenants,
 * a tenant raises them about their own flat and their own account.
 *
 * The set the old page showed was a noise complaint about Unit 3C, a key card
 * that would not open a fitness centre, and a lease renewal question — a
 * different building with facilities this one does not have. These are the
 * three a tenant here actually opens.
 */
export const sampleTenantCases: SupportCase[] = [
  {
    id: 'GIN-3182',
    subject: 'September rent not showing as paid',
    detail:
      'Sent Ksh 72,000 by M-Pesa on 15 September, reference U2RHPDHPDN. The month still showed as open the next morning.',
    status: 'resolved',
    priority: 'high',
    opened: '2026-09-16',
    updated: '2026-09-17',
  },
  {
    id: 'GIN-3205',
    subject: 'Change the phone number on my account',
    detail:
      'Moved to a new number and need it updated, which Settings does not allow. Aware it is tied to M-Pesa and the one-time codes.',
    status: 'waiting',
    priority: 'normal',
    opened: '2026-09-19',
    updated: '2026-09-20',
  },
  {
    id: 'GIN-3211',
    subject: 'Copy of the lease for my employer',
    detail:
      'HR need a copy of the tenancy agreement for a housing allowance claim. Cannot download it from Documents.',
    status: 'open',
    priority: 'low',
    opened: '2026-09-20',
    updated: '2026-09-20',
  },
]
