'use client'

import Link from 'next/link'
import { Portal as HoverCardPortal } from '@radix-ui/react-hover-card'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Icon } from '@/components/ui/icon'

/**
 * A payment row that, on hover, points the tenant at the document behind it.
 *
 * The receipt itself lives in Documents, not here — one place to download
 * from, so a tenant never wonders which copy is current. The pop-up only
 * says where it is and takes them there.
 *
 * The card is explicitly portalled — the shared HoverCardContent renders in
 * place, which would put a `<div>` inside `<tbody>` and fail hydration.
 * Hover has no equivalent on a phone; LedgerTable shows the same link inline
 * in the phone layout instead.
 */
export interface RowHint {
  title: string
  detail: string
  href: string
  hrefLabel: string
}

export function LedgerRowHint({
  hint,
  className,
  children,
}: {
  hint: RowHint
  className?: string
  children: React.ReactNode
}) {
  return (
    <HoverCard openDelay={250} closeDelay={120}>
      <HoverCardTrigger asChild>
        <tr className={className}>{children}</tr>
      </HoverCardTrigger>
      <HoverCardPortal>
      <HoverCardContent side="top" align="start" className="w-72 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500 text-white">
            <Icon name="FileText" className="h-4 w-4" />
          </span>
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-medium text-foreground">{hint.title}</p>
            <p className="text-xs text-muted-foreground">{hint.detail}</p>
            <Link
              href={hint.href}
              className="inline-flex items-center gap-1 pt-1 text-sm font-medium text-accent hover:underline"
            >
              <Icon name="Download" className="h-4 w-4" />
              {hint.hrefLabel}
            </Link>
          </div>
        </div>
      </HoverCardContent>
      </HoverCardPortal>
    </HoverCard>
  )
}
