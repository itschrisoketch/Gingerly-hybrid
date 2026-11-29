'use client'

import Link from 'next/link'
import * as React from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { RENT_STATUS } from '@/lib/dashboard/agency-meta'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge'
import type { IconName } from '@/lib/icons/icon-map'
import { TablePagination, usePagedRows } from '@/components/dashboard/table-pagination'
import { formatKes, initials } from '@/lib/format'
import {
  agentName,
  landlordName,
  tenants,
  type RentStatus,
} from '@/lib/dashboard/agency-data'
import {
  AgentSelect,
  EmptyRows,
  ExportCsvButton,
  SearchField,
  Segmented,
} from '@/components/dashboard/agency/controls'

/**
 * The agency-wide rent roll: every tenant, across every agent and landlord.
 *
 * The same object as the landlord's tenants table, with the two columns that
 * only matter one level up — whose building it is, and which agent is on it.
 * Late tenants sort by how late, longest first, because at this height the
 * oldest debt is the decision; the agent already has the newest one in hand.
 */

const STATUS = RENT_STATUS

type Filter = 'all' | RentStatus

const PAGE_SIZE = 15

export function AgencyTenantsTable({
  initialStatus,
  initialAgent,
}: {
  initialStatus?: string
  initialAgent?: string
}) {
  const [query, setQuery] = React.useState('')
  const [agent, setAgent] = React.useState(initialAgent ?? 'all')
  const [filter, setFilter] = React.useState<Filter>(
    initialStatus === 'late' || initialStatus === 'due' || initialStatus === 'paid'
      ? initialStatus
      : 'all',
  )

  const scope = React.useMemo(
    () => tenants.filter((t) => agent === 'all' || t.agentId === agent),
    [agent],
  )

  const rows = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return scope
      .filter((t) => {
        if (filter !== 'all' && t.status !== filter) return false
        if (!q) return true
        return (
          t.name.toLowerCase().includes(q) ||
          t.property.toLowerCase().includes(q) ||
          t.unit.toLowerCase().includes(q) ||
          landlordName(t.landlordId).toLowerCase().includes(q)
        )
      })
      .sort(
        (a, b) =>
          STATUS[a.status].rank - STATUS[b.status].rank ||
          (b.daysLate ?? 0) - (a.daysLate ?? 0) ||
          a.name.localeCompare(b.name),
      )
  }, [scope, filter, query])

  const paged = usePagedRows(rows, PAGE_SIZE, `${filter}|${agent}|${query.trim()}`)
  const rent = rows.reduce((n, t) => n + t.rent, 0)

  const reset = () => {
    setQuery('')
    setAgent('all')
    setFilter('all')
  }

  const count = (s: RentStatus) => scope.filter((t) => t.status === s).length

  return (
    <Card className="overflow-hidden">
      <CardHeader className="gap-4 space-y-0 pb-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-1">
            <CardTitle>Rent roll</CardTitle>
            <CardDescription>
              <span className="tabular-nums">{rows.length}</span>{' '}
              {rows.length === 1 ? 'tenant' : 'tenants'} &middot;{' '}
              <span className="tabular-nums">{formatKes(rent)}</span> of monthly rent
            </CardDescription>
          </div>
          <ExportCsvButton
            filename="rent-roll.csv"
            header={['Tenant', 'Unit', 'Property', 'Landlord', 'Agent', 'Rent', 'Status', 'Days late']}
            rows={rows.map((t) => [
              t.name,
              t.unit,
              t.property,
              landlordName(t.landlordId),
              agentName(t.agentId),
              t.rent,
              STATUS[t.status].label,
              t.daysLate ?? '',
            ])}
          />
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search tenant, unit or landlord"
              label="Search tenants by name, unit, property or landlord"
            />
            <AgentSelect value={agent} onChange={setAgent} />
          </div>
          <Segmented
            label="Filter by payment status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All', count: scope.length },
              { value: 'late', label: 'Late', count: count('late') },
              { value: 'due', label: 'Due', count: count('due') },
              { value: 'paid', label: 'Paid', count: count('paid') },
            ]}
          />
        </div>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {rows.length === 0 ? (
          <EmptyRows icon="Users" title="No tenants match these filters" onReset={reset} />
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    {['Tenant', 'Landlord', 'Agent', 'Status'].map((h) => (
                      <th key={h} scope="col" className="pb-3 pr-6 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        {h}
                      </th>
                    ))}
                    <th scope="col" className="pb-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Rent
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paged.rows.map((t) => (
                    <tr key={t.id} className="border-b border-dashed border-border transition-colors last:border-b-0 hover:bg-muted/40">
                      <th scope="row" className="py-3 pr-6 text-left font-normal">
                        <span className="flex items-center gap-3">
                          <Avatar size="sm">
                            <AvatarFallback>{initials(t.name)}</AvatarFallback>
                          </Avatar>
                          <span className="min-w-0">
                            <span className="block font-medium text-foreground">{t.name}</span>
                            <span className="block text-muted-foreground">
                              {t.unit}, {t.property}
                            </span>
                          </span>
                        </span>
                      </th>
                      <td className="whitespace-nowrap py-3 pr-6 text-foreground"><Link href={`/dashboard/agency/landlords/${t.landlordId}`} className="hover:underline">{landlordName(t.landlordId)}</Link></td>
                      <td className="whitespace-nowrap py-3 pr-6 text-muted-foreground"><Link href={`/dashboard/agency/agents/${t.agentId}`} className="hover:text-foreground hover:underline">{agentName(t.agentId)}</Link></td>
                      <td className="whitespace-nowrap py-3 pr-6">
                        <StatusPill status={t.status} />
                        {t.daysLate ? (
                          <span className="ml-2 text-xs text-muted-foreground tabular-nums">{t.daysLate} days</span>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap py-3 text-right font-medium text-foreground tabular-nums">
                        {formatKes(t.rent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="sm:hidden">
              {paged.rows.map((t) => (
                <li key={t.id} className="space-y-2 border-b border-dashed border-border px-3 py-3 last:border-b-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar size="sm">
                        <AvatarFallback>{initials(t.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{t.name}</p>
                        <p className="truncate text-sm text-muted-foreground">
                          {t.unit}, {t.property}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 font-medium text-foreground tabular-nums">{formatKes(t.rent)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <StatusPill status={t.status} />
                    <span className="text-sm text-muted-foreground">
                      {t.daysLate ? <span className="tabular-nums">{t.daysLate} days &middot; </span> : null}
                      {landlordName(t.landlordId)}, via {agentName(t.agentId).split(' ')[0]}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <TablePagination paged={paged} noun={['tenant', 'tenants']} className="mt-2" />
          </>
        )}
      </CardContent>
    </Card>
  )
}

function StatusPill({ status }: { status: RentStatus }) {
  const s = STATUS[status]
  return (
    <StatusBadge tone={s.tone} icon={s.icon}>
      {s.label}
    </StatusBadge>
  )
}
