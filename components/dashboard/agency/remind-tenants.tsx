'use client'

import * as React from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'

/**
 * Remind tenants whose rent is late (or due): pick who, pick the channel,
 * check the message, send.
 *
 * ⚠️ NOT SENT. There is no messaging endpoint. The dialog works end to end
 * and ends by saying plainly that nothing was delivered, so nobody assumes a
 * tenant has been chased when they have not.
 */
export interface RemindTarget {
  id: string
  name: string
  place: string
  amountLabel: string
  status: 'late' | 'due'
  daysLate?: number
}

const CHANNELS = ['SMS', 'WhatsApp', 'Email'] as const

export function RemindTenants({
  targets,
  agencyName,
  periodLabel,
  label,
  className,
}: {
  targets: RemindTarget[]
  agencyName: string
  periodLabel: string
  /** Button text; defaults to "Remind N late tenants". */
  label?: string
  className?: string
}) {
  const late = targets.filter((t) => t.status === 'late')
  const [open, setOpen] = React.useState(false)
  const [picked, setPicked] = React.useState<Set<string>>(() => new Set(late.map((t) => t.id)))
  const [channel, setChannel] = React.useState<(typeof CHANNELS)[number]>('SMS')
  const [sent, setSent] = React.useState<number | null>(null)

  if (targets.length === 0) return null

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const sample = targets.find((t) => picked.has(t.id)) ?? targets[0]
  const message = `Hello ${sample.name.split(' ')[0]}, your ${periodLabel} rent of ${sample.amountLabel} for ${sample.place} ${
    sample.status === 'late' ? `is ${sample.daysLate ?? ''} days overdue` : 'is due'
  }. Please pay via M-Pesa or contact your agent. — ${agencyName}`

  const send = () => {
    setSent(picked.size)
    toast.info(`${picked.size} reminders recorded, not sent`, {
      description: 'There is no messaging service yet — nothing reached the tenants.',
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSent(null)
          setOpen(true)
        }}
        className={cn(
          'inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90',
          className,
        )}
      >
        <Icon name="Send" className="h-4 w-4" />
        {label ?? `Remind ${late.length} late ${late.length === 1 ? 'tenant' : 'tenants'}`}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Remind tenants</DialogTitle>
            <DialogDescription>
              Late tenants are ticked. Add anyone whose rent is still due.
            </DialogDescription>
          </DialogHeader>

          {sent !== null ? (
            <div className="space-y-3 rounded-xl border border-teal-500/40 bg-teal-50 p-4 text-sm dark:bg-teal-500/10">
              <p className="flex items-center gap-2 font-semibold text-foreground">
                <Icon name="CheckCircle" className="h-5 w-5 text-teal-500" />
                {sent} {sent === 1 ? 'reminder' : 'reminders'} by {channel} recorded
              </p>
              <p className="text-muted-foreground">
                Not sent — Gingerly cannot send messages yet. Call or text these tenants directly for now.
              </p>
            </div>
          ) : (
            <>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-foreground">Send by</legend>
                <div className="flex gap-2">
                  {CHANNELS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={channel === c}
                      onClick={() => setChannel(c)}
                      className={cn(
                        'h-9 rounded-lg px-3 text-sm font-medium',
                        channel === c ? 'bg-teal-500 text-white' : 'border border-border text-muted-foreground hover:bg-muted',
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </fieldset>

              <ul className="max-h-64 divide-y divide-dashed divide-border overflow-y-auto rounded-xl border border-border px-3">
                {targets.map((t) => (
                  <li key={t.id}>
                    <label className="flex cursor-pointer items-center gap-3 py-2.5">
                      <Checkbox checked={picked.has(t.id)} onCheckedChange={() => toggle(t.id)} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">{t.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{t.place}</span>
                      </span>
                      <span className="text-right text-xs">
                        <span className="block font-medium tabular-nums text-foreground">{t.amountLabel}</span>
                        <span className={t.status === 'late' ? 'text-red-600' : 'text-orange-600'}>
                          {t.status === 'late' ? `${t.daysLate ?? ''} days late` : 'Due'}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>

              <div>
                <p className="mb-1.5 text-sm font-medium text-foreground">Message preview</p>
                <p className="rounded-xl bg-muted p-3 text-sm text-foreground">{message}</p>
              </div>
            </>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {sent !== null ? 'Close' : 'Cancel'}
            </Button>
            {sent === null ? (
              <Button
                onClick={send}
                disabled={picked.size === 0}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                Send {picked.size} {picked.size === 1 ? 'reminder' : 'reminders'}
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
