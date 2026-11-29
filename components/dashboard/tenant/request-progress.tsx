import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
import { REQUEST_STAGES } from '@/lib/dashboard/tenant-view'
import { SolidAction, SolidPanel } from '@/components/dashboard/tenant/tenant-cards'

/**
 * Where a maintenance request has got to: Open → Acknowledged → Expert
 * notified → Expert sent → Resolved.
 *
 * Every stage is named, not just the current one, so a tenant can see what
 * happens next as well as where things stand. The current stage is marked by
 * a filled dot AND bold text, never colour alone.
 *
 * `onColor` is for use on the filled highlight card, where everything is
 * white on orange or teal.
 */
export function RequestProgress({
  stage,
  onColor,
  className,
}: {
  /** Index into REQUEST_STAGES. */
  stage: number
  onColor?: boolean
  className?: string
}) {
  return (
    <ol
      aria-label={`Progress: ${REQUEST_STAGES[stage]}`}
      className={cn('grid grid-cols-5 gap-1', className)}
    >
      {REQUEST_STAGES.map((label, i) => {
        const done = i < stage
        const current = i === stage
        return (
          <li
            key={label}
            aria-current={current ? 'step' : undefined}
            className="flex flex-col items-start gap-2"
          >
            <div className="flex w-full items-center">
              <span
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                  onColor
                    ? done || current
                      ? 'border-white bg-white text-current'
                      : 'border-white/50'
                    : done || current
                      ? 'border-teal-500 bg-teal-500 text-white'
                      : 'border-border bg-card',
                )}
              >
                {done ? <Icon name="Check" className="h-3 w-3" /> : null}
                {current ? (
                  <span
                    className={cn('h-2 w-2 rounded-full', onColor ? 'bg-current' : 'bg-white')}
                  />
                ) : null}
              </span>
              {i < REQUEST_STAGES.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'mx-1 h-0.5 flex-1 rounded-full',
                    onColor
                      ? done
                        ? 'bg-white'
                        : 'bg-white/35'
                      : done
                        ? 'bg-teal-500'
                        : 'bg-border',
                  )}
                />
              ) : null}
            </div>
            <span
              className={cn(
                'hidden text-xs leading-tight sm:block',
                onColor
                  ? current
                    ? 'font-semibold text-white'
                    : 'text-white/75'
                  : current
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground',
              )}
            >
              {label}
            </span>
          </li>
        )
      })}
      {/* Five labels do not fit side by side on a phone; name the current one. */}
      <li
        aria-hidden="true"
        className={cn(
          'col-span-5 text-xs sm:hidden',
          onColor ? 'text-white' : 'text-foreground',
        )}
      >
        Step {stage + 1} of {REQUEST_STAGES.length}:{' '}
        <span className="font-semibold">{REQUEST_STAGES[stage]}</span>
      </li>
    </ol>
  )
}

/**
 * The highlighted Open Maintenance Requests block — the shape every other
 * solid block on the tenant screens was modelled on. Its ground follows the
 * rent-due colour rule: orange while anything is open, teal once nothing is.
 */
export function OpenRequestsCard({
  count,
  title,
  raisedLabel,
  stage,
  extra,
}: {
  count: number
  /** The most recent open request, when there is one. */
  title?: string
  raisedLabel?: string
  stage?: number
  /** e.g. "Technician booked for 24 September, 10:00". */
  extra?: string
}) {
  const open = count > 0
  const tone = open ? 'due' : 'teal'
  return (
    <SolidPanel
      tone={tone}
      size="lg"
      ariaLabel="Open maintenance requests"
      label="Open maintenance requests"
      figure={open ? `${count} open` : 'None open'}
      supporting={
        <>
          {open && title ? (
            <>
              <span className="font-medium text-white">{title}</span>
              {raisedLabel ? <> &middot; raised {raisedLabel}</> : null}
              {count > 1 ? <> &middot; {count - 1} more open</> : null}
            </>
          ) : (
            'Everything reported in your unit has been resolved.'
          )}
          {open && extra ? <span className="mt-1 block">{extra}</span> : null}
        </>
      }
      action={
        <SolidAction tone={tone} href="/dashboard/tenant/maintenance">
          {open ? 'View requests' : 'Report an issue'}
        </SolidAction>
      }
    >
      {open && stage !== undefined ? (
        <RequestProgress stage={stage} onColor className="text-orange-500" />
      ) : null}
    </SolidPanel>
  )
}
