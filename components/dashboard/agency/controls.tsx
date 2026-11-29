'use client'

import { Icon } from '@/components/ui/icon'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { SECONDARY_ACTION } from '@/components/dashboard/agency/console-header'
import { agents } from '@/lib/dashboard/agency-data'

/**
 * The console's table controls. Built to the same construction as the tenants
 * table's search and segmented filter, so an agent promoted to running the
 * agency is reading controls they already know.
 */

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string
  onChange: (next: string) => void
  placeholder: string
  label: string
}) {
  return (
    <div className="relative sm:w-64">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
      >
        <Icon name="Search" className="h-4 w-4" />
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      />
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (next: T) => void
  options: { value: T; label: string; count?: number }[]
  label: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-muted/70 p-0.5 lg:w-auto"
    >
      {options.map((o) => {
        const selected = value === o.value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm transition-colors duration-200 lg:flex-none',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
              selected
                ? 'bg-card font-medium text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {o.label}
            {o.count !== undefined ? (
              <span className="tabular-nums text-muted-foreground">{o.count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

export function AgentSelect({
  value,
  onChange,
}: {
  value: string
  onChange: (next: string) => void
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label="Filter by agent"
        className="h-10 w-full rounded-lg border-border bg-card text-sm focus:ring-2 focus:ring-accent/40 focus:ring-offset-0 sm:w-[190px]"
      >
        <SelectValue placeholder="All agents" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All agents</SelectItem>
        {agents.map((a) => (
          <SelectItem key={a.id} value={a.id}>
            {a.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/**
 * Downloads what the table is currently showing, filters applied.
 *
 * A real action rather than a decorative one: the principal's month ends in a
 * spreadsheet for the accountant whatever this screen looks like, and the CSV
 * is built in the browser from the same rows, so it cannot disagree with them.
 */
export function ExportCsvButton({
  filename,
  header,
  rows,
}: {
  filename: string
  header: string[]
  rows: (string | number)[][]
}) {
  const download = () => {
    const cell = (v: string | number) => {
      const s = String(v)
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
    }
    const csv = [header, ...rows].map((r) => r.map(cell).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button type="button" onClick={download} className={SECONDARY_ACTION}>
      <Icon name="Download" className="h-4 w-4" />
      Export CSV
    </button>
  )
}

export function EmptyRows({
  icon,
  title,
  onReset,
}: {
  icon: React.ComponentProps<typeof Icon>['name']
  title: string
  onReset: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Icon name={icon} className="h-6 w-6 text-muted-foreground" />
      <p className="font-medium text-foreground">{title}</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-2 flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-accent transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        Clear filters
      </button>
    </div>
  )
}
