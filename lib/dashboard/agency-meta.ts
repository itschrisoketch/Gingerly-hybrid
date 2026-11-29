import type { StatusTone } from '@/components/ui/status-badge'
import type { IconName } from '@/lib/icons/icon-map'
import type { PayoutStatus, RentStatus } from '@/lib/dashboard/agency-data'

/**
 * Labels, tones and ordering for the agency console's two statuses.
 *
 * A plain module rather than part of the client tables: a runtime value
 * exported from a `'use client'` file becomes a client reference in a Server
 * Component, and the detail pages are Server Components.
 */

export const RENT_STATUS: Record<RentStatus, { label: string; tone: StatusTone; icon: IconName; rank: number }> = {
  late: { label: 'Late', tone: 'danger', icon: 'AlertTriangle', rank: 0 },
  due: { label: 'Due', tone: 'warning', icon: 'Clock', rank: 1 },
  paid: { label: 'Paid', tone: 'success', icon: 'CheckCircle', rank: 2 },
}

export const PAYOUT_STATUS: Record<PayoutStatus, { label: string; tone: StatusTone; icon: IconName; rank: number }> = {
  held: { label: 'Held', tone: 'danger', icon: 'Lock', rank: 0 },
  scheduled: { label: 'Scheduled', tone: 'info', icon: 'CalendarDays', rank: 1 },
  paid: { label: 'Paid out', tone: 'success', icon: 'CheckCircle', rank: 2 },
}
