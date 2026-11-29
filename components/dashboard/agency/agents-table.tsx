'use client'

import * as React from 'react'
import Link from 'next/link'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { StatusBadge } from '@/components/ui/status-badge'
import { formatKes, formatLongDate, initials } from '@/lib/format'
import { agentRollups, pct, type AgentRollup } from '@/lib/dashboard/agency-data'
import { SearchField, Segmented } from '@/components/dashboard/agency/controls'
import { InlineMeter, rateTone } from '@/components/dashboard/agency/meter'

/**
 * Agents, as a table — the tenants-table construction, so it reads like every
 * other list in the dashboard. Choosing an agent opens their detail in a
 * Sheet rather than a new layout.
 *
 * `compact` is the overview's version: no controls, no detail, and a link to
 * the full page instead.
 */

type Filter = 'all' | 'active' | 'leave'

export function AgentsTable({
  compact = false,
  initialAgent,
}: {
  compact?: boolean
  initialAgent?: string
}) {
  const [query, setQuery] = React.useState('')
  const [filter, setFilter] = React.useState<Filter>('all')
  const [openId, setOpenId] = React.useState<string | null>(
    agentRollups.some((a) => a.id === initialAgent) ? initialAgent! : null,
  )

  // Lowest collection first: the agent who needs a conversation is at the top.
  const sorted = [...agentRollups].sort((a, b) => a.collectionRate - b.collectionRate)
  const rows = sorted.filter((a) => {
    if (filter !== 'all' && a.status !== filter) return false
    const q = query.trim().toLowerCase()
    return !q || a.name.toLowerCase().includes(q) || a.territory.toLowerCase().includes(q)
  })
  const open = agentRollups.find((a) => a.id === openId) ?? null

  return (
    <Card className="overflow-hidden">
      <CardHeader className="gap-4 space-y-0 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="grid gap-1">
            <CardTitle>Agents</CardTitle>
            <CardDescription>Lowest collection rate first</CardDescription>
          </div>
          {compact ? (
            <Link
              href="/dashboard/agency/agents"
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-accent transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              View all
              <Icon name="ArrowRight" className="h-4 w-4" />
            </Link>
          ) : null}
        </div>

        {!compact ? (
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search name or area"
              label="Search agents by name or area"
            />
            <Segmented
              label="Filter by availability"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'All', count: sorted.length },
                { value: 'active', label: 'Working', count: sorted.filter((a) => a.status === 'active').length },
                { value: 'leave', label: 'On leave', count: sorted.filter((a) => a.status === 'leave').length },
              ]}
            />
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {rows.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted-foreground">No agents match that search.</p>
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    {['Agent', 'Landlords', 'Tenants', 'Collected', 'Late'].map((h) => (
                      <th key={h} scope="col" className="pb-3 pr-6 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        {h}
                      </th>
                    ))}
                    <th scope="col" className="pb-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Commission
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((a) => {
                    const r = pct(a.book.collected, a.book.expected)
                    return (
                      <tr key={a.id} className="border-b border-dashed border-border transition-colors last:border-b-0 hover:bg-muted/40">
                        <th scope="row" className="py-3 pr-6 text-left font-normal">
                          <AgentName agent={a} onOpen={compact ? undefined : () => setOpenId(a.id)} />
                        </th>
                        <td className="py-3 pr-6 tabular-nums text-foreground">{a.landlords.length}</td>
                        <td className="whitespace-nowrap py-3 pr-6 tabular-nums">
                          <span className="text-foreground">{a.book.occupied}</span>
                          <span className="text-muted-foreground"> / {a.book.units}</span>
                        </td>
                        <td className="min-w-[150px] py-3 pr-6">
                          <span className="flex items-center gap-2">
                            <InlineMeter percent={r} tone={rateTone(r)} label={`${a.name}: ${r} percent collected`} />
                            <span className="w-9 shrink-0 text-right text-xs font-medium tabular-nums text-foreground">{r}%</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-6 tabular-nums">
                          <span className="block text-foreground">{formatKes(a.book.arrears)}</span>
                          <span className="block text-xs text-muted-foreground">
                            {a.book.late} {a.book.late === 1 ? 'tenant' : 'tenants'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-3 text-right font-medium tabular-nums text-foreground">
                          {formatKes(a.commission)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <ul className="sm:hidden">
              {rows.map((a) => {
                const r = pct(a.book.collected, a.book.expected)
                return (
                  <li key={a.id} className="space-y-2 border-b border-dashed border-border px-3 py-3 last:border-b-0">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <AgentName agent={a} onOpen={compact ? undefined : () => setOpenId(a.id)} />
                      <p className="shrink-0 font-medium tabular-nums text-foreground">{formatKes(a.commission)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <InlineMeter percent={r} tone={rateTone(r)} label={`${a.name}: ${r} percent collected`} />
                      <span className="w-9 shrink-0 text-right text-xs font-medium tabular-nums">{r}%</span>
                    </div>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      {a.book.occupied} tenants, {a.book.late} late
                    </p>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </CardContent>

      {!compact ? (
        <Sheet open={open !== null} onOpenChange={(v) => !v && setOpenId(null)}>
          <SheetContent className="w-full overflow-y-auto sm:max-w-md">
            {open ? <AgentDetail agent={open} /> : null}
          </SheetContent>
        </Sheet>
      ) : null}
    </Card>
  )
}

function AgentName({ agent: a, onOpen }: { agent: AgentRollup; onOpen?: () => void }) {
  const body = (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar size="sm">
        <AvatarFallback>{initials(a.name)}</AvatarFallback>
      </Avatar>
      <span className="min-w-0 text-left">
        <span className="flex items-center gap-2">
          <span className="truncate font-medium text-foreground">{a.name}</span>
          {a.status === 'leave' ? (
            <StatusBadge tone="neutral" size="sm" icon="Clock">
              On leave
            </StatusBadge>
          ) : null}
        </span>
        <span className="block truncate text-muted-foreground">{a.territory}</span>
      </span>
    </span>
  )
  if (!onOpen)
    return (
      <Link
        href={`/dashboard/agency/agents/${a.id}`}
        className="-m-1 block min-w-0 rounded-lg p-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        {body}
      </Link>
    )
  return (
    <button
      type="button"
      onClick={onOpen}
      className="-m-1 min-w-0 cursor-pointer rounded-lg p-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      {body}
    </button>
  )
}

function AgentDetail({ agent: a }: { agent: AgentRollup }) {
  const r = pct(a.book.collected, a.book.expected)

  return (
    <div className="space-y-6">
      <SheetHeader className="text-left">
        <SheetTitle>{a.name}</SheetTitle>
        <SheetDescription>
          {a.territory}. With the agency since {formatLongDate(a.joined)}.
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-wrap gap-2">
        <a
          href={`tel:${a.phone.replace(/\s/g, '')}`}
          className="flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <Icon name="Phone" className="h-4 w-4" />
          {a.phone}
        </a>
        <a
          href={`mailto:${a.email}`}
          className="flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <Icon name="Mail" className="h-4 w-4" />
          Email
        </a>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <Fact label="Collected" value={`${r}%`} />
        <Fact label="Late" value={formatKes(a.book.arrears)} />
        <Fact label="Tenants" value={`${a.book.occupied} of ${a.book.units}`} />
        <Fact label="Landlords" value={String(a.landlords.length)} />
      </dl>

      <section>
        <h3 className="text-sm font-semibold text-foreground">Landlords</h3>
        <ul className="mt-2">
          {a.landlords.map((l) => {
            const lr = pct(l.book.collected, l.book.expected)
            return (
              <li key={l.id} className="border-b border-dashed border-border py-3 last:border-b-0">
                <div className="flex items-baseline justify-between gap-3">
                  <Link href={`/dashboard/agency/landlords/${l.id}`} className="truncate font-medium text-foreground hover:underline">{l.name}</Link>
                  <p className="shrink-0 text-sm tabular-nums text-foreground">{lr}%</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {formatKes(l.book.collected)} of {formatKes(l.book.expected)}
                </p>
                <div className="mt-2">
                  <InlineMeter percent={lr} tone={rateTone(lr)} label={`${l.name}: ${lr} percent collected`} />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-foreground">Commission this month</h3>
        <dl className="mt-2 space-y-2 text-sm">
          <Row label="Management fees" value={formatKes(a.fees)} />
          <Row label="Letting fees" value={formatKes(a.lettingFees)} />
          <Row label={`Agent's share (${Math.round(a.split * 100)}%)`} value={formatKes(a.commission)} strong />
          <Row label="Agency's share" value={formatKes(a.agencyShare)} />
        </dl>
      </section>

      <Link
        href={`/dashboard/agency/agents/${a.id}`}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        Open {a.name.split(' ')[0]}&rsquo;s full page
        <Icon name="ArrowRight" className="h-4 w-4" />
      </Link>
      <Link
        href={`/dashboard/agency/tenants?agent=${a.id}`}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        View {a.name.split(' ')[0]}&rsquo;s tenants
      </Link>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border p-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums text-foreground">{value}</dd>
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
