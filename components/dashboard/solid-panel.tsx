import Link from 'next/link'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
import type { IconName } from '@/lib/icons/icon-map'

/**
 * Solid shapes — the summary block used across the dashboards.
 *
 * Modelled on the tenant portal's Open maintenance requests block: a filled
 * ground, a faint hatch fading out of the top-right, a pill label, a figure
 * that leads, white text and white buttons. Shared by the tenant portal and
 * the agency console so the two cannot drift apart. Forms, tables, charts and
 * long lists stay on a plain surface, where rows of text are easier to scan.
 *
 * Colour carries meaning and nothing else — navy and teal are the brand,
 * orange means something is due or waiting, red means it is overdue.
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


/** A link inside a solid block. */
export const SOLID_LINK = 'font-semibold text-white underline underline-offset-4 hover:text-white/85'

/** A white meter on a solid ground, for a ratio such as "126 of 158". */
export function SolidMeter({ current, total, caption }: { current: number; total: number; caption?: React.ReactNode }) {
  const percent = total > 0 ? Math.min(Math.max(Math.round((current / total) * 100), 0), 100) : 0
  return (
    <div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 w-full overflow-hidden rounded-full bg-white/25"
      >
        <div className="h-full rounded-full bg-white" style={{ width: `${percent}%` }} />
      </div>
      {caption ? <p className="mt-2 text-sm text-white/90">{caption}</p> : null}
    </div>
  )
}

/**
 * A stat block: pill label, figure, optional supporting line, icon, and an
 * optional meter. The solid replacement for StatTiles.
 */
export function SolidStat({
  label,
  value,
  supporting,
  icon,
  tone,
  meter,
  className,
}: {
  label: string
  value: React.ReactNode
  supporting?: React.ReactNode
  icon: IconName
  tone: CardTone
  meter?: { current: number; total: number; caption?: React.ReactNode }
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
      className={cn(meter ? 'gap-4' : 'gap-0', className)}
    >
      {meter ? <SolidMeter {...meter} /> : null}
    </SolidPanel>
  )
}
