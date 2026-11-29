import { SolidAction, SolidPanel, SolidStat } from '@/components/dashboard/solid-panel'
import { ConsoleHeader } from '@/components/dashboard/agency/console-header'
import { LandlordsTable } from '@/components/dashboard/agency/landlords-table'
import { formatKes, formatLongDate } from '@/lib/format'
import { PAYOUT_DATE, agencyBook, landlords, properties } from '@/lib/dashboard/agency-data'

/**
 * The landlords the agency acts for. `?payout=held` and `?agent=` arrive from
 * the console's "Needs you" list and the agent profiles.
 */
export default async function AgencyLandlords({
  searchParams,
}: {
  searchParams: Promise<{ payout?: string; agent?: string }>
}) {
  const { payout, agent } = await searchParams
  const held = landlords.filter((l) => l.payout === 'held')
  const scheduled = landlords.filter((l) => l.payout === 'scheduled')
  const heldAmount = held.reduce((n, l) => n + l.payoutAmount, 0)
  const avgFee =
    landlords.reduce((n, l) => n + l.fee, 0) / Math.max(landlords.reduce((n, l) => n + l.book.collected, 0), 1)

  return (
    <div className="space-y-6">
      <ConsoleHeader
        title="Landlords"
        description={
          <>
            <span className="tabular-nums">{landlords.length}</span> landlords,{' '}
            <span className="tabular-nums">{properties.length}</span> properties,{' '}
            <span className="tabular-nums">{agencyBook.units}</span> units.
          </>
        }
      />

      {held.length > 0 ? (
        <SolidPanel
          tone="due"
          size="lg"
          label="Payouts held"
          figure={formatKes(heldAmount)}
          supporting={
            <>
              waiting on {held.length === 1 ? held[0].name : `${held.length} landlords`}. Everything else goes out on{' '}
              {formatLongDate(PAYOUT_DATE)} — clear a hold before then or it waits a month.
            </>
          }
          action={
            <SolidAction tone="due" href="/dashboard/agency/landlords?payout=held">
              Review holds
            </SolidAction>
          }
        />
      ) : null}

      <section aria-label="Landlord figures" className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <SolidStat tone="navy" label="Landlords" value={String(landlords.length)} icon="Building2" />
        <SolidStat
          tone="teal"
          label={`Due out ${formatLongDate(PAYOUT_DATE).replace(/ \d{4}$/, '')}`}
          value={formatKes(scheduled.reduce((n, l) => n + l.payoutAmount, 0))}
          icon="CalendarDays"
          supporting={`${scheduled.length} payouts scheduled`}
        />
        <SolidStat
          tone="navy"
          label="Units let"
          value={`${agencyBook.occupied} of ${agencyBook.units}`}
          icon="Home"
          meter={{ current: agencyBook.occupied, total: agencyBook.units, caption: `${agencyBook.units - agencyBook.occupied} vacant` }}
        />
        <SolidStat tone="teal" label="Average fee" value={`${(avgFee * 100).toFixed(1)}%`} icon="Percent" />
      </section>

      {/* Keyed on the params so a link to this same page with a new filter
          resets the table rather than leaving its state where it was. */}
      <LandlordsTable key={`${payout}|${agent}`} initialPayout={payout} initialAgent={agent} />
    </div>
  )
}
