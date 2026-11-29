'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'

/**
 * A pop-up reminder about the lease, in place of the Lease card.
 *
 * Most apartments on Gingerly are let without a lease, so a permanent Lease
 * card on the dashboard was empty or meaningless for most tenants. The page
 * renders this only where the tenancy has one, and it opens once per
 * session — a reminder that came back on every visit would be dismissed
 * without being read.
 *
 * Storage is a convenience: if sessionStorage is unavailable the reminder
 * simply shows, which is the safe failure.
 */
const SEEN_KEY = 'gingerly:lease-reminder-seen'

export function LeaseReminder({
  endsLabel,
  daysLeft,
  startedLabel,
}: {
  endsLabel: string
  daysLeft: number
  startedLabel: string
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1'
    } catch {
      /* storage blocked — show it */
    }
    if (!seen) setOpen(true)
  }, [])

  const close = (next: boolean) => {
    setOpen(next)
    if (!next) {
      try {
        sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        /* ignore */
      }
    }
  }

  const ending = daysLeft <= 60

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 text-white">
            <Icon name="FileText" className="h-5 w-5" />
          </span>
          <DialogTitle>{ending ? 'Your lease ends soon' : 'A reminder about your lease'}</DialogTitle>
          <DialogDescription>
            Your lease started on {startedLabel} and ends on{' '}
            <span className="font-medium text-foreground">{endsLabel}</span>, in{' '}
            <span className="tabular-nums">{daysLeft}</span> {daysLeft === 1 ? 'day' : 'days'}.{' '}
            {ending
              ? 'Speak to your agent now if you want to renew or plan to move out.'
              : 'If you plan to renew or move out, let your agent know early.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:gap-2">
          <Button variant="outline" onClick={() => close(false)}>
            Remind me later
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/tenant/documents" onClick={() => close(false)}>
              View lease
            </Link>
          </Button>
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/dashboard/tenant/messages" onClick={() => close(false)}>
              Message agent
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
