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

export type CardTone = 'navy' | 'teal' | 'due' | 'overdue'

export const SOLID_GROUND: Record<CardTone, string> = {
  navy: 'bg-navy-500 dark:bg-navy-600 dark:ring-1 dark:ring-inset dark:ring-white/10',
  teal: 'bg-teal-600',
  due: 'bg-orange-500',
  overdue: 'bg-red-600',
}

/** Text colour for a white button on each ground. */
const ON_WHITE: Record<CardTone, string> = {
  navy: 'text-navy-500',
  teal: 'text-teal-600',
  due: 'text-orange-700',
  overdue: 'text-red-700',
}

/** The hatch, masked to fade out of the top-right corner. Decorative only. */
function Hatch() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(45deg,#ffffff_0px_1px,transparent_1px_10px)] opacity-15 [-webkit-mask-image:radial-gradient(ellipse_80%_50%_at_100%_0%,#000_70%,transparent_110%)] [mask-image:radial-gradient(ellipse_80%_50%_at_100%_0%,#000_70%,transparent_110%)]"
    />
  )
}

/** The small uppercase label in a translucent pill. */
export function SolidPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
      {children}
    </span>
  )
}

/** A white button on a solid ground. */
export function SolidAction({
  tone,
  href,
  children,
  icon = 'ArrowRight',
}: {
  tone: CardTone
  href: string
  children: React.ReactNode
  icon?: IconName
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-medium transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70',
        ON_WHITE[tone],
      )}
    >
      {children}
      <Icon name={icon} className="h-4 w-4" />
    </Link>
  )
}

/**
 * The solid shape every summary block is built from.
 *
 * `size` sets the figure: `lg` for the one block on a page worth acting on,
 * `md` for a row of stat blocks, `sm` for compact detail tiles.
 */
export function SolidPanel({
  tone,
  label,
  figure,
  supporting,
  icon,
  action,
  size = 'md',
  as: Tag = 'section',
  ariaLabel,
  className,
  children,
}: {
  tone: CardTone
  label?: React.ReactNode
  figure?: React.ReactNode
  supporting?: React.ReactNode
  /** A glyph in a translucent square, top-right. */
  icon?: IconName
  /** Sits top-right on wide screens, under the text on a phone. */
  action?: React.ReactNode
  size?: 'lg' | 'md' | 'sm'
  as?: 'section' | 'div' | 'li'
  ariaLabel?: string
  className?: string
  /** Anything below the head, e.g. a progress tracker or a definition list. */
  children?: React.ReactNode
}) {
  return (
    <Tag
      aria-label={ariaLabel}
      className={cn(
        'relative flex flex-col overflow-hidden rounded-2xl text-white',
        size === 'sm' ? 'gap-3 p-4' : 'gap-6 p-5 sm:p-6',
        SOLID_GROUND[tone],
        className,
      )}
    >
      <Hatch />

      {label || figure || supporting || icon || action ? (
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            {label ? <SolidPill>{label}</SolidPill> : null}
            {figure ? (
              <div
                className={cn(
                  'font-semibold tracking-tight tabular-nums',
                  label ? (size === 'sm' ? 'mt-2' : 'mt-4') : null,
                  size === 'lg' && 'text-3xl sm:text-4xl',
                  size === 'md' && 'text-2xl sm:text-3xl',
                  size === 'sm' && 'text-xl sm:text-2xl',
                )}
              >
                {figure}
              </div>
            ) : null}
            {supporting ? (
              <div className={cn('text-sm text-white/90', figure || label ? 'mt-2' : null)}>
                {supporting}
              </div>
            ) : null}
          </div>

          {icon || action ? (
            <div className={cn('shrink-0 flex-wrap items-start gap-2 sm:flex sm:justify-end', action ? 'flex' : 'hidden')}>
              {action}
              {icon ? (
                <span
                  className={cn(
                    'hidden items-center justify-center rounded-xl bg-white/15 text-white sm:flex',
                    size === 'sm' ? 'h-9 w-9' : 'h-12 w-12',
                  )}
                >
                  <Icon name={icon} className={size === 'sm' ? 'h-4 w-4' : 'h-6 w-6'} />
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {children ? <div className="relative">{children}</div> : null}
    </Tag>
  )
}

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

/** A link inside a solid block. */
export const SOLID_LINK = 'font-semibold text-white underline underline-offset-4 hover:text-white/85'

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
