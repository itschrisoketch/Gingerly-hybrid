'use client'

import Link from 'next/link'
import * as React from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { PAYOUT_STATUS } from '@/lib/dashboard/agency-meta'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge'
import type { IconName } from '@/lib/icons/icon-map'
import { formatKes, formatLongDate, initials } from '@/lib/format'
import {
  PAYOUT_DATE,
  agentName,
  landlords,
  pct,
  type PayoutStatus,
} from '@/lib/dashboard/agency-data'
import {
  AgentSelect,
  EmptyRows,
  ExportCsvButton,
  SearchField,
  Segmented,
} from '@/components/dashboard/agency/controls'
import { InlineMeter, rateTone } from '@/components/dashboard/agency/meter'

/**
 * Every landlord the agency acts for, with who looks after them and where
 * their money is.
 *
 * Built to the payments-table construction the rest of the dashboard uses —
 * card, controls on the right, dashed rows, numbers right-aligned and tabular,
 * label/value cards below `sm` — so it reads as the same product.
 *
 * The column that is new at agency level is the payout. A landlord does not
 * care what the agency earned; they care whether their money is coming, and a
 * held payout is the call the principal will get. So payout status sorts
 * first: held, then scheduled, then paid.
 */

const PAYOUT = PAYOUT_STATUS

type Filter = 'all' | PayoutStatus

export function LandlordsTable({
  initialPayout,
  initialAgent,
}: {
  initialPayout?: string
  initialAgent?: string
}) {
  const [query, setQuery] = React.useState('')
  const [agent, setAgent] = React.useState(initialAgent ?? 'all')
  const [filter, setFilter] = React.useState<Filter>(
    initialPayout === 'held' || initialPayout === 'scheduled' || initialPayout === 'paid'
      ? initialPayout
      : 'all',
  )

  const scope = landlords.filter((l) => agent === 'all' || l.agentId === agent)

  const rows = scope
    .filter((l) => {
      if (filter !== 'all' && l.payout !== filter) return false
      const q = query.trim().toLowerCase()
      return (
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.properties.some((p) => p.name.toLowerCase().includes(q))
      )
    })
    .sort((a, b) => PAYOUT[a.payout].rank - PAYOUT[b.payout].rank || a.name.localeCompare(b.name))

  const owed = rows.reduce((n, l) => n + l.payoutAmount, 0)

  const reset = () => {
    setQuery('')
    setAgent('all')
    setFilter('all')
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="gap-4 space-y-0 pb-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-1">
            <CardTitle>Landlords</CardTitle>
            <CardDescription>
              <span className="tabular-nums">{rows.length}</span>{' '}
              {rows.length === 1 ? 'landlord' : 'landlords'} &middot;{' '}
              <span className="tabular-nums">{formatKes(owed)}</span> in payouts
            </CardDescription>
          </div>
          <ExportCsvButton
            filename="landlords.csv"
            header={['Landlord', 'Agent', 'Properties', 'Units', 'Occupied', 'Expected', 'Collected', 'Fee rate', 'Fee', 'Payout', 'Payout status']}
            rows={rows.map((l) => [
              l.name,
              agentName(l.agentId),
              l.properties.map((p) => p.name).join('; '),
              l.book.units,
              l.book.occupied,
              l.book.expected,
              l.book.collected,
              `${(l.feeRate * 100).toFixed(1)}%`,
              l.fee,
              l.payoutAmount,
              PAYOUT[l.payout].label,
            ])}
          />
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search landlord or property"
              label="Search landlords by name or property"
            />
            <AgentSelect value={agent} onChange={setAgent} />
          </div>
          <Segmented
            label="Filter by payout status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All', count: scope.length },
              { value: 'held', label: 'Held', count: scope.filter((l) => l.payout === 'held').length },
              { value: 'scheduled', label: 'Scheduled', count: scope.filter((l) => l.payout === 'scheduled').length },
              { value: 'paid', label: 'Paid out', count: scope.filter((l) => l.payout === 'paid').length },
            ]}
          />
        </div>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {rows.length === 0 ? (
          <EmptyRows icon="Building2" title="No landlords match these filters" onReset={reset} />
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    {['Landlord', 'Agent', 'Units', 'Collected'].map((h) => (
                      <th key={h} scope="col" className="pb-3 pr-6 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        {h}
                      </th>
                    ))}
                    <th scope="col" className="pb-3 pr-6 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Fee
                    </th>
                    <th scope="col" className="pb-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Payout
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((l) => {
                    const r = pct(l.book.collected, l.book.expected)
                    return (
                      <tr key={l.id} className="border-b border-dashed border-border transition-colors last:border-b-0 hover:bg-muted/40">
                        <th scope="row" className="py-3 pr-6 text-left font-normal">
                          <span className="flex items-center gap-3">
                            <Avatar size="sm">
                              <AvatarFallback>{initials(l.name)}</AvatarFallback>
                            </Avatar>
                            <span className="min-w-0">
                              <Link href={`/dashboard/agency/landlords/${l.id}`} className="block font-medium text-foreground hover:underline">{l.name}</Link>
                              <span className="block max-w-[26ch] truncate text-muted-foreground">
                                {l.properties.map((p) => p.name).join(', ')}
                              </span>
                            </span>
                          </span>
                        </th>
                        <td className="whitespace-nowrap py-3 pr-6 text-foreground"><Link href={`/dashboard/agency/agents/${l.agentId}`} className="hover:underline">{agentName(l.agentId)}</Link></td>
                        <td className="whitespace-nowrap py-3 pr-6 tabular-nums">
                          <span className="text-foreground">{l.book.occupied}</span>
                          <span className="text-muted-foreground"> / {l.book.units}</span>
                        </td>
                        <td className="min-w-[160px] py-3 pr-6">
                          <span className="flex items-baseline justify-between gap-2 tabular-nums">
                            <span className="font-medium text-foreground">{formatKes(l.book.collected)}</span>
                            <span className="text-xs text-muted-foreground">{r}%</span>
                          </span>
                          <span className="mt-1.5 block">
                            <InlineMeter percent={r} tone={rateTone(r)} label={`${l.name}: ${r} percent collected`} />
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-6 text-right tabular-nums">
                          <span className="block font-medium text-foreground">{formatKes(l.fee)}</span>
                          <span className="block text-xs text-muted-foreground">{(l.feeRate * 100).toFixed(1).replace(/\.0$/, '')}%</span>
                        </td>
                        <td className="min-w-[150px] py-3 text-right">
                          <span className="block whitespace-nowrap font-medium tabular-nums text-foreground">{formatKes(l.payoutAmount)}</span>
                          <span className="mt-1 flex justify-end">
                            <PayoutPill status={l.payout} reason={l.holdReason} />
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <ul className="sm:hidden">
              {rows.map((l) => {
                const r = pct(l.book.collected, l.book.expected)
                return (
                  <li key={l.id} className="space-y-2 border-b border-dashed border-border px-3 py-3 last:border-b-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar size="sm">
                          <AvatarFallback>{initials(l.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <Link href={`/dashboard/agency/landlords/${l.id}`} className="block truncate font-medium text-foreground hover:underline">{l.name}</Link>
                          <p className="truncate text-sm text-muted-foreground">via {agentName(l.agentId)}</p>
                        </div>
                      </div>
                      <p className="shrink-0 font-medium tabular-nums text-foreground">{formatKes(l.payoutAmount)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <InlineMeter percent={r} tone={rateTone(r)} label={`${l.name}: ${r} percent collected`} />
                      <span className="w-9 shrink-0 text-right text-xs font-medium tabular-nums">{r}%</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <PayoutPill status={l.payout} reason={l.holdReason} />
                      <span className="text-sm text-muted-foreground tabular-nums">
                        {l.book.occupied}/{l.book.units} let &middot; fee {formatKes(l.fee)}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function PayoutPill({ status, reason }: { status: PayoutStatus; reason?: string }) {
  const p = PAYOUT[status]
  const hint =
    status === 'held' ? reason : status === 'scheduled' ? `Goes out ${formatLongDate(PAYOUT_DATE)}` : undefined
  return (
    <span className="inline-flex flex-col items-end gap-0.5">
      <StatusBadge tone={p.tone} icon={p.icon} size="sm" title={hint}>
        {p.label}
      </StatusBadge>
      {status === 'held' && reason ? (
        <span className="max-w-[20ch] text-right text-xs leading-snug text-muted-foreground">{reason}</span>
      ) : null}
    </span>
  )
}
