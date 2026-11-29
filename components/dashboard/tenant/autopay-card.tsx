'use client'

import * as React from 'react'
import { Switch } from '@/components/ui/switch'
import { Icon } from '@/components/ui/icon'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

/**
 * Auto-pay: let the tenant opt in to rent being collected automatically.
 *
 * ⚠️ UI ONLY. There is no auto-pay endpoint on the API and no stored payment
 * method to charge (docs/backend-questions.md). The control works and keeps
 * its state for review, and says plainly that nothing is collected yet —
 * telling a tenant their rent pays itself when it does not is how they end up
 * with a late fee, which is why the old "Autopay is enabled" line was removed.
 *
 * When the backend lands this becomes an M-Pesa standing order (Ratiba) or a
 * card mandate against the method chosen here.
 */
export function AutopayCard({
  methods,
  defaultMethod,
  amountLabel,
}: {
  methods: string[]
  defaultMethod?: string
  /** What would be collected, e.g. "Ksh 72,000 + service charge when billed". */
  amountLabel: string
}) {
  const [on, setOn] = React.useState(false)
  const [method, setMethod] = React.useState(defaultMethod ?? methods[0] ?? '')
  const [day, setDay] = React.useState('1')

  return (
    <div
      className={cn(
        'rounded-2xl border p-4 transition-colors sm:p-5',
        on ? 'border-teal-600 bg-teal-600 text-white' : 'border-border bg-card',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
              on ? 'bg-white/15 text-white' : 'bg-teal-500 text-white',
            )}
          >
            <Icon name="Zap" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className={cn('font-semibold', on ? 'text-white' : 'text-foreground')}>
              Auto-pay {on ? 'is on' : 'is off'}
            </p>
            <p className={cn('text-sm', on ? 'text-white/85' : 'text-muted-foreground')}>
              {on
                ? `${amountLabel} will be collected by ${method} on day ${day} of each month.`
                : 'Turn on to have your rent collected automatically each month.'}
            </p>
          </div>
        </div>
        <Switch
          checked={on}
          onCheckedChange={setOn}
          aria-label="Enable automatic payments"
          className={on ? 'data-[state=checked]:bg-white/30' : undefined}
        />
      </div>

      {on ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm">
            <span className="text-white/85">Pay with</span>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="h-10 border-white/30 bg-white text-navy-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {methods.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-white/85">Collect on</span>
            <Select value={day} onValueChange={setDay}>
              <SelectTrigger className="h-10 border-white/30 bg-white text-navy-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {['1', '2', '3', '5'].map((d) => (
                  <SelectItem key={d} value={d}>
                    Day {d} of the month
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <p className="flex items-start gap-2 text-xs text-white/85 sm:col-span-2">
            <Icon name="Info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Not active yet — automatic collection needs a payments service that is still being
            built. Keep paying your agent as usual until this says otherwise.
          </p>
        </div>
      ) : null}
    </div>
  )
}
