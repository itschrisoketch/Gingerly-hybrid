'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { SolidPanel, type CardTone } from '@/components/dashboard/solid-panel'
import { Icon } from '@/components/ui/icon'
import type { PayoutStatus } from '@/lib/dashboard/agency-data'

/**
 * A landlord's payout, with the one action the agency takes on it: hold it
 * (with a reason) or release a hold.
 *
 * ⚠️ NOT SENT. There is no payouts endpoint — the API has no agency at all.
 * The block changes on screen so the flow can be reviewed, and says plainly
 * that nothing has reached the bank or the landlord. A reload resets it.
 */
const REASONS = [
  'Disputed repair deduction',
  'Bank details being re-verified',
  'Landlord asked to hold',
  'Unpaid agency invoice',
]

export function PayoutControl({
  initialStatus,
  initialReason,
  amountLabel,
  collectedLabel,
  feeLabel,
  payoutDateLabel,
}: {
  initialStatus: PayoutStatus
  initialReason?: string
  amountLabel: string
  collectedLabel: string
  feeLabel: string
  payoutDateLabel: string
}) {
  const [status, setStatus] = React.useState(initialStatus)
  const [reason, setReason] = React.useState(initialReason ?? '')
  const [holding, setHolding] = React.useState(false)
  const [draft, setDraft] = React.useState(REASONS[0])
  const [changed, setChanged] = React.useState(false)

  const tone: CardTone = status === 'held' ? 'due' : status === 'scheduled' ? 'teal' : 'navy'

  const release = () => {
    setStatus('scheduled')
    setChanged(true)
    toast.info('Payout released on screen only', {
      description: 'Nothing was sent — there is no payouts service yet.',
    })
  }

  const hold = (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('held')
    setReason(draft)
    setHolding(false)
    setChanged(true)
    toast.info('Payout held on screen only', {
      description: 'Nothing was sent — there is no payouts service yet.',
    })
  }

  const button =
    'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-medium transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70'

  return (
    <SolidPanel
      tone={tone}
      size="lg"
      label={status === 'held' ? 'Payout held' : status === 'scheduled' ? 'Payout scheduled' : 'Paid out'}
      figure={amountLabel}
      supporting={
        status === 'held'
          ? `Held: ${reason || 'no reason recorded'}. Clear it before ${payoutDateLabel} or it waits a month.`
          : status === 'scheduled'
            ? `Goes out on ${payoutDateLabel}: ${collectedLabel} collected less ${feeLabel} fee.`
            : `${collectedLabel} collected less ${feeLabel} fee, already paid.`
      }
      icon="Wallet"
    >
      {status === 'paid' ? null : holding ? (
        <form onSubmit={hold} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 space-y-1.5 text-sm">
            <span className="text-white/90">Reason for the hold</span>
            <select
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="h-11 w-full rounded-xl border-0 bg-white px-3 text-sm text-navy-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              {REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="submit" className={`${button} text-teal-600`}>
              <Icon name="Lock" className="h-4 w-4" />
              Hold payout
            </button>
            <button
              type="button"
              onClick={() => setHolding(false)}
              className="inline-flex h-11 items-center rounded-xl bg-white/15 px-4 text-sm font-medium text-white hover:bg-white/25"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {status === 'held' ? (
            <button type="button" onClick={release} className={`${button} text-orange-700`}>
              <Icon name="CheckCircle" className="h-4 w-4" />
              Release payout
            </button>
          ) : (
            <button type="button" onClick={() => setHolding(true)} className={`${button} text-teal-600`}>
              <Icon name="Lock" className="h-4 w-4" />
              Hold payout
            </button>
          )}
          {changed ? (
            <p className="flex items-center gap-1.5 text-xs text-white/90">
              <Icon name="Info" className="h-3.5 w-3.5" />
              Changed on this screen only — not sent
            </p>
          ) : null}
        </div>
      )}
    </SolidPanel>
  )
}
