import Link from 'next/link'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
import type { IconName } from '@/lib/icons/icon-map'

/**
 * The tenant portal's solid shapes.
 *
 * On review the tenant screens moved from outlined white cards to solid
 * shapes, modelled on the Open maintenance requests block: a filled ground,
 * a faint hatch fading out of the top-right, a pill label, a figure that
 * leads, white text, and white buttons. Every summary block on these screens
 * is a SolidPanel so they cannot drift apart. Forms, tables and long lists
 * stay on a plain surface, where rows of text are easier to scan.
 *
 * Colour carries meaning and nothing else — navy and teal are the brand,
 * orange means rent (or a repair) is waiting, red means rent is overdue.
 */

export {
  SOLID_GROUND,
  SOLID_LINK,
  SolidAction,
  SolidMeter,
  SolidPanel,
  SolidPill,
  SolidStat,
  type CardTone,
} from '@/components/dashboard/solid-panel'
import { SolidAction, SolidPanel, type CardTone } from '@/components/dashboard/solid-panel'

/**
 * The rent-due block, shown only when there is rent to chase.
 *
 * Orange while it is coming up, red once the date has passed. When nothing is
 * owed the caller renders nothing — a "Paid" card was tried and removed on
 * review, since a tenant with nothing owed has nothing to act on.
 */
export function RentDueAlert({
  overdue,
  title,
  figure,
  children,
  action,
}: {
  overdue: boolean
  title: string
  /** The amount due, already formatted. */
  figure: React.ReactNode
  children: React.ReactNode
  action?: { href: string; label: string }
}) {
  const tone: CardTone = overdue ? 'overdue' : 'due'
  return (
    <SolidPanel
      tone={tone}
      size="lg"
      ariaLabel={title}
      label={title}
      figure={figure}
      supporting={children}
      action={
        action ? (
          <SolidAction tone={tone} href={action.href} icon="Wallet">
            {action.label}
          </SolidAction>
        ) : undefined
      }
    />
  )
}

/** A figure inside running text on a solid ground. */
export function AlertAmount({ children }: { overdue?: boolean; children: React.ReactNode }) {
  return <span className="font-semibold text-white tabular-nums">{children}</span>
}

/**
 * A stat block: pill label, figure, a supporting line, and an icon.
 * Always solid now; `filled` is accepted for older callers and ignored.
 */
export function TenantStatCard({
  label,
  value,
  supporting,
  icon,
  tone,
  className,
}: {
  label: string
  value: React.ReactNode
  supporting?: React.ReactNode
  icon: IconName
  tone: CardTone
  filled?: boolean
  className?: string
}) {
  return (
    <SolidPanel
      as="div"
      tone={tone}
      size="md"
      label={label}
      figure={value}
      supporting={supporting}
      icon={icon}
      className={cn('gap-0', className)}
    />
  )
}


/** The small "3 days left" pill, for use on a solid ground. */
export function DaysPill({
  children,
}: {
  tone?: 'due' | 'overdue' | 'calm'
  filled?: boolean
  children: React.ReactNode
}) {
  return (
    <span className="inline-flex items-center rounded-md border border-white/30 bg-white/15 px-2 py-0.5 text-xs font-semibold text-white">
      {children}
    </span>
  )
}

/** The original tabs' look: muted track, teal for the active tab. */
export const TENANT_TABS_LIST =
  'grid h-auto w-full grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:inline-grid sm:w-auto sm:grid-flow-col sm:auto-cols-fr'
export const TENANT_TABS_TRIGGER =
  'gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground data-[state=active]:bg-teal-500 data-[state=active]:text-white data-[state=active]:shadow-sm sm:px-4 sm:text-sm'
